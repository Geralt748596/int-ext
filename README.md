# Interview Helper — Chrome DevTools Extension

A Chrome DevTools extension that helps developers during online coding interviews. Capture screenshots of coding tasks with a hotkey, send them to OpenAI for analysis, and get solutions directly in the DevTools panel.

## Features

- **Hotkey capture**: Press `Shift + L` on any page to take a screenshot
- **Multiple screenshots**: Capture several parts of a task before solving
- **AI-powered solutions**: Sends screenshots to OpenAI Vision API (GPT-4o) for analysis
- **Streaming responses**: See the solution appear in real-time as it's generated
- **Markdown + syntax highlighting**: Solutions are rendered with proper code formatting
- **Follow-up questions**: Ask clarifying questions about the solution
- **Configurable**: Choose model, language, and custom system prompts

## Setup

### Prerequisites

- Node.js 22+
- An OpenAI API key with GPT-4o access

### Install & Build

```bash
npm install
npm run build
```

### Load in Chrome

1. Open `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right)
3. Click **Load unpacked**
4. Select the `dist/` folder from this project
5. Open the extension's **Options** page and enter your OpenAI API key

### Usage

1. Open DevTools (F12) on any page — find the **Interview Helper** tab
2. Press `Shift + L` to capture a screenshot of the task
3. Click **Solve Task** in the DevTools panel
4. View the streaming solution with syntax-highlighted code
5. Ask follow-up questions if needed

### Development

```bash
npm run watch
```

Rebuild on file changes. After each rebuild, go to `chrome://extensions/` and click the reload button on the extension card.

## Project Structure

```
src/
  background/index.ts       — Service worker: message handling, OpenAI API calls
  content/index.ts          — Content script: Shift+L hotkey, visual feedback
  devtools/
    devtools.ts             — Creates the DevTools panel
    panel/
      Panel.tsx             — Main panel component
      components/           — ScreenshotList, SolutionView, PromptEditor, MarkdownRenderer
      hooks/                — useBackgroundPort hook for background communication
  options/
    Options.tsx             — Settings page (API key, model, language)
  shared/
    types.ts                — Shared TypeScript types
    storage.ts              — chrome.storage.local wrapper
    prompt.ts               — System prompt builder
```
