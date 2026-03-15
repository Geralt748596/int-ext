import { useState } from 'react'

interface PromptEditorProps {
  onSend: (prompt?: string) => void
  disabled: boolean
}

export function PromptEditor({ onSend, disabled }: PromptEditorProps) {
  const [customPrompt, setCustomPrompt] = useState('')
  const [showEditor, setShowEditor] = useState(false)

  return (
    <div className="prompt-editor">
      <div className="prompt-actions">
        <button
          className="btn btn-primary"
          onClick={() => onSend(customPrompt || undefined)}
          disabled={disabled}
        >
          {disabled ? 'Solving...' : 'Solve Task'}
        </button>
        <button
          className="btn btn-ghost"
          onClick={() => setShowEditor(!showEditor)}
        >
          {showEditor ? 'Hide prompt' : 'Custom prompt'}
        </button>
      </div>
      {showEditor && (
        <textarea
          className="prompt-textarea"
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
          placeholder="Custom instructions for the AI (optional)..."
          rows={3}
        />
      )}
    </div>
  )
}
