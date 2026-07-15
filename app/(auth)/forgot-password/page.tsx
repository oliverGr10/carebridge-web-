import type { Metadata } from "next"

import { ForgotPasswordForm } from "@/components/modules/auth/forgot-password-form"

export const metadata: Metadata = {
  title: "Recuperar contraseña — NurseConnect",
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />
}
