"use client"

import { useState } from "react"
import { ImageOff } from "lucide-react"

import { cn } from "@/lib/utils"


export function CmsImage({
  src,
  alt,
  className,
}: {
  src: string | null
  alt: string
  className?: string
}) {
  const [failed, setFailed] = useState(false)
  const resolvable = src !== null && /^https?:\/\//.test(src)

  if (!src || !resolvable || failed) {
    return (
      <div
        className={cn(
          "bg-muted text-muted-foreground flex items-center justify-center",
          className
        )}
        title={src ?? undefined}
      >
        <ImageOff className="size-5 opacity-60" />
      </div>
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- URLs externas (Supabase Storage) sin dominio fijo
    <img
      src={src}
      alt={alt}
      className={cn("object-cover", className)}
      onError={() => setFailed(true)}
    />
  )
}
