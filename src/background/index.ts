import type { Screenshot } from '../shared/types'
import {
  addScreenshot,
  getScreenshots,
  removeScreenshot,
  clearScreenshots,
  getSettings,
} from '../shared/storage'
import { buildSystemPrompt } from '../shared/prompt'

type ChatMessage = {
  role: 'system' | 'user' | 'assistant'
  content: string | Array<{ type: string; text?: string; image_url?: { url: string; detail: string } }>
}

const connectedPorts: chrome.runtime.Port[] = []
const conversationHistory = new Map<chrome.runtime.Port, ChatMessage[]>()

chrome.runtime.onConnect.addListener((port) => {
  if (port.name === 'devtools-panel') {
    connectedPorts.push(port)
    conversationHistory.set(port, [])

    port.onDisconnect.addListener(() => {
      const idx = connectedPorts.indexOf(port)
      if (idx !== -1) connectedPorts.splice(idx, 1)
      conversationHistory.delete(port)
    })

    port.onMessage.addListener((message) => {
      handlePortMessage(message, port)
    })
  }
})

function broadcastToPanel(message: unknown) {
  for (const port of connectedPorts) {
    try {
      port.postMessage(message)
    } catch {
      // port disconnected
    }
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'CAPTURE_SCREENSHOT') {
    handleCaptureScreenshot().then(sendResponse)
    return true
  }

  if (message.type === 'GET_SCREENSHOTS') {
    getScreenshots().then(sendResponse)
    return true
  }

  if (message.type === 'CLEAR_SCREENSHOTS') {
    clearScreenshots().then(() => {
      broadcastToPanel({ type: 'CLEAR_SCREENSHOTS' })
      sendResponse({ success: true })
    })
    return true
  }
})

async function handlePortMessage(message: { type: string; payload?: unknown }, port: chrome.runtime.Port) {
  if (message.type === 'GET_SCREENSHOTS') {
    const screenshots = await getScreenshots()
    port.postMessage({ type: 'SCREENSHOTS_LIST', payload: screenshots })
  }

  if (message.type === 'CLEAR_SCREENSHOTS') {
    await clearScreenshots()
    broadcastToPanel({ type: 'CLEAR_SCREENSHOTS' })
  }

  if (message.type === 'REMOVE_SCREENSHOT') {
    const { id } = message.payload as { id: string }
    await removeScreenshot(id)
    broadcastToPanel({ type: 'SCREENSHOT_REMOVED', payload: { id } })
  }

  if (message.type === 'SOLVE_TASK') {
    const { screenshots, customPrompt } = message.payload as {
      screenshots: Screenshot[]
      customPrompt?: string
    }
    await solveTask(screenshots, port, customPrompt)
  }

  if (message.type === 'FOLLOW_UP') {
    const { question } = message.payload as { question: string }
    await handleFollowUp(question, port)
  }
}

async function handleCaptureScreenshot(): Promise<Screenshot | { error: string }> {
  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    })
    if (!tab?.id) {
      return { error: 'No active tab found' }
    }

    const dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, {
      format: 'png',
    })

    const screenshot: Screenshot = {
      id: crypto.randomUUID(),
      dataUrl,
      timestamp: Date.now(),
    }

    await addScreenshot(screenshot)

    broadcastToPanel({
      type: 'SCREENSHOT_CAPTURED',
      payload: screenshot,
    })

    const settings = await getSettings()
    if (settings.silentMode) {
      await openPanelTab(tab.index)
    }

    return screenshot
  } catch (err) {
    return { error: String(err) }
  }
}

async function openPanelTab(currentTabIndex: number) {
  const panelUrl = chrome.runtime.getURL('panel.html')
  const existing = await chrome.tabs.query({ url: panelUrl + '*' })

  if (existing.length > 0 && existing[0].id) {
    await chrome.tabs.update(existing[0].id, {
      url: panelUrl + '?autosolve=1',
    })
  } else {
    await chrome.tabs.create({
      url: panelUrl + '?autosolve=1',
      index: currentTabIndex + 1,
      active: false,
    })
  }
}

async function solveTask(
  screenshots: Screenshot[],
  port: chrome.runtime.Port,
  customPrompt?: string,
) {
  const settings = await getSettings()

  if (!settings.apiKey) {
    port.postMessage({
      type: 'SOLUTION_ERROR',
      payload: { error: 'API key is not configured. Go to extension Options to set it.' },
    })
    return
  }

  const systemPrompt = buildSystemPrompt(settings.language, customPrompt || settings.customSystemPrompt)

  const imageContent = screenshots.map((s) => ({
    type: 'image_url' as const,
    image_url: { url: s.dataUrl, detail: 'high' as const },
  }))

  const messages: ChatMessage[] = [
    { role: 'system', content: systemPrompt },
    {
      role: 'user',
      content: [
        ...imageContent,
        {
          type: 'text' as const,
          text: 'Solve this coding task. Provide the complete solution with code and explanation.',
        },
      ],
    },
  ]

  conversationHistory.set(port, [...messages])

  await streamCompletion(messages, settings.model, settings.apiKey, port)
}

async function handleFollowUp(question: string, port: chrome.runtime.Port) {
  const settings = await getSettings()

  if (!settings.apiKey) {
    port.postMessage({
      type: 'SOLUTION_ERROR',
      payload: { error: 'API key is not configured.' },
    })
    return
  }

  const history = conversationHistory.get(port) ?? []
  history.push({ role: 'user', content: question })
  conversationHistory.set(port, history)

  await streamCompletion(history, settings.model, settings.apiKey, port)
}

async function streamCompletion(
  messages: ChatMessage[],
  model: string,
  apiKey: string,
  port: chrome.runtime.Port,
) {
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: 4096,
        stream: true,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      const errorMsg =
        (errorData as { error?: { message?: string } }).error?.message ||
        `API error: ${response.status} ${response.statusText}`
      port.postMessage({
        type: 'SOLUTION_ERROR',
        payload: { error: errorMsg },
      })
      return
    }

    const reader = response.body?.getReader()
    if (!reader) {
      port.postMessage({
        type: 'SOLUTION_ERROR',
        payload: { error: 'Failed to read response stream' },
      })
      return
    }

    const decoder = new TextDecoder()
    let fullSolution = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const text = decoder.decode(value, { stream: true })
      const lines = text.split('\n').filter((line) => line.startsWith('data: '))

      for (const line of lines) {
        const data = line.slice(6).trim()
        if (data === '[DONE]') continue

        try {
          const parsed = JSON.parse(data)
          const delta = parsed.choices?.[0]?.delta?.content
          if (delta) {
            fullSolution += delta
            port.postMessage({
              type: 'SOLUTION_CHUNK',
              payload: { chunk: delta, done: false },
            })
          }
        } catch {
          // skip malformed SSE fragments
        }
      }
    }

    const history = conversationHistory.get(port)
    if (history) {
      history.push({ role: 'assistant', content: fullSolution })
    }

    port.postMessage({
      type: 'SOLUTION_READY',
      payload: { solution: fullSolution, model },
    })
  } catch (err) {
    port.postMessage({
      type: 'SOLUTION_ERROR',
      payload: { error: `Network error: ${String(err)}` },
    })
  }
}

chrome.runtime.onInstalled.addListener(() => {
  console.log('Interview Helper extension installed')
})
