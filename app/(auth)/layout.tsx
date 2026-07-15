import Image from "next/image"

import { PageTransitionLoader } from "@/components/shared/page-transition-loader"
import { BrandMark } from "@/components/shared/brand-mark"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="force-light bg-background text-foreground flex min-h-svh w-full">
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden p-10 text-white md:flex">
        <Image
          src="/brand/c177076.jpg"
          alt=""
          fill
          sizes="50vw"
          className="object-cover object-[78%_center]"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#005f92] via-[#0077b6]/85 to-[#00b4d8]/35" />

        <div className="relative z-10 flex items-center gap-3">
          <BrandMark tone="inverted" />
        </div>
        <div className="relative z-10 max-w-md space-y-3">
          <h1 className="text-3xl font-semibold text-balance">
            Portal Administrativo NurseConnect
          </h1>
          <p className="text-balance text-white/80">
            Gestiona clientes, personal, órdenes de servicio y el contenido
            del sitio web desde un solo lugar.
          </p>
        </div>
        <p className="relative z-10 text-sm text-white/60">
          © {new Date().getFullYear()} NurseConnect. Todos los derechos
          reservados.
        </p>
      </div>

      <div className="flex w-full flex-col items-center justify-center gap-8 p-6 md:w-1/2">
        <div className="flex h-11 items-center justify-center rounded-xl bg-card px-4 md:hidden">
          <BrandMark />
        </div>
        <div className="relative w-full max-w-md">
          {children}
          <PageTransitionLoader className="rounded-2xl" />
        </div>
      </div>
    </div>
  )
}
