import type { ExtensionSettings, Screenshot } from './types'
import { DEFAULT_SETTINGS } from './types'

export async function getSettings(): Promise<ExtensionSettings> {
  const result = await chrome.storage.local.get('settings')
  return { ...DEFAULT_SETTINGS, ...result.settings }
}

export async function saveSettings(
  settings: Partial<ExtensionSettings>,
): Promise<void> {
  const current = await getSettings()
  await chrome.storage.local.set({ settings: { ...current, ...settings } })
}

export async function getScreenshots(): Promise<Screenshot[]> {
  const result = await chrome.storage.local.get('screenshots')
  return result.screenshots ?? []
}

export async function addScreenshot(screenshot: Screenshot): Promise<void> {
  const screenshots = await getScreenshots()
  screenshots.push(screenshot)
  await chrome.storage.local.set({ screenshots })
}

export async function removeScreenshot(id: string): Promise<void> {
  const screenshots = await getScreenshots()
  await chrome.storage.local.set({
    screenshots: screenshots.filter((s) => s.id !== id),
  })
}

export async function clearScreenshots(): Promise<void> {
  await chrome.storage.local.set({ screenshots: [] })
}
