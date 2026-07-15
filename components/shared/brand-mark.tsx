import { cn } from "@/lib/utils"

// Ícono propio (estetoscopio en forma de "C" + pulso cardíaco), vectorizado
// a mano a partir de public/brand/screen.png (el logo real de NurseConnect)
// — no existía una herramienta de auto-trace en el entorno, así que se
// reconstruyó como path SVG en vez de generar un trazado impreciso desde
// el PNG rasterizado.
function NurseConnectIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M17.4 16.5 A7 7 0 1 1 17.4 7.5" />
      <path d="M2.5 12 L7 12 L9 8 L11 16 L13 12 L20 12" />
      <circle cx="17.4" cy="16.5" r="1.3" />
    </svg>
  )
}

type BrandMarkProps = {
  variant?: "full" | "icon"

  tone?: "default" | "inverted"
  
  subtitle?: string
  className?: string
  iconClassName?: string
}

export function BrandMark({
  variant = "full",
  tone = "default",
  subtitle,
  className,
  iconClassName,
}: BrandMarkProps) {
  const icon = (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary",
        iconClassName,
        variant === "icon" && className
      )}
    >
      <NurseConnectIcon className="size-6" />
    </span>
  )

  if (variant === "icon") return icon

  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      {icon}
      <span className="text-xl leading-none font-semibold tracking-tight whitespace-nowrap">
        <span
          className={
            tone === "inverted"
              ? "text-white"
              : "text-[color:var(--brand-blue)]"
          }
        >
          Nurse
        </span>
        <span
          className={cn(
            "font-medium",
            tone === "inverted" ? "text-white/70" : "text-primary"
          )}
        >
          Connect
        </span>
      </span>
      {subtitle ? (
        <>
          <span
            className={cn(
              "h-4 w-px",
              tone === "inverted" ? "bg-white/30" : "bg-border"
            )}
          />
          <span
            className={cn(
              "text-sm whitespace-nowrap",
              tone === "inverted" ? "text-white/70" : "text-muted-foreground"
            )}
          >
            {subtitle}
          </span>
        </>
      ) : null}
    </span>
  )
}
