export const PERU_BANKS = [
  "BCP",
  "BBVA",
  "Interbank",
  "Scotiabank",
  "Banco de la Nación",
  "BanBif",
  "Banco Pichincha",
  "Banco Falabella",
  "Banco Ripley",
  "Mibanco",
  "Banco GNB",
  "Banco Santander",
  "Citibank",
  "Otro",
] as const

export type PeruBank = (typeof PERU_BANKS)[number]
