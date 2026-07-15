"use client"

import { useRef, useState } from "react"
import { FileText, Loader2, Paperclip, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { staffApi } from "@/lib/api/staff"
import { ApiError } from "@/lib/api/errors"

const MAX_SIZE_MB = 10
const ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/png"]

export function CvUploadField({
  value,
  onChange,
}: {
  value?: string
  onChange: (url: string | undefined) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleFileSelected(file: File) {
    setError(null)

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Solo se aceptan archivos PDF, JPEG o PNG.")
      return
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`El archivo no puede superar ${MAX_SIZE_MB}MB.`)
      return
    }

    setIsUploading(true)
    try {
      const { url } = await staffApi.uploadCv(file)
      onChange(url)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "No se pudo subir el archivo."
      )
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleFileSelected(file)
          e.target.value = ""
        }}
      />

      {value ? (
        <div className="border-input flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
          <FileText className="text-muted-foreground size-4 shrink-0" />
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary flex-1 truncate hover:underline"
          >
            Ver CV adjunto
          </a>
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="text-muted-foreground hover:text-foreground"
            aria-label="Quitar CV"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
        >
          {isUploading ? (
            <>
              <Loader2 className="animate-spin" />
              Subiendo...
            </>
          ) : (
            <>
              <Paperclip />
              Adjuntar CV
            </>
          )}
        </Button>
      )}

      <p className="text-muted-foreground text-xs">PDF, JPEG o PNG. Máx. 10MB.</p>

      {error ? <p className="text-destructive text-xs">{error}</p> : null}
    </div>
  )
}
