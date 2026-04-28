import { useState } from 'react'
import MapView from './MapView'
import type { SessionDistrict } from '../types'
import './DistrictCard.css'

interface DistrictCardProps {
  district: SessionDistrict
  onAnswer: (playerGuess: boolean) => void
}

export default function DistrictCard({ district, onAnswer }: DistrictCardProps) {
  const [flashing, setFlashing] = useState(false)
  const [flashCorrect, setFlashCorrect] = useState(false)

  function handleAnswer(playerGuess: boolean) {
    const correct = playerGuess === district.is_gerrymandered
    setFlashCorrect(correct)
    setFlashing(true)
    setTimeout(() => {
      setFlashing(false)
      onAnswer(playerGuess)
    }, 800)
  }

  return (
    <div className="district-card">
      <div className="map-container">
        <MapView geojson={district.geojson} />
        {flashing && (
          <div className={`flash-overlay ${flashCorrect ? 'flash-correct' : 'flash-incorrect'}`} />
        )}
      </div>
      <div className="card-label">
        {district.state}, District {district.number}
      </div>
      <div className="card-buttons">
        <button disabled={flashing} onClick={() => handleAnswer(true)}>
          Gerrymandered
        </button>
        <button disabled={flashing} onClick={() => handleAnswer(false)}>
          Not Gerrymandered
        </button>
      </div>
    </div>
  )
}
