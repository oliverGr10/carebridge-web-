"use client"

import { useNavigation } from "@/components/providers/navigation-provider"
import { cn } from "@/lib/utils"

const HEART_PATH =
  "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"

function HeartWave({ delay }: { delay?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="absolute size-12 origin-center opacity-0 [animation:onda_2.4s_ease-out_infinite]"
      style={delay ? { animationDelay: delay } : undefined}
    >
      <path
        d={HEART_PATH}
        fill="none"
        stroke="var(--brand-amber)"
        strokeWidth={0.6}
      />
    </svg>
  )
}

export function PageTransitionLoader({ className }: { className?: string }) {
  const { isNavigating, message } = useNavigation()

  return (
    <div
      aria-hidden={!isNavigating}
      className={cn(
        "bg-background/80 absolute inset-0 z-50 flex flex-col items-center justify-center gap-5 rounded-[inherit] backdrop-blur-sm transition-opacity duration-200",
        isNavigating
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0",
        className
      )}
    >
      <div className="relative flex h-24 w-24 items-center justify-center">
        <HeartWave />
        <HeartWave delay="0.8s" />
        <HeartWave delay="1.6s" />
        <svg
          viewBox="0 0 24 24"
          className="relative size-11 origin-center [animation:latido_1.6s_ease-in-out_infinite]"
        >
          <path d={HEART_PATH} fill="var(--brand-amber)" />
        </svg>
      </div>
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  )
}
