import { useState, useEffect } from 'react'
import { fetchDistrict } from '../lib/api'
import type { District } from '../types'
import './StatsPanel.css'

interface StatsPanelProps {
  districtId: string | null
  onClose: () => void
}

export default function StatsPanel({ districtId, onClose }: StatsPanelProps) {
  const [district, setDistrict] = useState<District | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!districtId) return
    setLoading(true)
    setDistrict(null)
    fetchDistrict(districtId)
      .then(d => { setDistrict(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [districtId])

  const isVisible = districtId !== null

  return (
    <div className={`stats-panel ${isVisible ? 'stats-panel-visible' : ''}`}>
      <div className="stats-panel-header">
        <span>{district ? `${district.id} — ${district.state}, District ${district.number}` : '...'}</span>
        <button className="stats-panel-close" onClick={onClose}>✕</button>
      </div>
      <div className="stats-panel-body">
        {loading && <div className="stats-loading">Loading...</div>}
        {district && <DistrictStats district={district} />}
      </div>
    </div>
  )
}

function DistrictStats({ district }: { district: District }) {
  const isGerry = district.is_gerrymandered
  return (
    <div className="stats-content">
      <div className={`stats-verdict ${isGerry ? 'verdict-gerrymandered' : 'verdict-not'}`}>
        {isGerry ? 'Gerrymandered' : 'Not Gerrymandered'}
      </div>
      <div className="stats-row">
        <span className="stats-label">Bias score</span>
        <span>{district.bias_score.toFixed(1)}</span>
      </div>
      <div className="stats-row">
        <span className="stats-label">Population</span>
        <span>{district.demographics.population.toLocaleString()}</span>
      </div>
      <div className="stats-row">
        <span className="stats-label">Map drawn</span>
        <span>{district.year_drawn}</span>
      </div>

      <div className="stats-section-title">Racial Composition</div>
      {Object.entries(district.demographics.racial_composition).map(([group, pct]) => (
        <div key={group} className="stats-row">
          <span className="stats-label">{group.charAt(0).toUpperCase() + group.slice(1)}</span>
          <span>{(pct * 100).toFixed(1)}%</span>
        </div>
      ))}

      <div className="stats-section-title">Party Registration</div>
      {Object.entries(district.demographics.party_registration).map(([party, pct]) => (
        <div key={party} className="stats-row">
          <span className="stats-label">{party}</span>
          <span>{(pct * 100).toFixed(1)}%</span>
        </div>
      ))}

      <div className="stats-section-title">Incumbent</div>
      <div className="stats-row">
        <span>{district.voting_record.current_incumbent} ({district.voting_record.incumbent_party})</span>
      </div>

      <div className="stats-section-title">Presidential Results</div>
      <table className="stats-table">
        <thead>
          <tr><th>Year</th><th>D%</th><th>R%</th></tr>
        </thead>
        <tbody>
          {district.voting_record.presidential_results.map(r => (
            <tr key={r.year}>
              <td>{r.year}</td>
              <td>{(r.democratic * 100).toFixed(1)}%</td>
              <td>{(r.republican * 100).toFixed(1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>

      {district.wikipedia_url && (
        <div className="stats-row" style={{ marginTop: '1rem' }}>
          <a href={district.wikipedia_url} target="_blank" rel="noopener noreferrer">
            Wikipedia →
          </a>
        </div>
      )}
    </div>
  )
}
