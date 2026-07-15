"use client"

import { useRef, useState } from "react"
import { toast } from "sonner"
import { Loader2, Upload, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CmsImage } from "@/components/modules/cms/cms-image"
import { ApiError } from "@/lib/api/errors"
import { siteApi } from "@/lib/api/site"

const MAX_SIZE = 5 * 1024 * 1024
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"]

export function ImageUploadField({
  value,
  onChange,
  allowClear = false,
}: {
  value: string | null
  onChange: (url: string | null) => void
  allowClear?: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)

  async function handleFile(file: File) {
    if (!ACCEPTED.includes(file.type)) {
      toast.error("Formato no soportado. Usa JPEG, PNG o WEBP.")
      return
    }
    if (file.size > MAX_SIZE) {
      toast.error("La imagen supera el máximo de 5MB.")
      return
    }
    setIsUploading(true)
    try {
      const { url } = await siteApi.uploadImage(file)
      onChange(url)
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo subir la imagen."
      )
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="space-y-2">
      {value ? (
        <CmsImage
          src={value}
          alt="Vista previa"
          className="h-32 w-full rounded-md border"
        />
      ) : null}
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED.join(",")}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleFile(file)
            e.target.value = ""
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
        >
          {isUploading ? (
            <Loader2 className="animate-spin" />
          ) : (
            <Upload className="size-4" />
          )}
          {value ? "Cambiar imagen" : "Subir imagen"}
        </Button>
        {allowClear && value ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onChange(null)}
            disabled={isUploading}
          >
            <X className="size-4" />
            Quitar
          </Button>
        ) : null}
      </div>
      <p className="text-muted-foreground text-xs">JPEG, PNG o WEBP · máx. 5MB</p>
    </div>
  )
}
