import type {Task} from '../types'

/**
 * Uma "API de mentira" em memória, que responde como o back-end Java (mesmas rotas, status e
 * formato de erro RFC 9457). Substitui o fetch global nos testes da tela: assim os testes exercitam
 * o caminho completo componente -> hook -> service -> fetch, sem precisar do Spring rodando.
 */
export function installFakeApi(initialTasks: Omit<Task, 'id'>[] = []) {
    let nextId = 1
    let tasks: Task[] = initialTasks.map(t => ({...t, id: nextId++}))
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
                const created: Task = {id: nextId++, title: body.title, completed: Boolean(body.completed)}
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
                const updated: Task = {id, title: body.title, completed: Boolean(body.completed)}
                tasks = tasks.map(t => t.id === id ? updated : t)
                return json(200, updated)
            }
            if (method === 'DELETE') {
                tasks = tasks.filter(t => t.id !== id)
                return new Response(null, {status: 204})
            }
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
        /** Simula a API desligada: o fetch falha antes de chegar ao servidor. */
        setOffline(value: boolean) {
            offline = value
        },
    }
}
