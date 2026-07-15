import { useSessionStore } from "@/lib/store/session"
import { ApiError, type ApiErrorBody } from "@/lib/api/errors"

const API_URL = process.env.NEXT_PUBLIC_API_URL

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE"
  body?: unknown
  params?: Record<string, string | number | boolean | undefined>
  skipAuth?: boolean
}

let refreshPromise: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  const { refreshToken, setAccessToken, clearSession } =
    useSessionStore.getState()

  if (!refreshToken) return null

  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    })
      .then(async (res) => {
        if (!res.ok) {
          clearSession()
          return null
        }
        const data = await res.json()
        setAccessToken(data.access_token)
        return data.access_token as string
      })
      .catch(() => {
        clearSession()
        return null
      })
      .finally(() => {
        refreshPromise = null
      })
  }

  return refreshPromise
}

function buildUrl(path: string, params?: RequestOptions["params"]) {
  const url = new URL(`${API_URL}${path}`)
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) url.searchParams.set(key, String(value))
    }
  }
  return url.toString()
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, params, skipAuth } = options
  const url = buildUrl(path, params)
  const isFormData = body instanceof FormData

  const doFetch = async () => {
    const accessToken = useSessionStore.getState().accessToken
    const headers: Record<string, string> = {}
    if (!isFormData) headers["Content-Type"] = "application/json"
    if (accessToken && !skipAuth) headers.Authorization = `Bearer ${accessToken}`

    return fetch(url, {
      method,
      headers,
      body: isFormData ? (body as FormData) : body !== undefined ? JSON.stringify(body) : undefined,
    })
  }

  let response = await doFetch()

  if (response.status === 401 && !skipAuth) {
    const newToken = await refreshAccessToken()
    if (newToken) {
      response = await doFetch()
    }
  }

  if (!response.ok) {
    let errorBody: ApiErrorBody
    try {
      errorBody = await response.json()
    } catch {
      errorBody = { code: "UNKNOWN_ERROR", message: "Ocurrió un error inesperado" }
    }
    throw new ApiError(response.status, errorBody)
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

async function requestBlob(
  path: string,
  params?: RequestOptions["params"]
): Promise<Blob> {
  const url = buildUrl(path, params)

  const doFetch = async () => {
    const accessToken = useSessionStore.getState().accessToken
    const headers: Record<string, string> = {}
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`
    return fetch(url, { method: "GET", headers })
  }

  let response = await doFetch()

  if (response.status === 401) {
    const newToken = await refreshAccessToken()
    if (newToken) response = await doFetch()
  }

  if (!response.ok) {
    let errorBody: ApiErrorBody
    try {
      errorBody = await response.json()
    } catch {
      errorBody = { code: "UNKNOWN_ERROR", message: "Ocurrió un error inesperado" }
    }
    throw new ApiError(response.status, errorBody)
  }

  return response.blob()
}

export const apiClient = {
  get: <T>(path: string, params?: RequestOptions["params"]) =>
    request<T>(path, { method: "GET", params }),
  getBlob: (path: string, params?: RequestOptions["params"]) =>
    requestBlob(path, params),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "POST", body }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PATCH", body }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PUT", body }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
  upload: <T>(path: string, file: File) => {
    const formData = new FormData()
    formData.append("file", file)
    return request<T>(path, { method: "POST", body: formData })
  },
}
