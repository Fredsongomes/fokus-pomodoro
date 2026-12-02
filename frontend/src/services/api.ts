// "/api" relativo: o front e a API ficam na MESMA origem. Em desenvolvimento o Vite repassa
// /api para a API Java (vite.config.js -> server.proxy). Por isso não há CORS.
const BASE_URL = '/api'

/** Erro de um campo, como a API devolve em falhas de validação (400). */
export interface FieldError {
    field: string
    message: string
}

/** Corpo de erro da API no formato RFC 9457 (Problem Details). */
interface ProblemDetail {
    status?: number
    title?: string
    detail?: string
    errors?: FieldError[]
}

/**
 * Qualquer falha ao falar com a API vira um ApiError, com uma mensagem pronta para a tela.
 * status 0 = a requisição nem chegou na API (servidor fora do ar, sem rede).
 */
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

/**
 * Faz a requisição e devolve o JSON da resposta já tipado.
 * Respostas sem corpo (204 No Content) devolvem undefined.
 */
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

// Lê o Problem Detail da API. Se o corpo não for JSON (ex.: o proxy do Vite responde 502/504
// quando a API está desligada), usa uma mensagem genérica pelo status.
async function toApiError(response: Response): Promise<ApiError> {
    let problem: ProblemDetail = {}
    try {
        problem = await response.json()
    } catch {
        // corpo vazio ou não-JSON
    }

    if (!problem.detail && response.status >= 500) {
        return new ApiError(response.status, OFFLINE_MESSAGE)
    }

    const fieldErrors = problem.errors ?? []
    // Em falha de validação, a mensagem do campo é mais útil que o "detail" geral.
    const message = fieldErrors[0]?.message ?? problem.detail ?? 'Algo deu errado. Tente novamente.'
    return new ApiError(response.status, capitalize(message), fieldErrors)
}

/** Mensagem para a tela a partir de qualquer erro (ApiError ou inesperado). */
export function getErrorMessage(error: unknown): string {
    return error instanceof ApiError ? error.message : 'Algo deu errado. Tente novamente.'
}

// A API escreve algumas mensagens em minúsculas ("tarefa 3 não encontrada"); a tela mostra como frase.
function capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1)
}
