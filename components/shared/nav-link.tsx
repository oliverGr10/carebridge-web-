"use client"

import Link from "next/link"
import { forwardRef } from "react"

import { useNavigation } from "@/components/providers/navigation-provider"

type NavLinkProps = React.ComponentProps<typeof Link> & {
  loadingMessage?: string
}

export const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(
  ({ onClick, loadingMessage, ...props }, ref) => {
    const { startNavigation } = useNavigation()

    return (
      <Link
        ref={ref}
        onClick={(e) => {
          startNavigation(loadingMessage)
          onClick?.(e)
        }}
        {...props}
      />
    )
  }
)
NavLink.displayName = "NavLink"
