import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Game from './pages/Game'
import './App.css'

function About() {
  return (
    <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
      <h1>About GerrySwipe</h1>
      <p>About page placeholder — wired in item 9.</p>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Game />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
