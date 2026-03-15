export interface Screenshot {
  id: string
  dataUrl: string
  timestamp: number
}

export type MessageType =
  | 'CAPTURE_SCREENSHOT'
  | 'SCREENSHOT_CAPTURED'
  | 'SOLVE_TASK'
  | 'SOLUTION_READY'
  | 'SOLUTION_ERROR'
  | 'SOLUTION_CHUNK'
  | 'GET_SCREENSHOTS'
  | 'CLEAR_SCREENSHOTS'

export interface ExtensionMessage {
  type: MessageType
  payload?: unknown
}

export interface CaptureScreenshotMessage extends ExtensionMessage {
  type: 'CAPTURE_SCREENSHOT'
}

export interface ScreenshotCapturedMessage extends ExtensionMessage {
  type: 'SCREENSHOT_CAPTURED'
  payload: Screenshot
}

export interface SolveTaskMessage extends ExtensionMessage {
  type: 'SOLVE_TASK'
  payload: {
    screenshots: Screenshot[]
    customPrompt?: string
  }
}

export interface SolutionReadyMessage extends ExtensionMessage {
  type: 'SOLUTION_READY'
  payload: {
    solution: string
    model: string
  }
}

export interface SolutionErrorMessage extends ExtensionMessage {
  type: 'SOLUTION_ERROR'
  payload: {
    error: string
  }
}

export interface SolutionChunkMessage extends ExtensionMessage {
  type: 'SOLUTION_CHUNK'
  payload: {
    chunk: string
    done: boolean
  }
}

export interface ExtensionSettings {
  apiKey: string
  model: string
  language: string
  customSystemPrompt: string
  silentMode: boolean
}

export const ENV_API_KEY: string = import.meta.env.VITE_OPENAI_API_KEY ?? ''

export const DEFAULT_SETTINGS: ExtensionSettings = {
  apiKey: ENV_API_KEY,
  model: 'gpt-4o',
  language: 'ru',
  customSystemPrompt: '',
  silentMode: false,
}
