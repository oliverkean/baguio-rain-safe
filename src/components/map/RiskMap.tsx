import { useState } from 'react'
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { BAGUIO_COORDINATES, safePlaces } from '../../data/baguio'
import type { Barangay, IssueReport } from '../../domain/types'

type RiskMapProps = {
  barangays: Barangay[]
  reports: IssueReport[]
}

export function RiskMap({ barangays, reports }: RiskMapProps) {
  const [visibleLayers, setVisibleLayers] = useState({
    reports: true,
    safePlaces: true,
    roadRisk: true,
  })

  function toggleLayer(layer: keyof typeof visibleLayers) {
    setVisibleLayers((current) => ({
      ...current,
      [layer]: !current[layer],
    }))
  }

  return (
    <section className="panel map-panel" id="map">
      <div className="section-heading">
        <div>
          <h2>Map View</h2>
          <p>Reports, road-risk pins, and important locations around central Baguio.</p>
        </div>
        <div className="legend" aria-label="Map layers">
          <button
            className={visibleLayers.reports ? 'layer-button active' : 'layer-button'}
            type="button"
            aria-pressed={visibleLayers.reports}
            onClick={() => toggleLayer('reports')}
          >
            <i className="dot report-dot" />
            Reports
          </button>
          <button
            className={visibleLayers.safePlaces ? 'layer-button active' : 'layer-button'}
            type="button"
            aria-pressed={visibleLayers.safePlaces}
            onClick={() => toggleLayer('safePlaces')}
          >
            <i className="dot safe-dot" />
            Safe places
          </button>
          <button
            className={visibleLayers.roadRisk ? 'layer-button active' : 'layer-button'}
            type="button"
            aria-pressed={visibleLayers.roadRisk}
            onClick={() => toggleLayer('roadRisk')}
          >
            <i className="dot risk-dot" />
            Road risk
          </button>
        </div>
      </div>

      <div className="map-frame">
        <MapContainer center={BAGUIO_COORDINATES} zoom={13} scrollWheelZoom={false} className="rain-map">
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {visibleLayers.reports
            ? reports.map((report) => (
                <CircleMarker
                  center={report.coordinates}
                  key={report.id}
                  pathOptions={{ color: '#b42318', fillColor: '#e5484d', fillOpacity: 0.78 }}
                  radius={8}
                >
                  <Popup>
                    <strong>{report.type}</strong>
                    <br />
                    {report.area}
                    <br />
                    {report.status}
                  </Popup>
                </CircleMarker>
              ))
            : null}
          {visibleLayers.roadRisk
            ? barangays.map((item) => (
                <CircleMarker
                  center={item.coordinates}
                  key={item.name}
                  pathOptions={{ color: '#d18b1f', fillColor: '#f2b84b', fillOpacity: 0.65 }}
                  radius={item.risk === 'High' ? 10 : 7}
                >
                  <Popup>
                    <strong>{item.name}</strong>
                    <br />
                    {item.risk} risk notes
                  </Popup>
                </CircleMarker>
              ))
            : null}
          {visibleLayers.safePlaces
            ? safePlaces.map((place) => (
                <CircleMarker
                  center={place.coordinates}
                  key={place.name}
                  pathOptions={{ color: '#18734d', fillColor: '#2ea66c', fillOpacity: 0.82 }}
                  radius={7}
                >
                  <Popup>{place.name}</Popup>
                </CircleMarker>
              ))
            : null}
        </MapContainer>
      </div>
    </section>
  )
}
