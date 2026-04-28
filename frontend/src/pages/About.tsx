import { Link } from 'react-router-dom'
import './About.css'

export default function About() {
  return (
    <div className="about-page">
      <Link to="/" className="about-back">← Back to game</Link>
      <h1>How GerrySwipe Works</h1>

      <section>
        <h2>What is partisan bias?</h2>
        <p>
          PlanScore measures <strong>partisan bias</strong> — the degree to which a district map
          systematically advantages one party over another. A map has bias if one party would win
          substantially more seats than its statewide vote share would predict.
        </p>
        <p>
          Bias is measured as the difference in seat share a party would receive compared to what
          it would get under a fair map, expressed in percentage points.
        </p>
      </section>

      <section>
        <h2>The threshold</h2>
        <p>
          GerrySwipe uses a bias score above <strong>10</strong> to flag a district as gerrymandered.
          This threshold reflects a meaningful, systematic advantage — not just the natural clustering
          of voters or minor statistical noise.
        </p>
      </section>

      <section>
        <h2>Sources</h2>
        <ul>
          <li>
            <a href="https://planscore.org" target="_blank" rel="noopener noreferrer">
              PlanScore
            </a>{' '}
            — nonpartisan analysis of district maps using election data and mathematical models
          </li>
          <li>
            <a href="https://gerrymander.princeton.edu" target="_blank" rel="noopener noreferrer">
              Princeton Gerrymandering Project
            </a>{' '}
            — grades district maps using multiple metrics including efficiency gap and partisan bias
          </li>
        </ul>
      </section>
    </div>
  )
}
