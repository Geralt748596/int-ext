import { useState, useEffect } from 'react'
import type { ExtensionSettings } from '../shared/types'
import { DEFAULT_SETTINGS, ENV_API_KEY } from '../shared/types'
import { getSettings, saveSettings } from '../shared/storage'
import './options.css'

const MODELS = [
  { value: 'gpt-4o', label: 'GPT-4o (best quality)' },
  { value: 'gpt-4o-mini', label: 'GPT-4o Mini (faster, cheaper)' },
  { value: 'gpt-4.1', label: 'GPT-4.1' },
  { value: 'gpt-4.1-mini', label: 'GPT-4.1 Mini' },
]

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'ru', label: 'Русский' },
]

export function Options() {
  const [settings, setSettings] = useState<ExtensionSettings>(DEFAULT_SETTINGS)
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [validationError, setValidationError] = useState('')

  const isUsingEnvKey = !!ENV_API_KEY && settings.apiKey === ENV_API_KEY

  useEffect(() => {
    getSettings().then(setSettings)
  }, [])

  const handleSave = async () => {
    const keyToValidate = settings.apiKey.trim()

    if (!keyToValidate) {
      setValidationError('API key is required')
      return
    }

    if (!keyToValidate.startsWith('sk-')) {
      setValidationError('API key should start with "sk-"')
      return
    }

    setValidationError('')
    setStatus('saving')

    try {
      await saveSettings(settings)
      setStatus('saved')
      setTimeout(() => setStatus('idle'), 2000)
    } catch {
      setStatus('error')
    }
  }

  const updateField = <K extends keyof ExtensionSettings>(
    field: K,
    value: ExtensionSettings[K],
  ) => {
    setSettings((prev) => ({ ...prev, [field]: value }))
    setStatus('idle')
    setValidationError('')
  }

  const resetToEnvKey = () => {
    if (ENV_API_KEY) {
      updateField('apiKey', ENV_API_KEY)
    }
  }

  return (
    <div className="options-page">
      <div className="options-container">
        <h1>Interview Helper Settings</h1>

        <div className="form-group">
          <label htmlFor="apiKey">OpenAI API Key</label>
          <input
            id="apiKey"
            type="password"
            value={settings.apiKey}
            onChange={(e) => updateField('apiKey', e.target.value)}
            placeholder="sk-..."
            autoComplete="off"
          />
          {validationError && (
            <span className="field-error">{validationError}</span>
          )}
          {isUsingEnvKey ? (
            <span className="field-hint field-hint-env">
              Using API key from <code>.env</code> file (VITE_OPENAI_API_KEY).
              You can override it by typing a different key above.
            </span>
          ) : (
            <span className="field-hint">
              {ENV_API_KEY ? (
                <>
                  Custom key in use.{' '}
                  <button type="button" className="link-btn" onClick={resetToEnvKey}>
                    Reset to .env key
                  </button>
                </>
              ) : (
                <>
                  Set <code>VITE_OPENAI_API_KEY</code> in <code>.env</code> and
                  rebuild, or enter manually. Get a key from{' '}
                  <a
                    href="https://platform.openai.com/api-keys"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    platform.openai.com
                  </a>
                </>
              )}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="model">Model</label>
          <select
            id="model"
            value={settings.model}
            onChange={(e) => updateField('model', e.target.value)}
          >
            {MODELS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="language">Response Language</label>
          <select
            id="language"
            value={settings.language}
            onChange={(e) => updateField('language', e.target.value)}
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="toggle-label" htmlFor="silentMode">
            <input
              id="silentMode"
              type="checkbox"
              checked={settings.silentMode}
              onChange={(e) => updateField('silentMode', e.target.checked)}
            />
            <span className="toggle-text">
              <strong>Silent Mode</strong>
              <span className="toggle-description">
                No visual feedback on screenshot capture. Opens solution in a
                background tab and auto-solves immediately.
              </span>
            </span>
          </label>
        </div>

        <div className="form-group">
          <label htmlFor="customPrompt">Custom System Prompt (optional)</label>
          <textarea
            id="customPrompt"
            value={settings.customSystemPrompt}
            onChange={(e) => updateField('customSystemPrompt', e.target.value)}
            placeholder="Override the default system prompt. Leave empty to use the built-in prompt."
            rows={5}
          />
        </div>

        <div className="form-actions">
          <button className="btn btn-primary" onClick={handleSave}>
            {status === 'saving' ? 'Saving...' : 'Save Settings'}
          </button>
          {status === 'saved' && (
            <span className="status-saved">Settings saved!</span>
          )}
          {status === 'error' && (
            <span className="status-error">Failed to save</span>
          )}
        </div>
      </div>
    </div>
  )
}
