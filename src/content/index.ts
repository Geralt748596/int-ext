let silentMode = false

chrome.storage.local.get('settings', (result) => {
  const settings = result.settings as Record<string, unknown> | undefined
  silentMode = (settings?.silentMode as boolean) ?? false
})

chrome.storage.onChanged.addListener((changes) => {
  if (changes.settings?.newValue) {
    const settings = changes.settings.newValue as Record<string, unknown>
    silentMode = (settings.silentMode as boolean) ?? false
  }
})

function showCaptureOverlay() {
  const overlay = document.createElement('div')
  overlay.style.cssText = [
    'position: fixed',
    'inset: 0',
    'border: 4px solid #22c55e',
    'z-index: 2147483647',
    'pointer-events: none',
    'transition: opacity 0.4s ease-out',
    'opacity: 1',
  ].join(';')

  document.body.appendChild(overlay)
  setTimeout(() => {
    overlay.style.opacity = '0'
  }, 100)
  setTimeout(() => {
    overlay.remove()
  }, 600)
}

function showToast(message: string, isError = false) {
  const toast = document.createElement('div')
  toast.textContent = message
  toast.style.cssText = [
    'position: fixed',
    'bottom: 20px',
    'right: 20px',
    'padding: 10px 16px',
    'font-family: system-ui, sans-serif',
    'font-size: 13px',
    `color: ${isError ? '#fca5a5' : '#d1fae5'}`,
    `background: ${isError ? '#450a0a' : '#052e16'}`,
    `border: 1px solid ${isError ? '#7f1d1d' : '#166534'}`,
    'border-radius: 8px',
    'z-index: 2147483647',
    'pointer-events: none',
    'transition: opacity 0.3s ease-out',
    'opacity: 1',
    'box-shadow: 0 4px 12px rgba(0,0,0,0.4)',
  ].join(';')

  document.body.appendChild(toast)
  setTimeout(() => {
    toast.style.opacity = '0'
  }, 1500)
  setTimeout(() => {
    toast.remove()
  }, 2000)
}

document.addEventListener('keydown', (e: KeyboardEvent) => {
  if (e.shiftKey && e.key === 'L') {
    e.preventDefault()
    if (!silentMode) showCaptureOverlay()
    chrome.runtime.sendMessage(
      { type: 'CAPTURE_SCREENSHOT' },
      (response) => {
        if (silentMode) return
        if (chrome.runtime.lastError) {
          showToast('Capture failed: ' + chrome.runtime.lastError.message, true)
          return
        }
        if (response && 'error' in response) {
          showToast('Capture failed: ' + response.error, true)
        } else {
          showToast('Screenshot captured! Open DevTools panel to solve.')
        }
      },
    )
  }
})
