/* OmniAi browser lifecycle. Loaded before client.js; no DSH module registration. */
(function (root) {
  'use strict'

  const SAFARI_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15'
  const message = (error) => error && error.message ? error.message : String(error)
  const aborted = (error) => error && (error.code === 'ERR_ABORTED' || error.errno === -3 || error.errorCode === -3) || /ERR_ABORTED/.test(message(error))

  function createPage({ browser, document, site, onContextMenu }) {
    let disposed = false
    let webview = null
    let lease = null
    let mountPromise = null
    let releasePromise = Promise.resolve()
    let host = null
    let guestReady = false
    let navigation = 0
    let targetURL = site.url
    let currentURL = site.url
    const listeners = []

    function log(error) {
      // Cleanup and observer failures cannot be delivered through a disposed UI.
      console.error('[OmniAi browser]', error)
    }

    function fail(error) { log(error) }

    function getURL() {
      try {
        return webview && webview.getURL() || ''
      } catch (error) {
        // Electron throws before the guest is attached; the requested URL remains valid.
        return ''
      }
    }

    function releaseLease() {
      if (!lease) return releasePromise
      const owned = lease
      lease = null // Claim release synchronously, before any await or reentrant callback.
      releasePromise = (async () => {
        try {
          await browser.release(owned.lease)
        } catch (error) {
          log(new Error('释放浏览器租约失败：' + message(error)))
        }
      })()
      return releasePromise
    }

    function removeElement() {
      for (const [name, listener] of listeners.splice(0)) {
        try { webview.removeEventListener(name, listener) } catch (error) { log(error) }
      }
      if (webview) {
        try { webview.remove() } catch (error) { log(error) }
      }
      webview = null
      guestReady = false
    }

    function listen(name, listener) {
      // Electron event callbacks must never leak a thrown error or rejected promise.
      const safe = (event) => {
        if (disposed) return
        try { Promise.resolve(listener(event)).catch(fail) } catch (error) { fail(error) }
      }
      webview.addEventListener(name, safe)
      listeners.push([name, safe])
    }

    function normalizeZoom() {
      try {
        const zoom = webview.getZoomFactor()
        if (Number.isFinite(zoom) && Math.abs(zoom - 1) > 0.001) webview.setZoomFactor(1)
      } catch (error) {
        log(new Error('恢复页面缩放失败：' + message(error)))
      }
    }

    async function load(url) {
      if (disposed || !webview || !guestReady) return false
      const view = webview
      const request = ++navigation
      targetURL = url
      currentURL = url
      // An observer may synchronously dispose the page.
      if (disposed || webview !== view) return false
      try {
        await view.loadURL(url)
        return !disposed && request === navigation
      } catch (error) {
        if (!disposed && request === navigation && !aborted(error)) fail(error)
        return false
      }
    }

    function attachListeners() {
      listen('context-menu', event => {
        if (typeof onContextMenu !== 'function') return
        event.preventDefault()
        const x = event.params?.x
        const y = event.params?.y
        if (!Number.isFinite(x) || !Number.isFinite(y)) {
          console.warn('[OmniAi context menu] Missing pointer coordinates')
          return
        }
        // Chromium 152 RenderFrameHostImpl::ShowContextMenu transforms this
        // point to the outer/root view before Electron forwards params unchanged.
        // Do NOT add the webview bounds again. Convert root DIPs to host CSS px.
        const cssToDip = root.outerWidth > 0 && root.innerWidth > 0
          ? root.outerWidth / root.innerWidth : 1
        onContextMenu({ x: x / cssToDip, y: y / cssToDip })
      })
      listen('dom-ready', () => {
        normalizeZoom()
        if (!guestReady) {
          guestReady = true
          return load(targetURL)
        }
      })
    }

    function mount(nextHost) {
      if (disposed) return Promise.resolve(false)
      host = nextHost
      if (mountPromise) {
        if (webview && webview.parentNode !== host) {
          try { host.appendChild(webview) } catch (error) { fail(error) }
        }
        return mountPromise
      }
      // Defer acquisition to make mountPromise visible to reentrant observers.
      mountPromise = Promise.resolve().then(async () => {
        if (disposed) return false
        try {
          if (!host || typeof host.appendChild !== 'function') throw new Error('浏览器挂载容器不可用')
          if (!browser || typeof browser.acquire !== 'function' || typeof browser.release !== 'function') throw new Error('当前环境不支持内嵌浏览器（需要 DSH Desktop）')
          lease = await browser.acquire('omni-ai:' + site.id)
          if (disposed) {
            await releaseLease()
            return false
          }
          if (!lease || !lease.lease || !lease.partition) throw new Error('浏览器未返回有效租约')
          webview = document.createElement('webview')
          webview.setAttribute('partition', lease.partition)
          webview.setAttribute('src', 'about:blank#' + lease.lease)
          webview.setAttribute('allowpopups', '')
          webview.setAttribute('data-id', site.id)
          if (site.id !== 'claude' && site.id !== 'chatgpt') webview.setAttribute('useragent', SAFARI_UA)
          webview.style.width = '100%'
          webview.style.height = '100%'
          webview.style.border = '0'
          attachListeners()
          host.appendChild(webview)
          return true
        } catch (error) {
          removeElement()
          await releaseLease()
          if (!disposed) fail(error)
          return false
        }
      }).then((mounted) => {
        if (!mounted && !disposed) mountPromise = null
        return mounted
      })
      return mountPromise
    }

    function navigate(url) {
      if (disposed) return Promise.resolve(false)
      try {
        const parsed = new URL(url)
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') throw new Error('仅支持 HTTP 或 HTTPS 页面地址')
        targetURL = parsed.href
        currentURL = targetURL
      } catch (error) {
        fail(error)
        return Promise.resolve(false)
      }
      if (!guestReady) return Promise.resolve(true) // Latest request wins during acquisition/attachment.
      return load(targetURL)
    }

    function reload() {
      // loadURL also works after a failed navigation or renderer crash.
      const url = getURL()
      return navigate(/^https?:\/\//i.test(url) ? url : currentURL || targetURL)
    }

    function dispose() {
      if (!disposed) {
        disposed = true
        ++navigation
        removeElement()
        host = null
        void releaseLease()
      }
      // If acquire is still pending, mount releases its eventual lease exactly once.
      return (mountPromise || Promise.resolve()).then(() => releasePromise)
    }

    function owns(candidate) {
      const id = candidate && typeof candidate === 'object' ? candidate.lease : candidate
      return !disposed && !!lease && lease.lease === id
    }

    return { mount, navigate, reload, home: () => navigate(site.url), dispose, owns, leaseId: () => lease?.lease }
  }

  root.__OmniAiBrowserCore__ = Object.freeze({ createPage })
})(window)
