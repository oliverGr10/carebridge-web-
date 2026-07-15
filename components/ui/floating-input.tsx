"use client"

import * as React from "react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type FloatingInputProps = React.ComponentProps<"input"> & {
  label: string
  icon?: LucideIcon
  endAdornment?: React.ReactNode
}

export const FloatingInput = React.forwardRef<HTMLInputElement, FloatingInputProps>(
  ({ label, className, id, icon: Icon, endAdornment, ...props }, ref) => {
    const generatedId = React.useId()
    const inputId = id ?? generatedId

    return (
      <div className="relative">
        {Icon ? (
          <Icon className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" />
        ) : null}
        <input
          ref={ref}
          id={inputId}
          placeholder=" "
          className={cn(
            "peer border-input bg-card flex h-12 w-full min-w-0 rounded-md border px-3 pt-4 pb-1 text-sm shadow-xs outline-none transition-[color,box-shadow]",
            "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
            "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
            "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
            Icon ? "pl-9" : undefined,
            endAdornment ? "pr-10" : undefined,
            className
          )}
          {...props}
        />
        <label
          htmlFor={inputId}
          className={cn(
            "text-muted-foreground pointer-events-none absolute top-1/2 -translate-y-1/2 text-sm transition-all duration-150",
            Icon ? "left-9" : "left-3",
            "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm",
            "peer-focus:text-primary peer-focus:top-2.5 peer-focus:translate-y-0 peer-focus:text-xs",
            "top-2.5 translate-y-0 text-xs"
          )}
        >
          {label}
        </label>
        {endAdornment ? (
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            {endAdornment}
          </div>
        ) : null}
      </div>
    )
  }
)
FloatingInput.displayName = "FloatingInput"
