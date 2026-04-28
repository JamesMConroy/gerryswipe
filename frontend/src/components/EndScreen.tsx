import { useState } from 'react'
import { buildShareString } from '../lib/share'
import type { Answer } from '../types'
import './EndScreen.css'

interface EndScreenProps {
  score: number
  answers: Answer[]
  onRestart: () => void
}

export default function EndScreen({ score, answers, onRestart }: EndScreenProps) {
  const [copied, setCopied] = useState(false)
  const shareString = buildShareString(answers)

  function handleShare() {
    navigator.clipboard.writeText(shareString).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="end-screen">
      <h1 className="end-score">{score}/10</h1>
      <p className="end-subtitle">
        {score >= 8 ? 'Sharp eye.' : score >= 5 ? 'Not bad.' : 'Gerrymandering is hard to spot.'}
      </p>
      <div className="end-share-string">{shareString}</div>
      <div className="end-buttons">
        <button className="btn-share" onClick={handleShare}>
          {copied ? 'Copied!' : 'Share'}
        </button>
        <button className="btn-restart" onClick={onRestart}>
          Play again
        </button>
      </div>
    </div>
  )
}
