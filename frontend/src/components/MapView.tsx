import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useRef, useEffect } from 'react'
import type { Feature, Geometry } from 'geojson'

interface MapViewProps {
  geojson: Feature
}

function computeBbox(feature: Feature): [number, number, number, number] {
  const coords: number[][] = []

  function extractCoords(geom: Geometry) {
    if (geom.type === 'Polygon') {
      geom.coordinates.forEach(ring => coords.push(...ring))
    } else if (geom.type === 'MultiPolygon') {
      geom.coordinates.forEach(poly => poly.forEach(ring => coords.push(...ring)))
    }
  }

  if (feature.geometry) extractCoords(feature.geometry)

  const lngs = coords.map(c => c[0])
  const lats = coords.map(c => c[1])
  return [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)]
}

export default function MapView({ geojson }: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)

  // Effect 1: initialize map on mount
  useEffect(() => {
    if (!mapContainer.current) return

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      interactive: false,
    })

    mapRef.current = map

    map.on('load', () => {
      map.addSource('district', {
        type: 'geojson',
        data: geojson,
      })

      map.addLayer({
        id: 'district-fill',
        type: 'fill',
        source: 'district',
        paint: {
          'fill-color': 'rgba(66, 135, 245, 0.3)',
          'fill-opacity': 1,
        },
      })

      map.addLayer({
        id: 'district-outline',
        type: 'line',
        source: 'district',
        paint: {
          'line-color': '#2563eb',
          'line-width': 2,
        },
      })

      const [minLng, minLat, maxLng, maxLat] = computeBbox(geojson)
      map.fitBounds([[minLng, minLat], [maxLng, maxLat]], { padding: 20 })
    })

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Effect 2: update source when geojson changes
  useEffect(() => {
    const map = mapRef.current
    if (!map || !map.isStyleLoaded()) return

    const source = map.getSource('district') as maplibregl.GeoJSONSource | undefined
    if (source) {
      source.setData(geojson)
      const [minLng, minLat, maxLng, maxLat] = computeBbox(geojson)
      map.fitBounds([[minLng, minLat], [maxLng, maxLat]], { padding: 20 })
    }
  }, [geojson])

  return <div ref={mapContainer} style={{ width: '100%', height: '100%' }} />
}
