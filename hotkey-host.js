import z from '@deepseek-ai/schemastery'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { StringDecoder } from 'node:string_decoder'

export const Config = z.object({
  hotkey: z.object({
    enabled: z.boolean().default(false),
    keyCode: z.number().default(49),
    modifiers: z.number().default(2048),
    label: z.string().default('Option+Space'),
  }).default({}).volatile(),
})

const DEFAULT = { enabled: false, keyCode: 49, modifiers: 2048, label: 'Option+Space' }
const PACKAGE_DIR = fileURLToPath(new URL('.', import.meta.url))
const LIMIT = 64 * 1024
const TIMEOUT = 5000

function hotkey(value) {
  const result = { ...DEFAULT, ...value }
  if (typeof result.enabled !== 'boolean' || !Number.isInteger(result.keyCode) || result.keyCode < 0 || result.keyCode > 127
    || !Number.isInteger(result.modifiers) || result.modifiers < 0 || result.modifiers > 0xffffffff
    || typeof result.label !== 'string' || result.label.length > 128) throw new Error('Invalid hotkey configuration')
  return Object.fromEntries(Object.keys(DEFAULT).map(key => [key, result[key]]))
}
function errorText(error) { return error?.message || String(error) }

/** Owns one helper and serializes every configuration transaction and teardown. */
export async function createHotkeyHost(ctx, config) {
  const supported = process.platform === 'darwin'
  let child = null, sequence = 0, queue = Promise.resolve(), closing = false, disposed = false, lastError, nativeError
  const read = () => hotkey(typeof config.hotkey?.get === 'function' ? config.hotkey.get() : config.hotkey)
  function status() {
    return { ok: true, config: read(), supported, registered: !!child?.registered, running: !!child && !child.failed,
      ...(lastError ? { error: lastError } : {}), ...(disposed ? { disposed: true } : {}) }
  }
  function result(error) { return { ...status(), ok: false, error: errorText(error) } }
  function serialized(work) {
    const task = queue.then(work)
    queue = task.catch(() => {})
    return task
  }
  function settleAll(record, error) {
    for (const pending of record.pending.values()) { clearTimeout(pending.timer); pending.reject(error) }
    record.pending.clear()
  }
  function failed(record, error) {
    if (record.failed) return
    record.failed = true
    record.registered = false
    settleAll(record, error)
    if (!record.stopping) {
      lastError = errorText(error)
      try { record.handle.terminate() } catch { /* already gone */ }
    }
  }
  function request(record, action, values = {}) {
    if (record.failed || record.stopping && action !== 'quit') return Promise.reject(new Error('Hotkey helper is not running'))
    const id = String(++sequence)
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => failed(record, new Error(`Hotkey helper ${action} timed out`)), TIMEOUT)
      record.pending.set(id, { resolve, reject, timer })
      try {
        record.handle.stdin.write(JSON.stringify({ id, action, ...values }) + '\n', error => {
          if (error) failed(record, error)
        })
      } catch (error) { failed(record, error) }
    })
  }
  function accept(record, line) {
    if (!line.trim()) return
    let data
    try { data = JSON.parse(line) } catch { failed(record, new Error('Invalid JSON from hotkey helper')); return }
    if (!data || typeof data !== 'object' || Array.isArray(data)) { failed(record, new Error('Invalid hotkey helper response')); return }
    if (data.event === 'state' && typeof data.registered === 'boolean') {
      record.registered = data.registered
      if (data.error) { nativeError = String(data.error); lastError = nativeError }
      else if (lastError === nativeError) { lastError = undefined; nativeError = undefined }
    }
    const pending = record.pending.get(String(data.id))
    if (!pending) return
    record.pending.delete(String(data.id)); clearTimeout(pending.timer)
    if (data.ok !== true) {
      const error = new Error(data.error ? String(data.error) : 'Hotkey helper rejected ' + String(data.action || 'request'))
      error.response = data
      pending.reject(error)
    } else {
      if (typeof data.registered === 'boolean') record.registered = data.registered
      pending.resolve(data)
    }
  }
  function stop(record) {
    if (!record) return Promise.resolve()
    if (record.stopPromise) return record.stopPromise
    record.stopping = true
    record.stopPromise = (async () => {
    try {
      if (!record.failed) await request(record, 'quit')
    } catch { /* fall through to managed termination */ }
    settleAll(record, new Error('Hotkey helper stopped'))
    try { record.handle.stdin.end() } catch { /* stream may already be closed */ }
    try { record.handle.terminate() } catch { /* process may already be gone */ }
    let exitError
    try {
      const exited = await record.handle.waitForExit(AbortSignal.timeout(3000))
      if (!exited) exitError = new Error('Hotkey helper exit could not be confirmed')
    } catch (error) { exitError = new Error('Hotkey helper exit could not be confirmed: ' + errorText(error)) }
    record.registered = false
    if (exitError) { lastError = exitError.message; record.failed = true; record.stopPromise = null; throw exitError }
    if (child === record) child = null
    })()
    return record.stopPromise
  }
  const executable = join(PACKAGE_DIR, 'native', 'bin', `dsh-window-hotkey-${process.arch === 'x64' ? 'x86_64' : process.arch}`)
  async function probeOwner() {
    const handle = ctx.subprocess.spawn({ argv: [executable, '--probe', '--bundle-id', 'com.deepseek.dsh'], cwd: PACKAGE_DIR,
      stdio: { stdin: 'ignore', stdout: 'pipe', stderr: 'pipe' }, graceMs: 1500 })
    let output = '', probeError
    handle.stdout?.on('data', chunk => { output += chunk.toString(); if (Buffer.byteLength(output) > LIMIT) { probeError = new Error('Hotkey helper probe exceeds limit'); handle.terminate() } })
    handle.stdout?.on('error', error => { probeError = error; handle.terminate() })
    handle.stderr?.on('data', () => {})
    handle.stderr?.on('error', error => { probeError = error; handle.terminate() })
    const timer = setTimeout(() => { probeError = new Error('Hotkey helper probe timed out'); handle.terminate() }, TIMEOUT)
    try {
      const outcome = await handle.done
      if (probeError) throw probeError
      if (outcome.exitCode !== 0) throw new Error('Hotkey helper probe failed')
      const facts = JSON.parse(output)
      const applications = facts.applications?.filter(app => app.bundleId === 'com.deepseek.dsh' && app.terminated !== true && Number.isInteger(app.pid) && app.pid > 1)
      if (!facts.ok || applications?.length !== 1) throw new Error('Exactly one running DSH application is required')
      return applications[0].pid
    } finally { clearTimeout(timer) }
  }
  async function ensure() {
    if (child && !child.failed && !child.stopping) return child
    if (child) await stop(child)
    const ownerPid = await probeOwner()
    const handle = ctx.subprocess.spawn({
      argv: [executable, '--bundle-id', 'com.deepseek.dsh', '--owner-pid', String(ownerPid)],
      cwd: PACKAGE_DIR, stdio: { stdin: 'pipe', stdout: 'pipe', stderr: 'pipe' }, graceMs: 1500,
    })
    const record = { handle, pending: new Map(), failed: false, stopping: false, registered: false }
    child = record
    if (!handle.stdin || !handle.stdout || !handle.stderr) {
      failed(record, new Error('Hotkey helper pipes are unavailable'))
      throw new Error(lastError)
    }
    let buffer = '', stderr = ''
    const decoder = new StringDecoder('utf8')
    handle.stdout.on('data', chunk => {
      if (record.failed) return
      buffer += decoder.write(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
      let end
      while ((end = buffer.indexOf('\n')) >= 0) {
        if (Buffer.byteLength(buffer.slice(0, end)) > LIMIT) { failed(record, new Error('Hotkey helper response exceeds limit')); return }
        const line = buffer.slice(0, end); buffer = buffer.slice(end + 1)
        accept(record, line)
        if (record.failed) return
      }
      if (Buffer.byteLength(buffer) > LIMIT) failed(record, new Error('Hotkey helper response exceeds limit'))
    })
    handle.stdout.on('end', () => failed(record, new Error('Hotkey helper output closed')))
    handle.stdout.on('error', error => failed(record, error))
    handle.stdin.on('error', error => failed(record, error))
    handle.stderr.on('data', chunk => { stderr = (stderr + chunk.toString()).slice(-4096) })
    handle.stderr.on('error', error => failed(record, error))
    Promise.resolve(handle.done).then(outcome => failed(record, new Error(`Hotkey helper exited (${outcome.exitCode ?? outcome.signal ?? 'unknown'})${stderr ? ': ' + stderr.trim() : ''}`)), error => failed(record, error))
    return record
  }
  async function apply(value) {
    const record = await ensure()
    const reply = await request(record, 'configure', { enabled: value.enabled, keyCode: value.keyCode, modifiers: value.modifiers })
    if (reply.registered !== value.enabled || reply.enabled !== value.enabled) {
      failed(record, new Error('Hotkey helper did not confirm the requested registration'))
      throw new Error(lastError)
    }
    return record
  }
  async function configureNow(patch) {
    if (closing || disposed) return result(new Error('Hotkey host is disposed'))
    if (!supported) return result(new Error('Global hotkeys are supported on macOS only'))
    const previous = read()
    let next
    try {
      if (!patch || typeof patch !== 'object' || Array.isArray(patch) || Object.keys(patch).some(key => !Object.hasOwn(DEFAULT, key))) throw new Error('Invalid hotkey configuration patch')
      next = hotkey({ ...previous, ...patch })
      const entry = ctx.fiber?.entry
      if (!entry || !ctx.configEditor) throw new Error('Configuration cannot be saved in this profile')
      // Enabling registers before saving; a rejected registration preserves the old binding.
      if (next.enabled || child && !child.failed) await apply(next)
      try {
        await ctx.configEditor.edit(entry, current => ({ ...current, hotkey: next }))
      } catch (saveError) {
        try {
          if (previous.enabled) await apply(previous)
          else if (child && !child.failed) await apply(previous)
          if (!previous.enabled) await stop(child)
        } catch (rollbackError) {
          lastError = `Configuration save failed: ${errorText(saveError)}; helper rollback failed: ${errorText(rollbackError)}`
          return result(lastError)
        }
        throw new Error('Configuration save failed; previous hotkey restored: ' + errorText(saveError))
      }
      if (!next.enabled) await stop(child)
      lastError = undefined
      return status()
    } catch (error) { lastError = errorText(error); return result(error) }
  }
  async function toggleNow() {
    if (closing || disposed) return result(new Error('Hotkey host is disposed'))
    if (!supported) return result(new Error('Global hotkeys are supported on macOS only'))
    if (!read().enabled || !child || child.failed) return result(new Error('Enable the global hotkey before testing window toggle'))
    try { const response = await request(child, 'toggle'); lastError = undefined; return { ...status(), action: response.action, ...response, config: read(), supported } }
    catch (error) { lastError = errorText(error); return result(error) }
  }
  // Initial registration errors affect only this optional capability, never the workbench.
  try { if (supported && read().enabled) { await apply(read()); lastError = undefined } }
  catch (error) { lastError = errorText(error) }
  let disposal
  return {
    status,
    configure: patch => serialized(() => configureNow(patch)),
    toggle: () => serialized(toggleNow),
    dispose() {
      if (disposal) return disposal
      closing = true
      disposal = serialized(async () => { await stop(child); disposed = true }).catch(error => { disposal = undefined; throw error })
      return disposal
    },
  }
}
