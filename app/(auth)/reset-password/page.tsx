import type { Metadata } from "next"
import { Suspense } from "react"

import { ResetPasswordForm } from "@/components/modules/auth/reset-password-form"

export const metadata: Metadata = {
  title: "Restablecer contraseña — NurseConnect",
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  )
}
