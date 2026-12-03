import type {FocusSession, Task} from '../types'

/**
 * Uma "API de mentira" em memória, que responde como o back-end Java (mesmas rotas, status e
 * formato de erro RFC 9457). Substitui o fetch global nos testes da tela: assim os testes exercitam
 * o caminho completo componente -> hook -> service -> fetch, sem precisar do Spring rodando.
 */
/** Tarefa inicial: focusSessions é opcional (padrão 0). */
type InitialTask = Omit<Task, 'id' | 'focusSessions'> & {focusSessions?: number}

export function installFakeApi(initialTasks: InitialTask[] = []) {
    let nextId = 1
    let tasks: Task[] = initialTasks.map(t => ({focusSessions: 0, ...t, id: nextId++}))
    let nextSessionId = 1
    let sessions: FocusSession[] = []
    let offline = false

    const json = (status: number, body: unknown, contentType = 'application/json') =>
        new Response(JSON.stringify(body), {status, headers: {'Content-Type': contentType}})

    const problem = (status: number, detail: string, errors?: {field: string, message: string}[]) =>
        json(status, {status, detail, ...(errors ? {errors} : {})}, 'application/problem+json')

    // Mesma regra do TaskRequestDTO: título obrigatório, de 3 a 100 caracteres.
    const validate = (title: unknown) => {
        if (typeof title !== 'string' || title.trim().length === 0) {
            return problem(400, 'um ou mais campos são inválidos', [{field: 'title', message: 'O título é obrigatório'}])
        }
        if (title.length < 3 || title.length > 100) {
            return problem(400, 'um ou mais campos são inválidos',
                [{field: 'title', message: 'O título deve ter entre 3 e 100 caracteres'}])
        }
        return null
    }

    const fetchMock = vi.fn(async (input: RequestInfo | URL, init: RequestInit = {}) => {
        if (offline) {
            throw new TypeError('Failed to fetch')
        }
        const url = new URL(String(input), 'http://localhost')
        const method = init.method ?? 'GET'
        const body = init.body ? JSON.parse(String(init.body)) : undefined
        const idMatch = url.pathname.match(/^\/api\/tasks\/(\d+)$/)

        if (url.pathname === '/api/tasks') {
            if (method === 'GET') return json(200, tasks)
            if (method === 'POST') {
                const invalid = validate(body.title)
                if (invalid) return invalid
                const created: Task = {id: nextId++, title: body.title, completed: Boolean(body.completed), focusSessions: 0}
                tasks = [...tasks, created]
                return json(201, created)
            }
            if (method === 'DELETE') {
                const completed = url.searchParams.get('completed')
                tasks = completed === null ? [] : tasks.filter(t => String(t.completed) !== completed)
                return new Response(null, {status: 204})
            }
        }

        if (idMatch) {
            const id = Number(idMatch[1])
            const existing = tasks.find(t => t.id === id)
            if (!existing) return problem(404, `tarefa ${id} não encontrada`)
            if (method === 'PUT') {
                const invalid = validate(body.title)
                if (invalid) return invalid
                const updated: Task = {...existing, title: body.title, completed: Boolean(body.completed)}
                tasks = tasks.map(t => t.id === id ? updated : t)
                return json(200, updated)
            }
            if (method === 'DELETE') {
                tasks = tasks.filter(t => t.id !== id)
                return new Response(null, {status: 204})
            }
        }

        // Sessões de foco (SessionController).
        if (url.pathname === '/api/sessions' && method === 'POST') {
            if (!Number.isInteger(body.durationSeconds) || body.durationSeconds <= 0) {
                return problem(400, 'um ou mais campos são inválidos',
                    [{field: 'durationSeconds', message: 'A duração deve ser maior que zero'}])
            }
            const taskId: number | null = body.taskId ?? null
            if (taskId !== null && !tasks.some(t => t.id === taskId)) {
                return problem(404, `tarefa ${taskId} não encontrada`)
            }
            const session: FocusSession = {
                id: nextSessionId++, taskId, durationSeconds: body.durationSeconds, completedAt: new Date().toISOString(),
            }
            sessions = [...sessions, session]
            tasks = tasks.map(t => t.id === taskId ? {...t, focusSessions: t.focusSessions + 1} : t)
            return json(201, session)
        }
        if (url.pathname === '/api/sessions/summary' && method === 'GET') {
            // A API falsa considera todas as sessões como sendo de hoje.
            return json(200, {
                date: url.searchParams.get('date'),
                focusSessions: sessions.length,
                focusSeconds: sessions.reduce((total, s) => total + s.durationSeconds, 0),
            })
        }

        return problem(404, 'recurso não encontrado')
    })

    vi.stubGlobal('fetch', fetchMock)

    return {
        fetchMock,
        /** Tarefas como estão "no banco" da API falsa. */
        get tasks() {
            return tasks
        },
        /** Sessões registradas na API falsa. */
        get sessions() {
            return sessions
        },
        /** Simula a API desligada: o fetch falha antes de chegar ao servidor. */
        setOffline(value: boolean) {
            offline = value
        },
    }
}
