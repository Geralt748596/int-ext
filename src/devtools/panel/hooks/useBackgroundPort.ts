import { useEffect, useRef, useCallback, useState } from 'react'
import type { Screenshot } from '../../../shared/types'

export interface PanelState {
  screenshots: Screenshot[]
  solutionChunks: string
  fullSolution: string | null
  solutionModel: string | null
  isLoading: boolean
  error: string | null
}

export function useBackgroundPort() {
  const portRef = useRef<chrome.runtime.Port | null>(null)
  const autosolveTriggered = useRef(false)
  const [state, setState] = useState<PanelState>({
    screenshots: [],
    solutionChunks: '',
    fullSolution: null,
    solutionModel: null,
    isLoading: false,
    error: null,
  })

  const isAutosolve =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).has('autosolve')

  useEffect(() => {
    const port = chrome.runtime.connect({ name: 'devtools-panel' })
    portRef.current = port

    port.postMessage({ type: 'GET_SCREENSHOTS' })

    port.onMessage.addListener((message) => {
      switch (message.type) {
        case 'SCREENSHOTS_LIST': {
          const screenshots = message.payload as Screenshot[]
          setState((prev) => ({ ...prev, screenshots }))

          if (isAutosolve && !autosolveTriggered.current && screenshots.length > 0) {
            autosolveTriggered.current = true
            setState((prev) => ({
              ...prev,
              isLoading: true,
              solutionChunks: '',
              fullSolution: null,
              solutionModel: null,
              error: null,
            }))
            port.postMessage({
              type: 'SOLVE_TASK',
              payload: { screenshots },
            })
          }
          break
        }

        case 'SCREENSHOT_CAPTURED':
          setState((prev) => ({
            ...prev,
            screenshots: [...prev.screenshots, message.payload as Screenshot],
          }))
          break

        case 'SCREENSHOT_REMOVED':
          setState((prev) => ({
            ...prev,
            screenshots: prev.screenshots.filter(
              (s) => s.id !== (message.payload as { id: string }).id,
            ),
          }))
          break

        case 'CLEAR_SCREENSHOTS':
          setState((prev) => ({ ...prev, screenshots: [] }))
          break

        case 'SOLUTION_CHUNK':
          setState((prev) => ({
            ...prev,
            solutionChunks: prev.solutionChunks + (message.payload as { chunk: string }).chunk,
          }))
          break

        case 'SOLUTION_READY':
          setState((prev) => ({
            ...prev,
            isLoading: false,
            fullSolution: (message.payload as { solution: string }).solution,
            solutionModel: (message.payload as { model: string }).model,
          }))
          break

        case 'SOLUTION_ERROR':
          setState((prev) => ({
            ...prev,
            isLoading: false,
            error: (message.payload as { error: string }).error,
          }))
          break
      }
    })

    port.onDisconnect.addListener(() => {
      portRef.current = null
    })

    return () => {
      port.disconnect()
    }
  }, [])

  const solveTask = useCallback(
    (screenshots: Screenshot[], customPrompt?: string) => {
      setState((prev) => ({
        ...prev,
        isLoading: true,
        solutionChunks: '',
        fullSolution: null,
        solutionModel: null,
        error: null,
      }))
      portRef.current?.postMessage({
        type: 'SOLVE_TASK',
        payload: { screenshots, customPrompt },
      })
    },
    [],
  )

  const clearScreenshots = useCallback(() => {
    portRef.current?.postMessage({ type: 'CLEAR_SCREENSHOTS' })
  }, [])

  const removeScreenshot = useCallback((id: string) => {
    portRef.current?.postMessage({
      type: 'REMOVE_SCREENSHOT',
      payload: { id },
    })
  }, [])

  const clearSolution = useCallback(() => {
    setState((prev) => ({
      ...prev,
      solutionChunks: '',
      fullSolution: null,
      solutionModel: null,
      error: null,
    }))
  }, [])

  const askFollowUp = useCallback((question: string) => {
    setState((prev) => ({
      ...prev,
      isLoading: true,
      solutionChunks: '',
      fullSolution: null,
      error: null,
    }))
    portRef.current?.postMessage({
      type: 'FOLLOW_UP',
      payload: { question },
    })
  }, [])

  return {
    ...state,
    solveTask,
    clearScreenshots,
    removeScreenshot,
    clearSolution,
    askFollowUp,
  }
}
