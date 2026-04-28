import type { JudgedDistrict } from '../types'
import './Sidebar.css'

interface SidebarProps {
  side: 'wrong' | 'correct'
  districts: JudgedDistrict[]
  onSelect: (id: string) => void
}

export default function Sidebar({ side, districts, onSelect }: SidebarProps) {
  return (
    <div className={`sidebar-list sidebar-${side}`}>
      <div className="sidebar-header">
        {side === 'wrong' ? '❌ Wrong' : '✓ Correct'}
      </div>
      {districts.map(d => (
        <button
          key={d.id}
          className={`sidebar-item sidebar-item-${side}`}
          onClick={() => onSelect(d.id)}
        >
          {d.state}<br />
          <span className="sidebar-district-num">District {d.number}</span>
        </button>
      ))}
    </div>
  )
}
