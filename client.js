window.__ModuleLoader__.load({
  id: '@local/omni-ai-workbench',
  factory(require) {
    const React = require('react')
    const {useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore} = React
    const h = React.createElement
    const ID = 'omni-ai-workbench'
    const NS = 'omni-ai-workbench'
    const messages = {
  "zh": {
    "title": "OmniAi",
    "refreshCurrent": "刷新当前页面",
    "retry": "重试",
    "error": "页面加载失败",
    "desktop": "请在 DSH Desktop 中打开此面板。",
    "mount": "浏览器组件加载失败，请刷新 DSH 页面后重试。",
    "market": "站点市场",
    "help": "帮助",
    "focus": "专注",
    "collab": "协作",
    "collabHint": "协作模式：点击站点放入分屏并看，最多 3 个（选几个就几分屏）。点顶栏标签设为焦点屏，拖动可调左右顺序。",
    "empty": "从站点市场选择站点，放入分屏并看",
    "narrow": "窗口较窄，暂时仅显示前几个站点，拉宽窗口可恢复",
    "keepOne": "至少保留一个固定站点",
    "close": "关闭",
    "shortcuts": "快捷键",
    "setup": "设置说明",
    "guide": "新手引导",
    "help.shortcuts": "⌘ / Ctrl + 1–9：切换顶栏站点或协作焦点屏（面板持有焦点时）。\nEsc：关闭站点市场或帮助面板。\n拖动顶栏标签：调整固定站点或协作分屏顺序。",
    "help.setup": "站点市场：点击右上角图标，点击站点固定到顶栏，再次点击取消；至少保留一个固定站点。\n专注模式：单站点显示。协作模式：最多三个站点并排显示；点击顶栏标签设为焦点屏。窗口较窄时只显示容得下的前几个站点。\n两种模式分别保存站点选择和排序。",
    "help.guide": "请分别登录各 AI 服务账号。登录状态在本次 DSH 运行期间保留，完整退出 DSH 后可能需要重新登录。\n切回对话只隐藏工作台，重新打开时保留页面、滚动位置和未发送输入；刷新 DSH 或禁用插件会释放网页。\n"
  },
  "en": {
    "title": "OmniAi",
    "retry": "Retry",
    "error": "Page failed to load",
    "desktop": "Open this panel in DSH Desktop.",
    "mount": "Browser resources failed to load. Refresh DSH to retry.",
    "market": "Site market",
    "help": "Help",
    "focus": "Focus",
    "collab": "Collaborate",
    "collabHint": "Select up to three sites. Click a tab to focus a pane; drag tabs to reorder.",
    "empty": "Choose sites from the site market to compare side by side.",
    "narrow": "Window is narrow. Widen it to restore all selected panes.",
    "keepOne": "Keep at least one pinned site",
    "close": "Close",
    "shortcuts": "Shortcuts",
    "setup": "Settings",
    "guide": "Getting started",
    "help.shortcuts": "Cmd / Ctrl + 1–9: select a site or focus a pane while the panel has focus.\nEscape: close the site market or help.\nDrag tabs to reorder pinned sites or panes.",
    "help.setup": "Site market: pin or unpin sites using the top-right control. Keep at least one pinned site.\nFocus mode displays one site. Collaborate displays up to three; narrow windows display fewer panes. Click a tab to focus it.\nEach mode remembers its site selection and order separately.",
    "help.guide": "Sign in to each AI service separately. Login storage lasts for this DSH process; restarting may require signing in again.\nSwitching to chat hides the workbench without replacing pages, scroll positions or drafts. Reloading DSH or disabling the plugin releases pages.\n"
  }
}
    Object.assign(messages.zh, {hotkeyTitle:'全局显示／隐藏 DSH',hotkeyNote:'仅支持 macOS。启用后在其他应用中也可切换 DSH 窗口。',hotkeyEnabled:'启用全局快捷键',hotkeyBinding:'快捷键',hotkeyRecord:'点击后按下组合键',hotkeyHint:'支持字母、数字或空格，至少包含 Command、Control、Option 中的一个；Shift 可选。',hotkeyInvalid:'请选择字母、数字或空格，并按住至少一个 Command、Control 或 Option。',save:'保存',saving:'保存中…',refreshStatus:'刷新状态',hotkeyLoading:'正在读取配置…',hotkeyUnsupported:'当前环境不支持：仅支持 macOS。',hotkeyDisabled:'未启用',hotkeyReady:'快捷键已注册，助手运行中',hotkeyNotReady:'助手尚未就绪或快捷键未注册',hotkeySaved:'配置已保存',hotkeyTest:'测试显示／隐藏当前 DSH 窗口',hotkeyTestNote:'测试将切换当前 DSH 窗口的显示状态。仅在当前配置已保存、启用且助手就绪时可用。隐藏后可用已保存的快捷键唤起。',hotkeyRequestError:'请求失败',hotkeyStatus:'注册状态',hotkeyBusy:'操作进行中…'})
    Object.assign(messages.en, {hotkeyTitle:'Show or hide DSH globally',hotkeyNote:'macOS only. Toggle the DSH window even while using another application.',hotkeyEnabled:'Enable global shortcut',hotkeyBinding:'Shortcut',hotkeyRecord:'Click and press a combination',hotkeyHint:'Use a letter, digit or Space with Command, Control or Option. Shift is optional.',hotkeyInvalid:'Use a letter, digit or Space with Command, Control or Option.',save:'Save',saving:'Saving…',refreshStatus:'Refresh status',hotkeyLoading:'Reading configuration…',hotkeyUnsupported:'Unavailable: macOS only.',hotkeyDisabled:'Disabled',hotkeyReady:'Shortcut registered; helper running',hotkeyNotReady:'Helper is not ready or shortcut is not registered',hotkeySaved:'Configuration saved',hotkeyTest:'Test showing or hiding the current DSH window',hotkeyTestNote:'This test toggles the current DSH window. Available only after saving, enabling and starting the helper. Use the saved shortcut to show DSH again.',hotkeyRequestError:'Request failed',hotkeyStatus:'Registration status',hotkeyBusy:'Operation in progress…'})
    const carbonKeys = {KeyA:0,KeyS:1,KeyD:2,KeyF:3,KeyH:4,KeyG:5,KeyZ:6,KeyX:7,KeyC:8,KeyV:9,KeyB:11,KeyQ:12,KeyW:13,KeyE:14,KeyR:15,KeyY:16,KeyT:17,Digit1:18,Digit2:19,Digit3:20,Digit4:21,Digit6:22,Digit5:23,Digit9:25,Digit7:26,Digit8:28,Digit0:29,KeyO:31,KeyU:32,KeyI:34,KeyP:35,KeyL:37,KeyJ:38,KeyK:40,KeyN:45,KeyM:46,Space:49}
    function HotkeySettings({t,active}) {
      const [draft,setDraft]=useState({enabled:false,keyCode:49,modifiers:2048,label:'Option+Space'}),[status,setStatus]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('')
      const alive=useRef(true),controller=useRef(null),pending=useRef(false)
      async function request(path,body,replaceDraft=false){
        if(pending.current)return
        pending.current=true;setBusy(true);setError('');setNotice('')
        const abort=new AbortController();controller.current=abort
        try{
          const response=await fetch('/api/omni-ai-workbench/hotkey/'+path,{method:body===undefined?'GET':'POST',credentials:'same-origin',headers:{'content-type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:abort.signal})
          const value=await response.json()
          if(alive.current&&value.config&&typeof value.registered==='boolean')setStatus(value)
          if(!response.ok||value.ok!==true)throw new Error(value.error||t('hotkeyRequestError')+' ('+response.status+')')
          if(!alive.current)return
          if(path!=='toggle'){
            setStatus(value)
            if(replaceDraft&&value.config)setDraft({enabled:value.config.enabled===true,keyCode:value.config.keyCode,modifiers:value.config.modifiers,label:value.config.label||''})
            if(path==='configure')setNotice(t('hotkeySaved'))
          }
        }catch(e){if(alive.current&&e.name!=='AbortError')setError(String(e.message||e))}
        finally{pending.current=false;if(alive.current)setBusy(false)}
      }
      useEffect(()=>{alive.current=true;void request('status',undefined,true);return()=>{alive.current=false;controller.current?.abort()}},[])
      function capture(e){if(e.key==='Tab'||e.key==='Escape')return;e.preventDefault();e.stopPropagation();if(busy)return;if(['Meta','Control','Alt','Shift'].includes(e.key))return
        if(carbonKeys[e.code]===undefined||!(e.metaKey||e.ctrlKey||e.altKey)){setError(t('hotkeyInvalid'));return}
        const modifiers=(e.metaKey?256:0)|(e.shiftKey?512:0)|(e.altKey?2048:0)|(e.ctrlKey?4096:0)
        const label=[e.metaKey?'Command':'',e.ctrlKey?'Control':'',e.altKey?'Option':'',e.shiftKey?'Shift':'',e.code==='Space'?'Space':e.code.replace(/^(Key|Digit)/,'')].filter(Boolean).join('+')
        setDraft(old=>({...old,keyCode:carbonKeys[e.code],modifiers,label}));setError('');setNotice('')
      }
      const saved=status?.config
      const dirty=!saved||draft.enabled!==saved.enabled||draft.keyCode!==saved.keyCode||draft.modifiers!==saved.modifiers||draft.label!==saved.label
      const testReady=!busy&&!dirty&&!error&&!status?.error&&status?.supported===true&&status?.running===true&&status?.registered===true&&saved?.enabled===true
      const valid=Number.isInteger(draft.keyCode)&&Object.values(carbonKeys).includes(draft.keyCode)&&Number.isInteger(draft.modifiers)&&!!(draft.modifiers&(256|2048|4096))
      const stateText=!status?t('hotkeyLoading'):!status.supported?t('hotkeyUnsupported'):!saved?.enabled?t('hotkeyDisabled'):status.registered&&status.running?t('hotkeyReady'):t('hotkeyNotReady')
      return h('section',{className:'omni-wb-hotkey-settings',hidden:!active},
        h('h3',null,t('hotkeyTitle')),h('p',null,t('hotkeyNote')),
        h('label',{className:'omni-wb-setting-row'},h('input',{type:'checkbox',checked:draft.enabled,disabled:busy||!status?.supported,onChange:e=>{setDraft(old=>({...old,enabled:e.target.checked}));setNotice('')}}),t('hotkeyEnabled')),
        h('label',{className:'omni-wb-setting-row'},t('hotkeyBinding'),h('input',{className:'omni-wb-hotkey-input',readOnly:true,value:draft.label,placeholder:t('hotkeyRecord'),disabled:busy||!status?.supported,onKeyDown:capture,'aria-describedby':'omni-hotkey-hint'})),
        h('p',{id:'omni-hotkey-hint'},t('hotkeyHint')),h('p',{role:'status'},t('hotkeyStatus')+': '+stateText),
        status?.error&&h('p',{role:'alert',className:'omni-wb-setting-error'},String(status.error)),error&&h('p',{role:'alert',className:'omni-wb-setting-error'},error),notice&&h('p',{role:'status'},notice),
        h('div',{className:'omni-wb-setting-actions'},h('button',{disabled:busy||!status?.supported||(!valid&&draft.enabled),onClick:()=>request('configure',draft,true)},t(busy?'saving':'save')),h('button',{disabled:busy,onClick:()=>request('status')},t('refreshStatus'))),
        h('p',null,t('hotkeyTestNote')),h('button',{disabled:!testReady,onClick:()=>request('toggle',{})},t('hotkeyTest')))
    }
    const OMNI_LOGO = Object.freeze({viewBox:'0 0 1024 1024', paths:[
      'M 370.50,478.00 Q 369.00,476.00 364.50,477.00 Q 360.00,478.00 279.00,526.00 Q 198.00,574.00 195.50,577.00 Q 193.00,580.00 193.00,625.00 Q 193.00,670.00 196.50,680.50 Q 200.00,691.00 210.00,701.50 Q 220.00,712.00 258.50,734.00 Q 297.00,756.00 302.00,755.00 Q 307.00,754.00 385.00,708.00 Q 463.00,662.00 467.00,657.00 Q 471.00,652.00 468.00,648.50 Q 465.00,645.00 427.00,623.50 Q 389.00,602.00 381.50,596.50 Q 374.00,591.00 373.00,588.50 Q 372.00,586.00 372.00,533.00 Q 372.00,480.00 370.50,478.00 Z',
      'M 765.50,287.00 Q 728.00,266.00 722.50,267.50 Q 717.00,269.00 635.00,318.00 Q 553.00,367.00 553.00,369.50 Q 553.00,372.00 555.00,374.00 Q 557.00,376.00 603.00,403.50 Q 649.00,431.00 650.50,436.00 Q 652.00,441.00 652.00,489.50 Q 652.00,538.00 654.00,540.50 Q 656.00,543.00 659.50,543.00 Q 663.00,543.00 742.00,496.50 Q 821.00,450.00 826.00,445.00 Q 831.00,440.00 831.00,394.50 Q 831.00,349.00 827.00,338.50 Q 823.00,328.00 813.00,318.00 Q 803.00,308.00 765.50,287.00 Z',
      'M 469.50,370.00 Q 470.00,367.00 385.50,317.00 Q 301.00,267.00 298.00,266.50 Q 295.00,266.00 283.50,272.00 Q 272.00,278.00 243.00,296.00 Q 214.00,314.00 209.50,318.50 Q 205.00,323.00 200.50,331.00 Q 196.00,339.00 194.50,346.00 Q 193.00,353.00 193.00,433.00 Q 193.00,513.00 194.00,517.00 Q 195.00,521.00 198.00,523.50 Q 201.00,526.00 208.00,524.50 Q 215.00,523.00 342.00,448.00 Q 469.00,373.00 469.50,370.00 Z',
      'M 615.00,716.00 Q 614.00,620.00 611.50,618.50 Q 609.00,617.00 605.50,618.00 Q 602.00,619.00 481.00,691.00 Q 360.00,763.00 353.50,768.00 Q 347.00,773.00 346.50,778.50 Q 346.00,784.00 408.00,820.50 Q 470.00,857.00 487.50,865.00 Q 505.00,873.00 513.00,873.00 Q 521.00,873.00 526.50,871.00 Q 532.00,869.00 567.00,849.00 Q 602.00,829.00 608.00,824.00 Q 614.00,819.00 615.00,815.50 Q 616.00,812.00 615.00,716.00 Z',
      'M 829.00,496.50 Q 827.00,494.00 824.00,493.00 Q 821.00,492.00 815.00,494.50 Q 809.00,497.00 748.00,532.50 Q 687.00,568.00 670.50,579.50 Q 654.00,591.00 653.00,594.50 Q 652.00,598.00 652.00,692.50 Q 652.00,787.00 653.50,789.50 Q 655.00,792.00 661.00,792.50 Q 667.00,793.00 716.00,764.50 Q 765.00,736.00 787.00,722.00 Q 809.00,708.00 816.50,700.00 Q 824.00,692.00 827.50,683.00 Q 831.00,674.00 831.00,586.50 Q 831.00,499.00 829.00,496.50 Z',
      'M 349.00,235.50 Q 344.00,240.00 345.00,245.50 Q 346.00,251.00 352.50,256.00 Q 359.00,261.00 434.50,304.00 Q 510.00,347.00 516.50,345.00 Q 523.00,343.00 599.00,299.00 Q 675.00,255.00 678.00,248.50 Q 681.00,242.00 678.00,237.50 Q 675.00,233.00 607.00,194.00 Q 539.00,155.00 527.50,151.00 Q 516.00,147.00 507.00,148.00 Q 498.00,149.00 478.00,159.00 Q 458.00,169.00 451.00,174.50 Q 444.00,180.00 399.00,205.50 Q 354.00,231.00 349.00,235.50 Z',
      'M 514.00,394.00 Q 509.00,393.00 459.00,423.50 Q 409.00,454.00 408.50,510.50 Q 408.00,567.00 410.00,570.00 Q 412.00,573.00 457.50,599.50 Q 503.00,626.00 508.50,627.50 Q 514.00,629.00 564.50,598.50 Q 615.00,568.00 615.00,511.00 Q 615.00,454.00 612.00,451.00 Q 609.00,448.00 564.00,421.50 Q 519.00,395.00 514.00,394.00 Z',
    ]})
    function Icon({size=20}) { return h('svg',{width:size,height:size,viewBox:OMNI_LOGO.viewBox,fill:'currentColor',stroke:'none','aria-hidden':true,focusable:'false',style:{display:'block'}},OMNI_LOGO.paths.map((d,i)=>h('path',{key:i,d}))) }
    // Preserve OmniAi's drag band while excluding interactive controls.
    const windowDragCss = `
.omni-wb .omni-wb-nav,.omni-wb-nav-space,.omni-wb-tabs-container{-webkit-app-region:drag;app-region:drag}
.omni-wb .omni-wb-tabs,.omni-wb .omni-wb-tab,.omni-wb-controls,.omni-wb-control,.omni-wb-shade,.omni-wb-help-shade{-webkit-app-region:no-drag;app-region:no-drag}
`
    const navbarCss = `
.omni-wb{font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text',sans-serif}
.omni-wb,[data-sidebar-collapsed]:has([data-omni-workbench-visible="true"]){--omni-nav-bg:rgba(246,246,246,.96);--omni-text:#1a1a1a;--omni-muted:rgba(0,0,0,.28);--omni-active:rgba(0,0,0,.08);--omni-divider:rgba(0,0,0,.08)}
@media(prefers-color-scheme:dark){.omni-wb,[data-sidebar-collapsed]:has([data-omni-workbench-visible="true"]){--omni-nav-bg:rgba(28,28,28,.96);--omni-text:#f0f0f0;--omni-muted:rgba(255,255,255,.28);--omni-active:rgba(255,255,255,.1);--omni-divider:rgba(255,255,255,.06)}}
/* Paint the clipped chrome band beneath the host's controls, using the nav tokens. */
html[data-platform="darwin"] [data-sidebar-collapsed]:has([data-omni-workbench-visible="true"]) > [data-shell-leading]::before{content:"";position:absolute;left:-88px;top:-11px;width:var(--dsh-frame-leading-clearance);height:44px;box-sizing:border-box;background:var(--omni-nav-bg);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border-bottom:.5px solid var(--omni-divider);transition:background .15s ease;pointer-events:none;z-index:-1}
html[data-platform="darwin"][data-fullscreen] [data-sidebar-collapsed]:has([data-omni-workbench-visible="true"]) > [data-shell-leading]::before{left:-12px}
.omni-wb .omni-wb-nav{box-sizing:border-box;height:44px;min-height:44px;flex-shrink:0;display:flex;align-items:center;flex-wrap:nowrap;gap:0;padding:0 16px 0 0;background:var(--omni-nav-bg);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border-bottom:.5px solid var(--omni-divider);transition:background .15s ease;position:relative;z-index:0}
.omni-wb-nav-space{width:max(76px,var(--dsh-frame-leading-clearance,0px));flex-shrink:0}
.omni-wb-tabs-container{flex:1;min-width:0;display:flex;justify-content:safe center;align-items:center;overflow:hidden;margin-right:116px}
.omni-wb .omni-wb-tabs{max-width:100%;display:flex;align-items:center;gap:2px;overflow-x:auto;flex:0 1 auto;scrollbar-width:none}
.omni-wb-tabs::-webkit-scrollbar{display:none}
.omni-wb .omni-wb-tab{box-sizing:border-box;display:flex;align-items:center;gap:5px;padding:5px 12px;border-radius:8px;cursor:pointer;border:none;background:transparent;color:var(--omni-muted);font-size:13px;font-weight:400;font-family:inherit;line-height:normal;letter-spacing:normal;transition:all .12s ease;white-space:nowrap;flex-shrink:0;position:relative;z-index:1}
.omni-wb .omni-wb-tab:hover{color:var(--omni-text);background:var(--omni-active)}
.omni-wb .omni-wb-tab[aria-selected=true]{background:var(--omni-active);color:var(--omni-text);font-weight:500;border:none}
.omni-wb-tab svg{flex-shrink:0;width:14px;height:14px}
.omni-wb-tab-icon{display:flex;align-items:center;flex-shrink:0}
`
    const css = `
.omni-wb{height:100%;min-height:0;display:flex;flex-direction:column;position:relative;isolation:isolate;background:var(--dsw-alias-bg-base);color:var(--omni-text)}
.omni-wb *{box-sizing:border-box}.omni-wb button{font-family:inherit;cursor:pointer}.omni-wb button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}.omni-wb button:disabled{cursor:not-allowed;opacity:.4}
.omni-wb-stage{position:relative;flex:1;min-height:0;overflow:hidden}.omni-wb-page{position:absolute;inset:0;display:flex;flex-direction:column}.omni-wb-page[hidden]{display:none}.omni-wb-host{flex:1;min-height:0;display:flex}.omni-wb-host webview{width:100%;height:100%;flex:1;border:0}.omni-wb-empty{padding:32px;font-size:13px;color:var(--omni-muted)}
.omni-wb-controls{position:absolute;right:16px;top:0;height:44px;display:flex;align-items:center;gap:12px}.omni-wb-control{display:flex;align-items:center;justify-content:center;padding:4px;border:0;border-radius:6px;background:none;color:var(--omni-muted)}.omni-wb-control:hover{color:var(--omni-text)}
.omni-wb-shade{position:absolute;inset:44px 0 0;z-index:5}.omni-wb-market{position:absolute;right:14px;top:2px;width:360px;max-width:calc(100% - 28px);max-height:70vh;overflow:auto;background:var(--omni-nav-bg);backdrop-filter:blur(30px);border:.5px solid var(--omni-divider);border-radius:14px;box-shadow:0 16px 48px rgba(0,0,0,.28);padding:14px}.omni-wb-layout{display:flex;gap:4px;padding:3px;margin-bottom:12px;background:var(--omni-active);border-radius:9px}.omni-wb-layout button{flex:1;padding:6px 0;border:0;border-radius:7px;background:transparent;color:var(--omni-muted);font-size:13px;font-weight:500}.omni-wb-layout button[aria-pressed=true]{background:var(--omni-nav-bg);color:var(--omni-text);box-shadow:0 1px 3px rgba(0,0,0,.12)}.omni-wb-collab-hint{margin:-4px 2px 12px;font-size:11.5px;line-height:1.5;color:var(--omni-muted)}
.omni-wb-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.omni-wb-cell{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;padding:14px 6px;border:.5px solid var(--omni-divider);border-radius:10px;background:transparent;color:var(--omni-muted);font-size:12px}.omni-wb-cell:hover{background:var(--omni-active);color:var(--omni-text)}.omni-wb-cell[aria-pressed=true]{border-color:transparent;background:var(--omni-active);color:var(--omni-text);box-shadow:inset 0 0 0 1.5px var(--omni-text)}.omni-wb-cell-icon{display:flex}.omni-wb-cell-icon svg{width:22px;height:22px}.omni-wb-cell-name{font-weight:500}.omni-wb-globe{position:absolute;right:6px;top:6px;display:flex}.omni-wb-globe svg{width:13px;height:13px}.omni-wb-tab[draggable=true]{user-select:none}.omni-wb-tab.dragging{opacity:.5}
.omni-wb-help-shade{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:6;background:rgba(0,0,0,.4)}.omni-wb-help{width:560px;max-width:calc(100% - 32px);max-height:80%;overflow:auto;padding:24px;border-radius:14px;background:var(--omni-nav-bg);color:var(--omni-text);font-size:13px;line-height:1.7}.omni-wb-help h2{font-size:18px;margin:0 0 16px}.omni-wb-help h3{font-size:13px;margin:16px 0 6px}.omni-wb-help p{margin:0 0 8px}.omni-wb-setting-row{display:flex;align-items:center;gap:10px;margin:14px 0}.omni-wb-hotkey-input{min-width:0;flex:1;padding:7px 10px;border:1px solid var(--omni-divider);border-radius:8px;background:var(--omni-active);color:inherit;font:inherit}.omni-wb-setting-actions{display:flex;gap:8px;margin:14px 0}.omni-wb-hotkey-settings{margin-top:16px;padding-top:4px;border-top:1px solid var(--omni-divider)}.omni-wb-hotkey-settings[hidden]{display:none}.omni-wb-hotkey-settings button{border:1px solid var(--omni-divider);border-radius:8px;padding:7px 10px;background:var(--omni-active);color:inherit}.omni-wb-setting-error{color:var(--dsw-alias-state-error-primary)}.omni-wb-help-close{display:block;margin:20px 0 0 auto;border:0;padding:7px 18px;border-radius:8px;background:var(--omni-active);color:inherit}.omni-wb-width-hint{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);max-width:90%;padding:6px 12px;border-radius:8px;font-size:12px;background:var(--omni-nav-bg);color:var(--omni-text);pointer-events:none}
`
    function Glyph({kind}) {
      if(kind==='market')return h('svg',{width:16,height:16,viewBox:'0 0 48 48',fill:'none','aria-hidden':true},h('path',{d:'M20 6H6V17H20V6ZM42 31H28V42H42V31ZM42 6H28V23H42V6ZM20 25H6V42H20V25Z',stroke:'currentColor',strokeWidth:4,strokeLinejoin:'round'}))
      return h('svg',{width:15,height:15,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,'aria-hidden':true},h('circle',{cx:12,cy:12,r:10}),h('path',{d:'M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3'}),h('path',{d:'M12 17h.01',strokeWidth:2.5}))
    }
    function Page({site,placement,core,browser,pages,onContextMenu}) {
      const host=useRef(null),context=useRef(onContextMenu)
      context.current=onContextMenu
      useEffect(()=>{
        let alive=true,unsubscribe
        const instance=core.createPage({browser,document,site,onContextMenu:point=>context.current(site.id,point)})
        pages.current.set(site.id,instance)
        instance.mount(host.current).then(()=>{if(alive&&instance.leaseId())unsubscribe=browser.onOpenRequested?.(instance.leaseId(),url=>instance.navigate(url))}).catch(console.error)
        return()=>{alive=false;unsubscribe?.();pages.current.delete(site.id);instance.dispose()}
      },[site.id,core,browser,pages])
      return h('section',{className:'omni-wb-page',hidden:!placement,style:placement||{},role:'tabpanel','aria-label':site.name},h('div',{ref:host,className:'omni-wb-host'}))
    }
    const PREF_KEY='omni-ai-workbench.preferences.v1'
    function readPrefs(){try{const value=JSON.parse(localStorage.getItem(PREF_KEY)||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{}}catch{return {}}}
    function normalizePrefs(raw,sites){
      const known=new Set(sites.map(s=>s.id)),clean=a=>[...new Set(Array.isArray(a)?a:[])].filter(id=>known.has(id))
      let pinned=clean(raw.pinned);if(!pinned.length)pinned=['deepseek','glm','doubao','minimax','kimi','wenxin'].filter(id=>known.has(id))
      if(!pinned.length)pinned=[sites[0].id]
      const collab=clean(raw.collab).slice(0,3)
      return {pinned,last:pinned.includes(raw.last)?raw.last:pinned[0],mode:raw.mode==='collab'?'collab':'focus',collab,focus:collab.includes(raw.focus)?raw.focus:collab[0]||''}
    }
    function Workbench({t,data,core,browser,panelVisible}) {
      const {sites,icons}=data
      const pages=useRef(new Map())
      const [contextMenu,setContextMenu]=useState(null)
      const menuRef=useRef(null)
      useEffect(()=>{if(!panelVisible){setContextMenu(null);setMarket(false);setHelp(false)}},[panelVisible])
      function openContextMenu(id,point){if(Number.isFinite(point.x)&&Number.isFinite(point.y))setContextMenu({id,x:point.x,y:point.y})}
      useEffect(()=>{if(!contextMenu)return;const menu=menuRef.current;if(menu){const bounds=menu.getBoundingClientRect();menu.style.left=Math.max(4,Math.min(contextMenu.x,window.innerWidth-bounds.width-4))+'px';menu.style.top=Math.max(4,Math.min(contextMenu.y,window.innerHeight-bounds.height-4))+'px';menu.focus()}function close(){setContextMenu(null)}function key(e){if(e.key==='Escape')close()}window.addEventListener('blur',close);window.addEventListener('resize',close);document.addEventListener('keydown',key);return()=>{window.removeEventListener('blur',close);window.removeEventListener('resize',close);document.removeEventListener('keydown',key)}},[contextMenu])
      const [prefs,setPrefs]=useState(()=>normalizePrefs(readPrefs(),sites)),[market,setMarket]=useState(false),[help,setHelp]=useState(false),[helpSection,setHelpSection]=useState('shortcuts'),[width,setWidth]=useState(0)
      const stage=useRef(null),drag=useRef(null),marketButton=useRef(null),helpButton=useRef(null),dialog=useRef(null)
      useEffect(()=>{try{localStorage.setItem(PREF_KEY,JSON.stringify(prefs))}catch{}},[prefs])
      useEffect(()=>{const node=stage.current;if(!node)return;const observer=new ResizeObserver(()=>setWidth(node.clientWidth));observer.observe(node);setWidth(node.clientWidth);return()=>observer.disconnect()},[])
      const collab=prefs.mode==='collab',tabs=collab?prefs.collab:prefs.pinned,active=collab?prefs.focus:prefs.last
      const visible=collab?prefs.collab.slice(0,Math.max(1,Math.floor(width/420))):[prefs.last]
      function change(patch){setPrefs(old=>normalizePrefs({...old,...(typeof patch==='function'?patch(old):patch)},sites))}
      function choose(id){change(collab?{focus:id}:{last:id})}
      function toggleSite(id){change(old=>{const key=old.mode==='collab'?'collab':'pinned',list=old[key],included=list.includes(id);if(included&&key==='pinned'&&list.length===1)return {};if(!included&&key==='collab'&&list.length>=3)return {};return {[key]:included?list.filter(x=>x!==id):[...list,id]}})}
      function reorder(source,target){if(!source||source===target)return;change(old=>{const key=old.mode==='collab'?'collab':'pinned',list=old[key].slice(),from=list.indexOf(source),to=list.indexOf(target);if(from<0||to<0)return {};list.splice(from,1);list.splice(to,0,source);return {[key]:list}})}
      useEffect(()=>{function key(e){if(!panelVisible)return;if(e.key==='Escape'){if(help){setHelp(false);helpButton.current?.focus()}else if(market){setMarket(false);marketButton.current?.focus()}}if((e.metaKey||e.ctrlKey)&&/^[1-9]$/.test(e.key)&&!market&&!help){const id=tabs[Number(e.key)-1];if(id){e.preventDefault();choose(id)}}}document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)},[tabs,market,help,collab,panelVisible])
      useEffect(()=>{if(!help)return;const node=dialog.current;node?.focus();function trap(e){if(e.key!=='Tab')return;const items=[...node.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled)')].filter(el=>!el.closest('[hidden]'));const first=items[0],last=items.at(-1);if(e.shiftKey&&(document.activeElement===first||document.activeElement===node)){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}node?.addEventListener('keydown',trap);return()=>node?.removeEventListener('keydown',trap)},[help])
      const byId=id=>sites.find(s=>s.id===id)
      const svg=(markup,className)=>h('span',{className,'aria-hidden':true,dangerouslySetInnerHTML:{__html:markup}})
      return h('div',{className:'omni-wb'},h('style',null,css+navbarCss+windowDragCss),
        contextMenu&&require('react-dom').createPortal(h('div',{style:{position:'fixed',inset:0,zIndex:10000,WebkitAppRegion:'no-drag'},onPointerDown:()=>setContextMenu(null),onContextMenu:e=>{e.preventDefault();setContextMenu(null)}},h('div',{ref:menuRef,role:'menu',tabIndex:-1,'aria-label':t('refreshCurrent'),style:{position:'fixed',left:contextMenu.x,top:contextMenu.y,padding:4,borderRadius:8,background:'var(--dsw-alias-bg-overlay)',border:'1px solid var(--dsw-alias-border-l1)'},onPointerDown:e=>e.stopPropagation()},h('button',{role:'menuitem',autoFocus:true,style:{border:0,borderRadius:5,padding:'8px 16px',background:'var(--dsw-alias-bg-layer-1)',color:'var(--dsw-alias-label-primary)',cursor:'pointer',fontSize:13},onClick:()=>{const page=pages.current.get(contextMenu.id);setContextMenu(null);if(page)void page.reload()}},t('refreshCurrent')))),document.body),
        h('header',{className:'omni-wb-nav','aria-label':t('title')},h('div',{className:'omni-wb-nav-space','aria-hidden':true}),
          h('div',{className:'omni-wb-tabs-container'},h('div',{className:'omni-wb-tabs',role:'tablist','aria-label':t('title')},tabs.map((id,i)=>{const site=byId(id);return h('button',{key:id,className:'omni-wb-tab',draggable:true,role:'tab','aria-selected':active===id,tabIndex:active===id?0:-1,onClick:()=>choose(id),onKeyDown:e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;choose(tabs[next]);e.currentTarget.parentNode.children[next]?.focus()},onDragStart:e=>{drag.current=id;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',id);e.currentTarget.classList.add('dragging')},onDragEnd:e=>{drag.current=null;e.currentTarget.classList.remove('dragging')},onDragOver:e=>{if(drag.current)e.preventDefault()},onDrop:e=>{if(!drag.current)return;e.preventDefault();reorder(drag.current,id)}},svg(icons[site.icon],'omni-wb-tab-icon'),site.name)}))),
          h('div',{className:'omni-wb-controls'},h('button',{ref:marketButton,className:'omni-wb-control',title:t('market'),'aria-label':t('market'),'aria-expanded':market,onClick:()=>{setHelp(false);setMarket(!market)}},h(Glyph,{kind:'market'})),h('button',{ref:helpButton,className:'omni-wb-control',title:t('help'),'aria-label':t('help'),onClick:()=>{setMarket(false);setHelp(true)}},h(Glyph,{kind:'help'})))),
        h('main',{ref:stage,className:'omni-wb-stage'},sites.map(site=>{const i=visible.indexOf(site.id),n=visible.length;const placement=i<0?null:{left:collab?`${100*i/n}%`:0,right:'auto',width:collab?`${100/n}%`:'100%',borderLeft:collab&&i>0?'1px solid var(--omni-divider)':0,boxShadow:collab&&active===site.id?'inset 0 0 0 1px var(--omni-divider)':'none'};return h(Page,{key:site.id,site,placement,core,browser,pages,onContextMenu:openContextMenu})}),collab&&!prefs.collab.length&&h('div',{className:'omni-wb-empty'},t('empty')),collab&&visible.length<prefs.collab.length&&h('div',{className:'omni-wb-width-hint',role:'status'},t('narrow'))),
        market&&h('div',{className:'omni-wb-shade',onClick:()=>setMarket(false)},h('div',{className:'omni-wb-market',onClick:e=>e.stopPropagation(),'aria-label':t('market')},
          h('div',{className:'omni-wb-layout'},['focus','collab'].map(mode=>h('button',{key:mode,'aria-pressed':prefs.mode===mode,onClick:()=>change({mode})},t(mode)))),collab&&h('p',{className:'omni-wb-collab-hint'},t('collabHint')),
          h('div',{className:'omni-wb-grid'},sites.map(site=>{const selected=tabs.includes(site.id),disabled=collab&&!selected&&tabs.length>=3;return h('button',{key:site.id,className:'omni-wb-cell','aria-pressed':selected,disabled,title:!collab&&selected&&tabs.length===1?t('keepOne'):site.name,onClick:()=>toggleSite(site.id)},svg(icons[site.icon],'omni-wb-cell-icon'),h('span',{className:'omni-wb-cell-name'},site.name),data.globalIds.includes(site.id)&&svg(icons['icon-globe'],'omni-wb-globe'))})))),
        help&&h('div',{className:'omni-wb-help-shade',onClick:()=>{setHelp(false);helpButton.current?.focus()}},h('div',{ref:dialog,className:'omni-wb-help',role:'dialog','aria-modal':true,'aria-label':t('help'),tabIndex:-1,onClick:e=>e.stopPropagation()},h('h2',null,t('help')),h('div',{className:'omni-wb-layout'},['shortcuts','setup','guide'].map(section=>h('button',{key:section,'aria-pressed':helpSection===section,onClick:()=>setHelpSection(section)},t(section)))),h('div',null,t('help.'+helpSection).split('\n').map((text,i)=>h('p',{key:i},text))),h(HotkeySettings,{t,active:helpSection==='shortcuts'}),h('button',{className:'omni-wb-help-close',onClick:()=>{setHelp(false);helpButton.current?.focus()}},t('close')))))
    }
    // The main slot only owns a measuring seat. Browser elements never move out
    // of the resident shell.overlay component when another main panel is selected.
    const seatListeners=new Set()
    let seat=null
    function publishSeat(node){seat=node;for(const cb of seatListeners)cb()}
    function subscribeSeat(cb){seatListeners.add(cb);return()=>seatListeners.delete(cb)}
    function PanelSeat(){const ref=useRef(null);useLayoutEffect(()=>{const node=ref.current;publishSeat(node);return()=>{if(seat===node)publishSeat(null)}},[]);return h('div',{ref,style:{flex:1,minHeight:0,minWidth:0,height:'100%'}})}
    function ResidentPanel({t,assets,usePanelInfo}) {
      const selected=usePanelInfo(info=>info.activePanelId===ID)
      const node=useSyncExternalStore(subscribeSeat,()=>seat)
      const [opened,setOpened]=useState(false)
      const frame=useRef(null)
      const [loaded,setLoaded]=useState(null),[error,setError]=useState('')
      useEffect(()=>{let alive=true;assets.then(value=>{if(alive)setLoaded(value)}).catch(e=>{if(alive)setError(String(e.message||e))});return()=>{alive=false}},[assets])
      useLayoutEffect(()=>{if(selected&&node)setOpened(true)},[selected,node])
      useLayoutEffect(()=>{
        const element=frame.current
        if(!element)return
        if(!selected||!node){element.style.visibility='hidden';element.style.pointerEvents='none';return}
        function position(){const r=node.getBoundingClientRect();const leading=parseFloat(getComputedStyle(node).getPropertyValue('--dsh-frame-leading-clearance'))||0;element.style.setProperty('--dsh-frame-leading-clearance',leading+'px');Object.assign(element.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',visibility:'visible',pointerEvents:'auto',clipPath:leading?'polygon('+leading+'px 0,100% 0,100% 100%,0 100%,0 44px,'+leading+'px 44px)':'none'})}
        position();const observer=new ResizeObserver(position);observer.observe(node);window.addEventListener('resize',position);window.addEventListener('scroll',position,true)
        return()=>{observer.disconnect();window.removeEventListener('resize',position);window.removeEventListener('scroll',position,true)}
      },[selected,node,opened,loaded,error])
      const browser=window.dshDesktop?.browser
      if(!opened)return null
      return h('div',{ref:frame,'data-omni-workbench-visible':selected?'true':'false','aria-hidden':!selected,inert:!selected?'':undefined,style:{position:'fixed',visibility:'hidden',pointerEvents:'none',overflow:'hidden'}},
        !browser?.acquire?h('div',{className:'omni-wb-empty'},t('desktop')):
        error?h('div',{className:'omni-wb-empty',role:'alert'},t('mount'),' ',error):
        loaded?h(Workbench,{t,data:loaded.data,core:loaded.core,browser,panelVisible:selected}):null)
    }
    function apply(ctx) {
      ctx.effect(()=>ctx.locale.register(NS,messages),'OmniAi translations')
      const t=ctx.locale.bind(NS)
      let scripts=new Set(),timers=new Set(),disposed=false
      function wait(ms){return new Promise(resolve=>{const timer=setTimeout(()=>{timers.delete(timer);resolve()},ms);timers.add(timer)})}
      async function loadScript(name){
        let lastError
        for(let attempt=0;attempt<8;attempt++){
          if(disposed)throw new Error(name)
          try{
            await new Promise((resolve,reject)=>{
              const script=document.createElement('script')
              script.src='/omni-ai-workbench/assets/'+name+(attempt?'?retry='+attempt:'')
              const done=()=>{scripts.delete(script);script.onload=null;script.onerror=null;script.remove()}
              script.onload=()=>{done();resolve()}
              script.onerror=()=>{done();reject(new Error(name))}
              scripts.add(script);document.head.appendChild(script)
            })
            return
          }catch(error){
            lastError=error
            if(attempt<7)await wait(Math.min(250*(2**attempt),2000))
          }
        }
        throw lastError||new Error(name)
      }
      const assets=Promise.all(['sites.js','browser.js'].map(loadScript)).then(()=>{
        const data=window.__OmniAiSites__,core=window.__OmniAiBrowserCore__
        if(!Array.isArray(data?.sites)||!Array.isArray(data.globalIds)||!data.icons||typeof core?.createPage!=='function')throw new Error('Invalid browser resources')
        return {data,core}
      })
      assets.catch(()=>{})
      ctx.effect(()=>()=>{disposed=true;timers.forEach(clearTimeout);timers.clear();scripts.forEach(s=>s.remove());scripts.clear()},'OmniAi resources')
      ctx.slots.inject('main',()=>ctx.slots.register({name:'main',key:ID,locale:NS},PanelSeat))
      ctx.slots.inject('shell.overlay',()=>ctx.slots.register({name:'shell.overlay',id:ID+'-resident',order:0,locale:NS,inject:()=>({t,assets})},ResidentPanel))
      ctx.slots.inject('sidebar.panellist',()=>ctx.slots.register({name:'sidebar.panellist',id:ID,order:25,locale:NS,label:()=>t('title')},Icon))
    }
    return {inject:['slots','locale'],apply}
  }
})
