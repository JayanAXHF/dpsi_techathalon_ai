export function summarizePrompt(text: string): string {
  return `Summarize the following text in 3-5 concise bullet points. Use "-" for each bullet, no preamble or closing remarks.\n\nText:\n${text}`;
}

export function simplifyPrompt(text: string): string {
  return `Rewrite the following text at a simplified reading level (roughly a 6th-grade level). Keep the same meaning and key facts, use short sentences and plain words, no preamble or closing remarks.\n\nText:\n${text}`;
}
