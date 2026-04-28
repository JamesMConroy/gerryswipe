import type { Answer } from '../types'

export function buildShareString(answers: Answer[]): string {
  const score = answers.filter(a => a.correct).length
  const emojis = answers.map(a => a.correct ? '🟩' : '🟥').join('')
  return `GerrySwipe ${score}/10\n${emojis}`
}
