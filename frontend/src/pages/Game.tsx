import { useState, useEffect } from 'react'
import { fetchSession } from '../lib/api'
import DistrictCard from '../components/DistrictCard'
import type { SessionDistrict, Answer, JudgedDistrict } from '../types'
import './Game.css'

export default function Game() {
  const [districts, setDistricts] = useState<SessionDistrict[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [judged, setJudged] = useState<JudgedDistrict[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchSession()
      .then(d => { setDistricts(d); setLoading(false) })
      .catch(e => { setError(e.message); setLoading(false) })
  }, [])

  function handleAnswer(playerGuess: boolean) {
    const district = districts[currentIndex]
    const correct = playerGuess === district.is_gerrymandered
    const answer: Answer = { districtId: district.id, playerGuess, correct }
    const judgedDistrict: JudgedDistrict = { ...district, correct }

    setAnswers(prev => [...prev, answer])
    setJudged(prev => [...prev, judgedDistrict])
    setCurrentIndex(prev => prev + 1)
  }

  if (loading) return <div className="game-loading">Loading districts...</div>
  if (error) return <div className="game-error">Error: {error}</div>

  if (currentIndex >= 10) {
    const score = answers.filter(a => a.correct).length
    return (
      <div className="game-over">
        <h2>Game Over</h2>
        <p>{score}/10 correct</p>
        <button onClick={() => {
          setDistricts([])
          setCurrentIndex(0)
          setAnswers([])
          setJudged([])
          setLoading(true)
          fetchSession()
            .then(d => { setDistricts(d); setLoading(false) })
            .catch(e => { setError(e.message); setLoading(false) })
        }}>Play Again</button>
      </div>
    )
  }

  return (
    <div className="game-active">
      <div className="game-card-container">
        <DistrictCard
          key={districts[currentIndex].id}
          district={districts[currentIndex]}
          onAnswer={handleAnswer}
        />
      </div>
      {/* Sidebar placeholders — will be replaced in item 7 */}
      <div className="sidebar-wrong-placeholder">
        Wrong: {judged.filter(d => !d.correct).length}
      </div>
      <div className="sidebar-correct-placeholder">
        Correct: {judged.filter(d => d.correct).length}
      </div>
    </div>
  )
}
