"use client"

import L from "leaflet"
import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet"

const defaultIcon = L.icon({
  iconUrl: "/leaflet/marker-icon.png",
  iconRetinaUrl: "/leaflet/marker-icon-2x.png",
  shadowUrl: "/leaflet/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

type MapPickerInnerProps = {
  latitude: number
  longitude: number
  onChange: (lat: number, lng: number) => void
}

function ClickHandler({ onChange }: Pick<MapPickerInnerProps, "onChange">) {
  useMapEvents({
    click(e) {
      onChange(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

export function MapPickerInner({
  latitude,
  longitude,
  onChange,
}: MapPickerInnerProps) {
  return (
    <MapContainer
      center={[latitude, longitude]}
      zoom={14}
      className="h-64 w-full rounded-md"
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker
        position={[latitude, longitude]}
        icon={defaultIcon}
        draggable
        eventHandlers={{
          dragend: (e) => {
            const marker = e.target as L.Marker
            const pos = marker.getLatLng()
            onChange(pos.lat, pos.lng)
          },
        }}
      />
      <ClickHandler onChange={onChange} />
    </MapContainer>
  )
}
