import type { Feature } from 'geojson'

export interface ElectionResult {
  year: number
  democratic: number
  republican: number
}

export interface VotingRecord {
  presidential_results: ElectionResult[]
  current_incumbent: string
  incumbent_party: string
}

export interface Demographics {
  racial_composition: Record<string, number>
  party_registration: Record<string, number>
  population: number
}

export interface SessionDistrict {
  id: string
  state: string
  number: number
  geojson: Feature
  is_gerrymandered: boolean
}

export interface District extends SessionDistrict {
  bias_score: number
  demographics: Demographics
  voting_record: VotingRecord
  year_drawn: number
  wikipedia_url: string
}

export interface Answer {
  districtId: string
  playerGuess: boolean
  correct: boolean
}

export interface SessionState {
  districts: SessionDistrict[]
  currentIndex: number
  answers: Answer[]
  activePanelId: string | null
}

export interface JudgedDistrict extends SessionDistrict {
  correct: boolean
}
