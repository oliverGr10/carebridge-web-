"use client"

import { createContext, useContext, useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"

const MIN_VISIBLE_MS = 2500
const SAFETY_TIMEOUT_MS = 5000
const DEFAULT_MESSAGE = "Cargando…"

type NavigationContextValue = {
  isNavigating: boolean
  message: string
  startNavigation: (message?: string) => void
}

const NavigationContext = createContext<NavigationContextValue | null>(null)

export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [isNavigating, setIsNavigating] = useState(false)
  const [message, setMessage] = useState(DEFAULT_MESSAGE)
  const [previousPathname, setPreviousPathname] = useState(pathname)
  const navStartRef = useRef<number | null>(null)
  const safetyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  if (pathname !== previousPathname) {
    setPreviousPathname(pathname)
  }


  useEffect(() => {
    if (navStartRef.current === null) return
    const elapsed = Date.now() - navStartRef.current
    const remaining = Math.max(MIN_VISIBLE_MS - elapsed, 0)
    const timeout = setTimeout(() => {
      setIsNavigating(false)
      navStartRef.current = null
      if (safetyTimeoutRef.current) clearTimeout(safetyTimeoutRef.current)
    }, remaining)
    return () => clearTimeout(timeout)
  }, [pathname])


  useEffect(() => {
    function handlePopState() {
      startNavigation()
    }
    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [])

  function startNavigation(customMessage?: string) {
    navStartRef.current = Date.now()
    setMessage(customMessage ?? DEFAULT_MESSAGE)
    setIsNavigating(true)
    if (safetyTimeoutRef.current) clearTimeout(safetyTimeoutRef.current)
    safetyTimeoutRef.current = setTimeout(() => {
      setIsNavigating(false)
      navStartRef.current = null
    }, SAFETY_TIMEOUT_MS)
  }

  return (
    <NavigationContext.Provider value={{ isNavigating, message, startNavigation }}>
      {children}
    </NavigationContext.Provider>
  )
}

export function useNavigation() {
  const ctx = useContext(NavigationContext)
  if (!ctx) {
    throw new Error("useNavigation debe usarse dentro de NavigationProvider")
  }
  return ctx
}
