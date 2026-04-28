package districts

import "encoding/json"

type District struct {
	ID              string          `json:"id"`
	State           string          `json:"state"`
	Number          int             `json:"number"`
	GeoJSON         json.RawMessage `json:"geojson"`
	IsGerrymandered bool            `json:"is_gerrymandered"`
	BiasScore       float64         `json:"bias_score"`
	Demographics    Demographics    `json:"demographics"`
	VotingRecord    VotingRecord    `json:"voting_record"`
	YearDrawn       int             `json:"year_drawn"`
	WikipediaURL    string          `json:"wikipedia_url"`
}

type Demographics struct {
	RacialComposition map[string]float64 `json:"racial_composition"`
	PartyRegistration map[string]float64 `json:"party_registration"`
	Population        int                `json:"population"`
}

type VotingRecord struct {
	PresidentialResults []ElectionResult `json:"presidential_results"`
	CurrentIncumbent    string           `json:"current_incumbent"`
	IncumbentParty      string           `json:"incumbent_party"`
}

type ElectionResult struct {
	Year       int     `json:"year"`
	Democratic float64 `json:"democratic"`
	Republican float64 `json:"republican"`
}

// SessionDistrict is the stripped-down version returned by /api/session.
// Only fields needed for the game card — no demographics or voting record.
type SessionDistrict struct {
	ID              string          `json:"id"`
	State           string          `json:"state"`
	Number          int             `json:"number"`
	GeoJSON         json.RawMessage `json:"geojson"`
	IsGerrymandered bool            `json:"is_gerrymandered"`
}
