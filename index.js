import { readFile } from 'node:fs/promises'
import { createHotkeyHost } from './hotkey-host.js'
export { Config } from './hotkey-host.js'
export const inject = ['webServer', 'connection', 'subprocess', 'configEditor']
export async function apply(ctx, config) {
  const hotkey = await createHotkeyHost(ctx, config)
  ctx.effect(() => () => hotkey.dispose(), 'OmniAi global hotkey lifecycle')
  const json = (value, status = 200) => new Response(JSON.stringify(value), {
    status, headers: {'content-type':'application/json; charset=utf-8','cache-control':'no-store'}
  })
  for (const action of ['status', 'configure', 'toggle']) {
    ctx.effect(() => ctx.connection.fetch.register({
      path: '/api/omni-ai-workbench/hotkey/' + action,
      methods: action === 'status' ? ['GET'] : ['POST'], requestBody: 'buffered',
      fetch: async request => {
        try {
          // Exact connection.fetch routes are dispatched by the authenticated /api bridge,
          // which already requires an owner Peer before invoking this handler.
          if (action === 'status') return json(await hotkey.status())
          if (!request.headers.get('content-type')?.startsWith('application/json')) return json({ok:false,error:'JSON body required'},415)
          const text = await request.text()
          if (text.length > 4096) return json({ok:false,error:'Request too large'},413)
          const body = JSON.parse(text || '{}')
          return json(action === 'configure' ? await hotkey.configure(body) : await hotkey.toggle())
        } catch (error) { return json({ok:false,error:String(error.message || error)},400) }
      }
    }), 'OmniAi authenticated hotkey ' + action)
  }
  for (const file of ['sites.js', 'browser.js']) {
    ctx.effect(() => ctx.webServer.register({
      kind: 'exact', path: '/omni-ai-workbench/assets/' + file, auth: 'anonymous',
      resource: async request => {
        if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, {status:405})
        return new Response(request.method === 'HEAD' ? null : await readFile(new URL('./' + file, import.meta.url)), {
          headers: {'content-type':'text/javascript; charset=utf-8','cache-control':'no-cache','x-content-type-options':'nosniff'}
        })
      }
    }), 'OmniAi static resource')
  }
}
