export type ValidationDetail = {
  field: string
  error: string
}

export type ApiErrorBody = {
  code: string
  message: string
  details?: ValidationDetail[]
}

export class ApiError extends Error {
  code: string
  status: number
  details?: ValidationDetail[]

  constructor(status: number, body: ApiErrorBody) {
    super(body.message)
    this.name = "ApiError"
    this.code = body.code
    this.status = status
    this.details = body.details
  }
}
