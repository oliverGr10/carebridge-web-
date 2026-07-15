import { Eye as EyeIcon, EyeOff as EyeOffIcon, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export function FieldLabel({
  htmlFor,
  children,
}: {
  htmlFor: string
  children: React.ReactNode
}) {
  return (
    <label htmlFor={htmlFor} className="text-sm font-medium text-foreground/80">
      {children}
    </label>
  )
}

type IconInputProps = React.ComponentProps<"input"> & {
  icon: LucideIcon
  endAdornment?: React.ReactNode
}

export function IconInput({
  icon: Icon,
  endAdornment,
  className,
  ...props
}: IconInputProps) {
  return (
    <div className="relative">
      <Icon className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" />
      <input
        data-slot="input"
        className={cn(
          "peer border-transparent bg-muted flex h-11 w-full min-w-0 rounded-md border pl-9 pr-3 text-sm outline-none transition-[color,box-shadow] placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:border-destructive aria-invalid:ring-destructive/20 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
          endAdornment ? "pr-10" : undefined,
          className
        )}
        {...props}
      />
      {endAdornment ? (
        <div className="absolute right-2 top-1/2 -translate-y-1/2">
          {endAdornment}
        </div>
      ) : null}
    </div>
  )
}

export function PasswordToggle({
  visible,
  onToggle,
}: {
  visible: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={onToggle}
      className="text-muted-foreground hover:text-foreground flex size-7 items-center justify-center rounded-md"
      aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
    >
      {visible ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
    </button>
  )
}
