import type { Screenshot } from '../../../shared/types'

interface ScreenshotListProps {
  screenshots: Screenshot[]
  onRemove: (id: string) => void
  onClear: () => void
}

export function ScreenshotList({ screenshots, onRemove, onClear }: ScreenshotListProps) {
  if (screenshots.length === 0) {
    return (
      <div className="empty-state">
        <p>No screenshots yet</p>
        <p className="hint">
          Press <kbd>Shift</kbd> + <kbd>L</kbd> on any page to capture
        </p>
      </div>
    )
  }

  return (
    <div className="screenshot-list">
      <div className="screenshot-header">
        <span className="screenshot-count">{screenshots.length} screenshot(s)</span>
        <button className="btn btn-ghost" onClick={onClear}>
          Clear all
        </button>
      </div>
      <div className="screenshot-grid">
        {screenshots.map((s) => (
          <div key={s.id} className="screenshot-card">
            <img src={s.dataUrl} alt={`Screenshot ${s.id}`} />
            <div className="screenshot-card-actions">
              <span className="screenshot-time">
                {new Date(s.timestamp).toLocaleTimeString()}
              </span>
              <button
                className="btn-icon"
                onClick={() => onRemove(s.id)}
                title="Remove"
              >
                &times;
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
