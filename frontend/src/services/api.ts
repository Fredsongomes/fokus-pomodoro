const BASE_URL = '/api'

export interface FieldError {
    field: string
    message: string
}

interface ProblemDetail {
    status?: number
    title?: string
    detail?: string
    errors?: FieldError[]
}

export class ApiError extends Error {
    readonly status: number
    readonly fieldErrors: FieldError[]

    constructor(status: number, message: string, fieldErrors: FieldError[] = []) {
        super(message)
        this.name = 'ApiError'
        this.status = status
        this.fieldErrors = fieldErrors
    }
}

const OFFLINE_MESSAGE = 'Não foi possível conectar à API. Verifique se o back-end está rodando.'

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    let response: Response
    try {
        response = await fetch(BASE_URL + path, {
            ...options,
            headers: {
                ...(options.body ? {'Content-Type': 'application/json'} : {}),
                Accept: 'application/json, application/problem+json',
                ...options.headers,
            },
        })
    } catch {
        throw new ApiError(0, OFFLINE_MESSAGE)
    }

    if (!response.ok) {
        throw await toApiError(response)
    }

    if (response.status === 204) {
        return undefined as T
    }
    return response.json() as Promise<T>
}

async function toApiError(response: Response): Promise<ApiError> {
    let problem: ProblemDetail = {}
    try {
        problem = await response.json()
    } catch {
        // Corpo vazio ou fora do formato JSON: usa a mensagem padrão.
    }

    if (!problem.detail && response.status >= 500) {
        return new ApiError(response.status, OFFLINE_MESSAGE)
    }

    const fieldErrors = problem.errors ?? []
    const message = fieldErrors[0]?.message ?? problem.detail ?? 'Algo deu errado. Tente novamente.'
    return new ApiError(response.status, capitalize(message), fieldErrors)
}

export function getErrorMessage(error: unknown): string {
    return error instanceof ApiError ? error.message : 'Algo deu errado. Tente novamente.'
}

function capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1)
}
