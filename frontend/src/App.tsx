import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useRef, useEffect } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import './App.css'

function TestMap() {
  const mapContainer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!mapContainer.current) return
    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: [-98.5795, 39.8283], // center of US
      zoom: 3
    })
    return () => map.remove()
  }, [])

  return <div ref={mapContainer} style={{ width: '100%', height: '300px' }} />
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
          <TestMap />
        </div>
        <div className="sidebar sidebar-right">Right sidebar</div>
      </div>
    </BrowserRouter>
  )
}

export default App
