import { useRef, useEffect } from 'react'
import { useBackgroundPort } from './hooks/useBackgroundPort'
import { ScreenshotList } from './components/ScreenshotList'
import { SolutionView } from './components/SolutionView'
import { PromptEditor } from './components/PromptEditor'
import 'highlight.js/styles/github-dark.css'
import './panel.css'

export function Panel() {
  const {
    screenshots,
    solutionChunks,
    fullSolution,
    solutionModel,
    isLoading,
    error,
    solveTask,
    clearScreenshots,
    removeScreenshot,
    clearSolution,
    askFollowUp,
  } = useBackgroundPort()

  const solutionRef = useRef<HTMLDivElement>(null)
  const displayedSolution = fullSolution ?? solutionChunks

  useEffect(() => {
    if (isLoading && solutionRef.current) {
      solutionRef.current.scrollTop = solutionRef.current.scrollHeight
    }
  }, [solutionChunks, isLoading])

  return (
    <div className="panel">
      <header className="panel-header">
        <div className="panel-title">
          <h1>Interview Helper</h1>
          <span className="shortcut-hint">
            <kbd>Shift</kbd> + <kbd>L</kbd> to capture
          </span>
        </div>
        <div className="panel-header-actions">
          {displayedSolution && (
            <button className="btn btn-ghost" onClick={clearSolution}>
              New task
            </button>
          )}
          <button
            className="btn btn-ghost"
            onClick={() => chrome.runtime.openOptionsPage()}
            title="Settings"
          >
            Settings
          </button>
        </div>
      </header>

      <section className="panel-screenshots">
        <ScreenshotList
          screenshots={screenshots}
          onRemove={removeScreenshot}
          onClear={clearScreenshots}
        />
      </section>

      {screenshots.length > 0 && (
        <section className="panel-prompt">
          <PromptEditor
            onSend={(customPrompt) => solveTask(screenshots, customPrompt)}
            disabled={isLoading}
          />
        </section>
      )}

      {error && (
        <div className="error-banner">
          <div className="error-content">
            <strong>Error:</strong> {error}
          </div>
          {error.includes('API key') && (
            <button
              className="btn btn-ghost error-action"
              onClick={() => chrome.runtime.openOptionsPage()}
            >
              Open Settings
            </button>
          )}
        </div>
      )}

      {displayedSolution && (
        <section className="panel-solution" ref={solutionRef}>
          <SolutionView
            content={displayedSolution}
            model={solutionModel}
            isStreaming={isLoading}
            onFollowUp={askFollowUp}
          />
        </section>
      )}

      {!screenshots.length && !displayedSolution && !error && (
        <div className="onboarding">
          <div className="onboarding-step">
            <span className="step-number">1</span>
            <div>
              <strong>Capture the task</strong>
              <p>Press <kbd>Shift</kbd> + <kbd>L</kbd> to take a screenshot of the coding task</p>
            </div>
          </div>
          <div className="onboarding-step">
            <span className="step-number">2</span>
            <div>
              <strong>Get the solution</strong>
              <p>Click "Solve Task" and the AI will analyze the screenshot and provide a solution</p>
            </div>
          </div>
          <div className="onboarding-step">
            <span className="step-number">3</span>
            <div>
              <strong>Ask follow-ups</strong>
              <p>Need clarification? Ask follow-up questions about the solution</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
