import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
import MapView from './components/MapView'
import type { SessionDistrict } from './types'
import './App.css'

function TestMapView() {
  const [district, setDistrict] = useState<SessionDistrict | null>(null)

  useEffect(() => {
    fetch('/api/session')
      .then(r => r.json())
      .then(data => setDistrict(data.districts[0]))
  }, [])

  if (!district) return <div>Loading...</div>
  return (
    <div style={{ width: '400px', height: '400px', border: '1px solid #ccc' }}>
      <MapView geojson={district.geojson} />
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
          <TestMapView />
        </div>
        <div className="sidebar sidebar-right">Right sidebar</div>
      </div>
    </BrowserRouter>
  )
}

export default App
