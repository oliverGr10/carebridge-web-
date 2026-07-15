export function MaskedField({
  label,
  last4,
}: {
  label: string
  last4: string
}) {
  return (
    <div>
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="font-mono text-sm font-medium">•••• •••• •••• {last4}</p>
    </div>
  )
}
