import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { MeetingPoint } from '../lib/api/products'

const UNPAD_CENTER: [number, number] = [-6.9261, 107.7747]

interface Props {
  points: MeetingPoint[]
  selectedId?: string
  onSelect?: (pointId: string) => void
  height?: number
  interactive?: boolean
  chipText?: string
  accent?: 'red' | 'teal'
  className?: string
}

function createPinIcon(active: boolean, accent: 'red' | 'teal') {
  const size = active ? 26 : 18
  return L.divIcon({
    className: 'cod-leaflet-marker',
    html: `<span class="cod-map-pin ${accent}${active ? ' active' : ''}"></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

export default function CodMap({
  points,
  selectedId,
  onSelect,
  height = 160,
  interactive = true,
  chipText,
  accent = 'red',
  className,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerRef = useRef<L.LayerGroup | null>(null)
  const onSelectRef = useRef(onSelect)

  useEffect(() => {
    onSelectRef.current = onSelect
  }, [onSelect])

  useEffect(() => {
    const el = containerRef.current
    if (!el || mapRef.current) return

    const map = L.map(el, {
      center: UNPAD_CENTER,
      zoom: 16,
      zoomControl: interactive,
      dragging: interactive,
      touchZoom: interactive,
      doubleClickZoom: interactive,
      scrollWheelZoom: false,
      boxZoom: false,
      keyboard: interactive,
      attributionControl: true,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map)

    const layer = L.layerGroup().addTo(map)
    mapRef.current = map
    layerRef.current = layer

    const rafId = requestAnimationFrame(() => map.invalidateSize())
    const timerId = window.setTimeout(() => map.invalidateSize(), 180)

    return () => {
      cancelAnimationFrame(rafId)
      window.clearTimeout(timerId)
      map.remove()
      mapRef.current = null
      layerRef.current = null
    }
  }, [interactive])

  useEffect(() => {
    const map = mapRef.current
    const layer = layerRef.current
    if (!map || !layer) return

    layer.clearLayers()

    const validPoints = points.filter(
      (p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude),
    )

    for (const p of validPoints) {
      const active = p.location_id === selectedId
      const marker = L.marker([p.latitude, p.longitude], {
        icon: createPinIcon(active, accent),
        zIndexOffset: active ? 500 : 100,
      })
      marker.bindTooltip(p.nama_titik_temu, { direction: 'top', offset: [0, -12] })
      marker.on('click', () => onSelectRef.current?.(p.location_id))
      marker.addTo(layer)
    }

    const focus = validPoints.find((p) => p.location_id === selectedId) ?? validPoints[0]
    if (focus) {
      map.setView([focus.latitude, focus.longitude], 16, { animate: true })
    }
  }, [points, selectedId, accent])

  return (
    <div
      className={`cod-map-wrap${className ? ` ${className}` : ''}`}
      style={{ height }}
      aria-label="Peta interaktif titik temu COD sekitar kampus Unpad"
    >
      <div ref={containerRef} className="cod-map-canvas" />
      {chipText && (
        <div className={`cod-map-chip${accent === 'red' ? ' red' : ''}`}>{chipText}</div>
      )}
    </div>
  )
}
