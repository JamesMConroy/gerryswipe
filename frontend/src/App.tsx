import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Game from './pages/Game'
import './App.css'

function About() {
  return <div style={{ padding: '2rem' }}>About placeholder</div>
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <div className="sidebar sidebar-left" id="sidebar-left">
          {/* Sidebar will be populated in item 7 */}
        </div>
        <div className="center-column">
          <Routes>
            <Route path="/" element={<Game />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </div>
        <div className="sidebar sidebar-right" id="sidebar-right">
          {/* Sidebar will be populated in item 7 */}
        </div>
      </div>
    </BrowserRouter>
  )
}

export default App
