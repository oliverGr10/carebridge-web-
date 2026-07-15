"use client"

import dynamic from "next/dynamic"

import { Skeleton } from "@/components/ui/skeleton"

const MapPickerInner = dynamic(
  () => import("@/components/shared/map-picker-inner").then((m) => m.MapPickerInner),
  {
    ssr: false,
    loading: () => <Skeleton className="h-64 w-full" />,
  }
)

export type MapPickerProps = {
  latitude: number
  longitude: number
  onChange: (lat: number, lng: number) => void
}

export function MapPicker(props: MapPickerProps) {
  return <MapPickerInner {...props} />
}
