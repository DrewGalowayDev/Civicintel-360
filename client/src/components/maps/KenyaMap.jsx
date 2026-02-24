import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { KENYA_CENTER, KENYA_BOUNDS } from '../../lib/constants';

// Fix default marker icons in bundled environments
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const threatColors = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#eab308',
  low: '#22c55e',
};

const riskColors = (score) => {
  if (score >= 75) return '#ef4444';
  if (score >= 50) return '#f97316';
  if (score >= 25) return '#eab308';
  return '#22c55e';
};

/**
 * Reusable Leaflet map wrapper for Kenya
 * @param {Object} props
 * @param {Array} props.markers - [{lat, lng, title, popup, type, value}]
 * @param {Array} props.circles - [{lat, lng, radius, color, popup}]
 * @param {boolean} props.heatmap - render markers as circles sized by value
 * @param {string} props.className
 * @param {number} props.height - px height
 */
export default function KenyaMap({
  markers = [],
  circles = [],
  heatmap = false,
  className = '',
  height = 500,
  zoom = 6,
  center = KENYA_CENTER,
}) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const layerGroup = useRef(null);

  // Initialize map
  useEffect(() => {
    if (mapInstance.current) return;

    mapInstance.current = L.map(mapRef.current, {
      center: [center.lat, center.lng],
      zoom,
      zoomControl: true,
      attributionControl: false,
      maxBounds: [
        [KENYA_BOUNDS.south - 1, KENYA_BOUNDS.west - 1],
        [KENYA_BOUNDS.north + 1, KENYA_BOUNDS.east + 1],
      ],
    });

    // Dark tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 18,
      subdomains: 'abcd',
    }).addTo(mapInstance.current);

    layerGroup.current = L.layerGroup().addTo(mapInstance.current);

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  // Update markers
  useEffect(() => {
    if (!layerGroup.current) return;
    layerGroup.current.clearLayers();

    // Markers
    markers.forEach(m => {
      if (!m.lat || !m.lng) return;

      if (heatmap) {
        const color = riskColors(m.value || 0);
        const radius = Math.max(8, Math.min(25, (m.value || 0) / 4));
        L.circleMarker([m.lat, m.lng], {
          radius,
          fillColor: color,
          fillOpacity: 0.6,
          color: color,
          weight: 1,
        }).bindPopup(`<b>${m.title || ''}</b><br/>${m.popup || `Score: ${m.value}`}`)
          .addTo(layerGroup.current);
      } else {
        const color = threatColors[m.type] || '#006600';
        const icon = L.divIcon({
          className: 'custom-marker',
          html: `<div style="background:${color};width:12px;height:12px;border-radius:50%;border:2px solid white;box-shadow:0 0 6px ${color}"></div>`,
          iconSize: [12, 12],
          iconAnchor: [6, 6],
        });
        L.marker([m.lat, m.lng], { icon })
          .bindPopup(`<b>${m.title || ''}</b><br/>${m.popup || ''}`)
          .addTo(layerGroup.current);
      }
    });

    // Circles (conflict zones etc)
    circles.forEach(c => {
      if (!c.lat || !c.lng) return;
      L.circle([c.lat, c.lng], {
        radius: c.radius || 10000,
        fillColor: c.color || '#ef4444',
        fillOpacity: 0.15,
        color: c.color || '#ef4444',
        weight: 1,
      }).bindPopup(c.popup || '')
        .addTo(layerGroup.current);
    });
  }, [markers, circles, heatmap]);

  return (
    <div ref={mapRef} style={{ height }} className={`rounded-xl overflow-hidden ${className}`} />
  );
}
