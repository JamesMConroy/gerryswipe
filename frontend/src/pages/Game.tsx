import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { fetchSession } from '../lib/api'
import DistrictCard from '../components/DistrictCard'
import EndScreen from '../components/EndScreen'
import Sidebar from '../components/Sidebar'
import StatsPanel from '../components/StatsPanel'
import type { SessionDistrict, Answer, JudgedDistrict } from '../types'
import './Game.css'

export default function Game() {
  const [districts, setDistricts] = useState<SessionDistrict[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [judged, setJudged] = useState<JudgedDistrict[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activePanelId, setActivePanelId] = useState<string | null>(null)

  useEffect(() => {
    fetchSession()
      .then(d => { setDistricts(d); setLoading(false) })
      .catch(e => { setError(e.message); setLoading(false) })
  }, [])

  function startNewSession() {
    setDistricts([])
    setCurrentIndex(0)
    setAnswers([])
    setJudged([])
    setActivePanelId(null)
    setLoading(true)
    fetchSession()
      .then(d => { setDistricts(d); setLoading(false) })
      .catch(e => { setError(e.message); setLoading(false) })
  }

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
      <div className="game-layout">
        <div className="game-sidebar-left" />
        <div className="game-center">
          <EndScreen
            score={score}
            answers={answers}
            onRestart={startNewSession}
          />
        </div>
        <div className="game-sidebar-right" />
        <div className="game-nav">
          <Link to="/about">About</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="game-layout">
      <div className="game-sidebar-left">
        <Sidebar
          side="wrong"
          districts={judged.filter(d => !d.correct)}
          onSelect={(id) => setActivePanelId(id)}
        />
      </div>
      <div className="game-center">
        <div className="game-card-container">
          <DistrictCard
            key={districts[currentIndex].id}
            district={districts[currentIndex]}
            onAnswer={handleAnswer}
          />
        </div>
      </div>
      <div className="game-sidebar-right">
        <Sidebar
          side="correct"
          districts={judged.filter(d => d.correct)}
          onSelect={(id) => setActivePanelId(id)}
        />
      </div>
      <div className="game-nav">
        <Link to="/about">About</Link>
      </div>
      <StatsPanel districtId={activePanelId} onClose={() => setActivePanelId(null)} />
    </div>
  )
}
