import { useState, useEffect } from 'react'
import type { ExtensionSettings } from '../shared/types'
import { DEFAULT_SETTINGS } from '../shared/types'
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

  useEffect(() => {
    getSettings().then(setSettings)
  }, [])

  const handleSave = async () => {
    if (!settings.apiKey.trim()) {
      setValidationError('API key is required')
      return
    }

    if (!settings.apiKey.startsWith('sk-')) {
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
          <span className="field-hint">
            Get your API key from{' '}
            <a
              href="https://platform.openai.com/api-keys"
              target="_blank"
              rel="noopener noreferrer"
            >
              platform.openai.com
            </a>
          </span>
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
