"use client"

import { useEffect, useRef } from "react"
import {
  Bold,
  Eraser,
  Heading1,
  Heading2,
  Italic,
  List,
  ListOrdered,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function ToolbarButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof Bold
  label: string
  onClick: () => void
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      title={label}
      // preventDefault para no robarle el foco (y la selección) al editor
      onMouseDown={(e) => {
        e.preventDefault()
        onClick()
      }}
    >
      <Icon className="size-3.5" />
    </Button>
  )
}


export function HtmlEditor({
  value,
  onChange,
  className,
  placeholder,
}: {
  value: string
  onChange: (html: string) => void
  className?: string
  placeholder?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  
  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) {
      ref.current.innerHTML = value
    }
  }, [value])

  function exec(command: string, arg?: string) {
    ref.current?.focus()
    document.execCommand(command, false, arg)
    if (ref.current) onChange(ref.current.innerHTML)
  }

  return (
    <div className="rounded-md border">
      <div className="bg-muted/50 flex flex-wrap items-center gap-0.5 border-b px-1 py-0.5">
        <ToolbarButton icon={Bold} label="Negrita" onClick={() => exec("bold")} />
        <ToolbarButton icon={Italic} label="Cursiva" onClick={() => exec("italic")} />
        <ToolbarButton
          icon={Heading1}
          label="Título"
          onClick={() => exec("formatBlock", "<h1>")}
        />
        <ToolbarButton
          icon={Heading2}
          label="Subtítulo"
          onClick={() => exec("formatBlock", "<h2>")}
        />
        <ToolbarButton
          icon={List}
          label="Lista"
          onClick={() => exec("insertUnorderedList")}
        />
        <ToolbarButton
          icon={ListOrdered}
          label="Lista numerada"
          onClick={() => exec("insertOrderedList")}
        />
        <ToolbarButton
          icon={Eraser}
          label="Quitar formato"
          onClick={() => {
            exec("removeFormat")
            exec("formatBlock", "<p>")
          }}
        />
      </div>
      <div
        ref={ref}
        contentEditable
        role="textbox"
        aria-multiline="true"
        aria-label={placeholder}
        data-placeholder={placeholder}
        className={cn(
          "prose-cms bg-card min-h-28 max-h-72 overflow-y-auto px-3 py-2 text-sm outline-none",
          "empty:before:text-muted-foreground empty:before:content-[attr(data-placeholder)]",
          className
        )}
        onInput={() => {
          if (ref.current) onChange(ref.current.innerHTML)
        }}
      />
    </div>
  )
}
