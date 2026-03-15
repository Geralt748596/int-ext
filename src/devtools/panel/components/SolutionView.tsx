import { useState } from 'react'
import { MarkdownRenderer } from './MarkdownRenderer'

interface SolutionViewProps {
  content: string
  model: string | null
  isStreaming: boolean
  onFollowUp?: (question: string) => void
}

export function SolutionView({ content, model, isStreaming, onFollowUp }: SolutionViewProps) {
  const [followUp, setFollowUp] = useState('')

  if (!content) return null

  const handleFollowUp = () => {
    if (followUp.trim() && onFollowUp) {
      onFollowUp(followUp.trim())
      setFollowUp('')
    }
  }

  return (
    <div className="solution-view">
      <div className="solution-header">
        <h3>Solution</h3>
        {model && <span className="model-badge">{model}</span>}
        {isStreaming && <span className="streaming-indicator">streaming...</span>}
      </div>
      <div className="solution-content">
        <MarkdownRenderer content={content} />
      </div>
      {!isStreaming && (
        <div className="solution-actions">
          <button
            className="btn btn-secondary"
            onClick={() => navigator.clipboard.writeText(content)}
          >
            Copy all
          </button>
        </div>
      )}
      {!isStreaming && onFollowUp && (
        <div className="follow-up">
          <input
            type="text"
            className="follow-up-input"
            value={followUp}
            onChange={(e) => setFollowUp(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleFollowUp()}
            placeholder="Ask a follow-up question..."
          />
          <button
            className="btn btn-primary"
            onClick={handleFollowUp}
            disabled={!followUp.trim()}
          >
            Ask
          </button>
        </div>
      )}
    </div>
  )
}
