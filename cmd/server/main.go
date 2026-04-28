package main

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
	"strings"

	"gerryswipe/internal/districts"
)

func main() {
	store, err := districts.Load("data/districts.json")
	if err != nil {
		log.Fatalf("failed to load districts: %v", err)
	}
	log.Println("districts loaded successfully")

	mux := http.NewServeMux()

	// GET /api/session — returns 10 random SessionDistrict objects
	mux.HandleFunc("/api/session", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet {
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
			return
		}
		setCORSHeaders(w)
		w.Header().Set("Content-Type", "application/json")

		session := store.RandomSession()
		if err := json.NewEncoder(w).Encode(map[string]any{"districts": session}); err != nil {
			log.Printf("error encoding session: %v", err)
		}
	})

	// GET /api/district/{id} — returns full District, 404 if not found
	mux.HandleFunc("/api/district/", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet {
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
			return
		}
		setCORSHeaders(w)

		id := strings.TrimPrefix(r.URL.Path, "/api/district/")
		id = strings.Trim(id, "/")
		if id == "" {
			http.Error(w, "missing district id", http.StatusBadRequest)
			return
		}

		d := store.GetByID(id)
		if d == nil {
			http.Error(w, "district not found", http.StatusNotFound)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		if err := json.NewEncoder(w).Encode(d); err != nil {
			log.Printf("error encoding district %s: %v", id, err)
		}
	})

	// GET /* — static file placeholder (frontend not built yet)
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("OK"))
	})

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	addr := ":" + port
	log.Printf("server listening on %s", addr)
	if err := http.ListenAndServe(addr, mux); err != nil {
		log.Fatalf("server error: %v", err)
	}
}

func setCORSHeaders(w http.ResponseWriter) {
	w.Header().Set("Access-Control-Allow-Origin", "http://localhost:5173")
	w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
}
