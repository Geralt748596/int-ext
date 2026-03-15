export function buildSystemPrompt(
  language: string,
  customPrompt?: string,
): string {
  if (customPrompt?.trim()) {
    return customPrompt
  }

  const langInstruction =
    language === 'ru' ? 'Отвечай на русском языке.' : 'Answer in English.'

  return [
    'You are a senior software developer helping to solve a coding task from a screenshot.',
    'Analyze the task shown in the screenshot(s) carefully.',
    'Provide a clear, correct, and well-structured solution.',
    'Include the complete code solution with explanations.',
    'If the task involves algorithms, explain the time and space complexity.',
    langInstruction,
  ].join('\n')
}
