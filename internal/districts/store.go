package districts

import (
	"encoding/json"
	"math/rand"
	"os"
)

type Store struct {
	districts []District
	byID      map[string]*District
}

// Load reads districts.json and builds the in-memory index.
func Load(path string) (*Store, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	defer f.Close()

	var list []District
	if err := json.NewDecoder(f).Decode(&list); err != nil {
		return nil, err
	}

	s := &Store{
		districts: list,
		byID:      make(map[string]*District, len(list)),
	}
	for i := range s.districts {
		s.byID[s.districts[i].ID] = &s.districts[i]
	}
	return s, nil
}

// RandomSession returns 10 randomly selected districts with stripped fields only.
func (s *Store) RandomSession() []SessionDistrict {
	indices := make([]int, len(s.districts))
	for i := range indices {
		indices[i] = i
	}
	rand.Shuffle(len(indices), func(i, j int) {
		indices[i], indices[j] = indices[j], indices[i]
	})

	result := make([]SessionDistrict, 10)
	for i := 0; i < 10; i++ {
		d := s.districts[indices[i]]
		result[i] = SessionDistrict{
			ID:              d.ID,
			State:           d.State,
			Number:          d.Number,
			GeoJSON:         d.GeoJSON,
			IsGerrymandered: d.IsGerrymandered,
		}
	}
	return result
}

// GetByID returns the full district record, or nil if not found.
func (s *Store) GetByID(id string) *District {
	return s.byID[id]
}
