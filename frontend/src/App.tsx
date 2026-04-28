import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
import DistrictCard from './components/DistrictCard'
import type { SessionDistrict } from './types'
import './App.css'

function TestDistrictCard() {
  const [district, setDistrict] = useState<SessionDistrict | null>(null)
  const [answered, setAnswered] = useState(false)

  useEffect(() => {
    fetch('/api/session')
      .then(r => r.json())
      .then(data => setDistrict(data.districts[0]))
  }, [])

  if (!district) return <div>Loading...</div>
  if (answered) return <div style={{ padding: '2rem' }}>Answered! is_gerrymandered was: {String(district.is_gerrymandered)}</div>

  return (
    <div style={{ height: '600px', width: '500px', border: '1px solid #ccc' }}>
      <DistrictCard
        district={district}
        onAnswer={(guess) => {
          console.log('answer:', guess, 'correct:', guess === district.is_gerrymandered)
          setAnswered(true)
        }}
      />
    </div>
  )
}

function Game() {
  return <div>Game placeholder</div>
}

function About() {
  return <div>About placeholder</div>
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <div className="sidebar sidebar-left">Left sidebar</div>
        <div className="center-column">
          <Routes>
            <Route path="/" element={<Game />} />
            <Route path="/about" element={<About />} />
          </Routes>
          <TestDistrictCard />
        </div>
        <div className="sidebar sidebar-right">Right sidebar</div>
      </div>
    </BrowserRouter>
  )
}

export default App
