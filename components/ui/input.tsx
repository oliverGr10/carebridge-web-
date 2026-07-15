import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"


function sanitizeNumericText(raw: string): string {
  const negative = raw.trimStart().startsWith("-")
  let value = raw.replace(/[^0-9.]/g, "")
  const firstDot = value.indexOf(".")
  if (firstDot !== -1) {
    value = value.slice(0, firstDot + 1) + value.slice(firstDot + 1).replaceAll(".", "")
  }
  if (/^0\d/.test(value)) {
    value = value.replace(/^0+/, "") || "0"
  }
  return negative && value !== "" ? `-${value}` : value
}

function Input({
  className,
  type,
  onChange,
  ...props
}: React.ComponentProps<"input">) {
  const isNumeric = type === "number"

  return (
    <InputPrimitive
      type={isNumeric ? "text" : type}
      inputMode={isNumeric ? "decimal" : props.inputMode}
      data-slot="input"
      className={cn(
        "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      onChange={
        isNumeric
          ? (e) => {
              e.target.value = sanitizeNumericText(e.target.value)
              Object.defineProperty(e.target, "valueAsNumber", {
                value: e.target.value === "" ? NaN : Number(e.target.value),
                configurable: true,
              })
              onChange?.(e)
            }
          : onChange
      }
      {...props}
    />
  )
}

export { Input }
