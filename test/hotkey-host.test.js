import test from 'node:test'
import assert from 'node:assert/strict'
import { PassThrough, Writable } from 'node:stream'
import { createRequire, registerHooks } from 'node:module'
import { pathToFileURL } from 'node:url'

// The packaged Desktop runtime can read its ASAR; ordinary Node may use the
// plugin's installed dependency. No UI, DOM, system hotkey or application state is mocked.
if (process.env.DSH_INSTALL_DIR) {
  const require = createRequire(process.env.DSH_INSTALL_DIR + '/package.json')
  const schema = pathToFileURL(require.resolve('@deepseek-ai/schemastery')).href
  registerHooks({ resolve(specifier, context, next) { return next(specifier === '@deepseek-ai/schemastery' ? schema : specifier, context) } })
}
const { Config, createHotkeyHost } = await import('../hotkey-host.js')
const initial = { enabled: false, keyCode: 49, modifiers: 2048, label: 'Option+Space' }
function fixture(options = {}) {
  let stored = { ...initial, ...options.config }
  const children = [], specs = [], edits = []
  const config = { hotkey: { get: () => ({ ...stored }) } }
  const ctx = {
    fiber: { entry: { id: 'test-hotkey' } },
    configEditor: { async edit(entry, change) {
      const next = change({ unrelated: 1, hotkey: stored })
      assert.equal(next.unrelated, 1)
      if (options.saveError) throw new Error('disk write failed')
      stored = next.hotkey; edits.push(next)
    } },
    subprocess: { spawn(spec) {
      specs.push(spec)
      if (spec.argv.includes('--probe')) {
        const stdout = new PassThrough(), stderr = new PassThrough()
        const done = new Promise(resolve => queueMicrotask(() => {
          stdout.end(JSON.stringify({ ok: true, applications: options.applications ?? [{ pid: 123, bundleId: 'com.deepseek.dsh', terminated: false }] }) + '\n')
          resolve({ exitCode: 0 })
        }))
        return { stdout, stderr, done, terminate() {}, waitForExit: async () => true }
      }
      const stdout = new PassThrough(), stderr = new PassThrough()
      let resolveDone, terminated = false
      const done = new Promise(resolve => { resolveDone = resolve })
      const record = { stdout, stderr, commands: [], current: { enabled: false, registered: false }, exit() { if (terminated) return; terminated = true; resolveDone({ exitCode: 0, signal: null }); stdout.end(); stderr.end() } }
      const stdin = new Writable({ write(chunk, encoding, callback) {
        const request = JSON.parse(chunk.toString())
        record.commands.push(request)
        const override = options.respond?.(request, record)
        if (override === false) { callback(); return }
        const response = override || { id: request.id, ok: true }
        if (!override && request.action === 'configure') {
          record.current = { enabled: request.enabled, registered: request.enabled, keyCode: request.keyCode, modifiers: request.modifiers }
          Object.assign(response, record.current)
        }
        stdout.write(JSON.stringify(response) + '\n')
        callback()
        if (request.action === 'quit') queueMicrotask(() => record.exit())
      } })
      record.stdin = stdin
      record.handle = { stdin, stdout, stderr, done, terminate: () => record.exit(), waitForExit: async () => { await done; return true } }
      children.push(record)
      return record.handle
    } },
  }
  return { ctx, config, children, specs, edits, stored: () => stored }
}
const mac = { skip: process.platform !== 'darwin' }
test('schema exposes default volatile hotkey', () => {
  const value = Config({}).hotkey.get()
  assert.deepEqual(value, initial)
})
test('disabled status and dispose never spawn', async () => {
  const f = fixture(), host = await createHotkeyHost(f.ctx, f.config)
  assert.equal(host.status().running, false)
  assert.equal(f.children.length, 0)
  await host.dispose(); await host.dispose()
  assert.equal(f.children.length, 0)
})
test('register before persist, then unregister and terminate on disable', mac, async () => {
  const f = fixture(), host = await createHotkeyHost(f.ctx, f.config)
  const enabled = await host.configure({ enabled: true })
  assert.equal(enabled.ok, true); assert.equal(enabled.registered, true)
  assert.equal(f.edits.length, 1)
  assert.equal(f.specs[0].graceMs, 1500)
  assert.deepEqual(f.specs[1].stdio, { stdin: 'pipe', stdout: 'pipe', stderr: 'pipe' })
  assert.match(f.specs[1].argv[0], /native\/bin\/dsh-window-hotkey-/)
  assert.deepEqual(f.specs[1].argv.slice(1), ['--bundle-id', 'com.deepseek.dsh', '--owner-pid', '123'])
  assert.equal((await host.toggle()).ok, true)
  const disabled = await host.configure({ enabled: false })
  assert.equal(disabled.running, false); assert.equal(disabled.config.enabled, false)
  assert.deepEqual(f.children[0].commands.map(c => c.action), ['configure', 'toggle', 'configure', 'quit'])
  await host.dispose()
})
test('registration failure preserves saved configuration and helper binding', mac, async () => {
  const f = fixture({ config: { enabled: true }, respond: r => r.action === 'configure' && r.keyCode === 12 ? { id: r.id, ok: false, error: 'hotkey occupied', osStatus: -9878 } : undefined })
  const host = await createHotkeyHost(f.ctx, f.config)
  const result = await host.configure({ keyCode: 12 })
  assert.equal(result.ok, false); assert.equal(result.error, 'hotkey occupied')
  assert.equal(result.registered, true); assert.equal(f.stored().keyCode, 49)
  assert.equal(f.edits.length, 0)
  await host.dispose()
})
test('save failure restores previous native configuration', mac, async () => {
  const f = fixture({ config: { enabled: true }, saveError: true }), host = await createHotkeyHost(f.ctx, f.config)
  const result = await host.configure({ keyCode: 12 })
  assert.equal(result.ok, false); assert.match(result.error, /previous hotkey restored/)
  assert.equal(f.children[0].current.keyCode, 49)
  assert.equal(f.stored().keyCode, 49)
  await host.dispose()
})
test('failed rollback is explicit', mac, async () => {
  let count = 0
  const f = fixture({ config: { enabled: true }, saveError: true, respond: r => r.action === 'configure' && ++count === 3 ? { id: r.id, ok: false, error: 'rollback rejected' } : undefined })
  const host = await createHotkeyHost(f.ctx, f.config)
  const result = await host.configure({ keyCode: 12 })
  assert.equal(result.ok, false); assert.match(result.error, /helper rollback failed: rollback rejected/)
  await host.dispose()
})
test('EOF settles pending; status never restarts; configure explicitly restarts', mac, async () => {
  const f = fixture({ config: { enabled: true }, respond: (r, c) => { if (r.action === 'toggle') { queueMicrotask(() => c.stdout.end()); return false } } })
  const host = await createHotkeyHost(f.ctx, f.config)
  assert.equal((await host.toggle()).ok, false)
  assert.equal(host.status().running, false); host.status()
  assert.equal(f.children.length, 1)
  assert.equal((await host.configure({ enabled: true })).ok, true)
  assert.equal(f.children.length, 2)
  await host.dispose()
})
test('oversized JSONL fails isolated capability', mac, async () => {
  const f = fixture({ config: { enabled: true } }), host = await createHotkeyHost(f.ctx, f.config)
  f.children[0].stdout.write('x'.repeat(65537))
  assert.equal(host.status().running, false)
  assert.match(host.status().error, /exceeds limit/)
  await host.dispose()
})
test('configure serializes with disposal and rejects subsequent changes', mac, async () => {
  const f = fixture(), host = await createHotkeyHost(f.ctx, f.config)
  const configure = host.configure({ enabled: true })
  const dispose = host.dispose()
  await Promise.all([configure, dispose])
  assert.equal(host.status().running, false)
  assert.equal((await host.configure({ enabled: true })).ok, false)
})

test('missing configuration editor cannot start helper', mac, async () => {
  const f = fixture(); delete f.ctx.configEditor
  const host = await createHotkeyHost(f.ctx, f.config)
  const result = await host.configure({ enabled: true })
  assert.equal(result.ok, false); assert.equal(f.specs.length, 0)
  await host.dispose()
})
test('ambiguous DSH owner fails before registering helper', mac, async () => {
  const f = fixture({ applications: [{ pid: 123, bundleId: 'com.deepseek.dsh' }, { pid: 124, bundleId: 'com.deepseek.dsh' }] })
  const host = await createHotkeyHost(f.ctx, f.config)
  assert.equal((await host.configure({ enabled: true })).ok, false)
  assert.equal(f.children.length, 0); assert.equal(f.edits.length, 0)
  await host.dispose()
})
test('successful toggle clears prior operation error', mac, async () => {
  const f = fixture({ config: { enabled: true } }), host = await createHotkeyHost(f.ctx, f.config)
  assert.equal((await host.configure({ unknown: true })).ok, false)
  assert(host.status().error)
  assert.equal((await host.toggle()).error, undefined)
  await host.dispose()
})
