import {ApiError, getErrorMessage, request} from './api'

function mockFetch(response: Response | Error) {
    const fn = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => {
        if (response instanceof Error) throw response
        return response
    })
    vi.stubGlobal('fetch', fn)
    return fn
}

describe('request', () => {
    afterEach(() => {
        vi.unstubAllGlobals()
    })

    it('chama a API sob /api e devolve o JSON', async () => {
        const fetchMock = mockFetch(Response.json([{id: 1, title: 'Estudar', completed: false}]))

        const data = await request('/tasks')

        expect(fetchMock).toHaveBeenCalledWith('/api/tasks', expect.any(Object))
        expect(data).toEqual([{id: 1, title: 'Estudar', completed: false}])
    })

    it('envia Content-Type JSON quando há corpo', async () => {
        const fetchMock = mockFetch(Response.json({id: 1}, {status: 201}))

        await request('/tasks', {method: 'POST', body: JSON.stringify({title: 'Nova'})})

        const init = fetchMock.mock.calls[0][1] as RequestInit
        expect(init.headers).toMatchObject({'Content-Type': 'application/json'})
    })

    it('devolve undefined em 204 No Content', async () => {
        mockFetch(new Response(null, {status: 204}))

        await expect(request('/tasks/1', {method: 'DELETE'})).resolves.toBeUndefined()
    })

    it('transforma o erro de validação (RFC 9457) em ApiError com a mensagem do campo', async () => {
        mockFetch(Response.json({
            status: 400,
            detail: 'um ou mais campos são inválidos',
            errors: [{field: 'title', message: 'O título deve ter entre 3 e 100 caracteres'}],
        }, {status: 400}))

        const error = await captureError(request('/tasks'))

        expect(error).toBeInstanceOf(ApiError)
        expect(error.status).toBe(400)
        expect(error.message).toBe('O título deve ter entre 3 e 100 caracteres')
        expect(error.fieldErrors).toEqual([{field: 'title', message: 'O título deve ter entre 3 e 100 caracteres'}])
    })

    it('usa o "detail" do 404 com a primeira letra maiúscula', async () => {
        mockFetch(Response.json({status: 404, detail: 'tarefa 9 não encontrada'}, {status: 404}))

        await expect(request('/tasks/9')).rejects.toThrow('Tarefa 9 não encontrada')
    })

    it('API desligada (fetch falha) vira ApiError com status 0 e mensagem amigável', async () => {
        mockFetch(new TypeError('Failed to fetch'))

        const error = await captureError(request('/tasks'))

        expect(error).toBeInstanceOf(ApiError)
        expect(error.status).toBe(0)
        expect(error.message).toMatch(/Não foi possível conectar à API/)
    })

    it('erro 5xx sem corpo JSON (ex.: proxy do Vite com a API fora) também vira mensagem amigável', async () => {
        mockFetch(new Response('Bad Gateway', {status: 502}))

        await expect(request('/tasks')).rejects.toThrow(/Não foi possível conectar à API/)
    })
})

describe('getErrorMessage', () => {
    it('usa a mensagem do ApiError e um texto genérico para outros erros', () => {
        expect(getErrorMessage(new ApiError(400, 'Título inválido'))).toBe('Título inválido')
        expect(getErrorMessage(new Error('detalhe interno'))).toBe('Algo deu errado. Tente novamente.')
    })
})

// Espera a promise falhar e devolve o erro já tipado, para os testes lerem status e mensagem.
async function captureError(promise: Promise<unknown>): Promise<ApiError> {
    try {
        await promise
    } catch (e) {
        return e as ApiError
    }
    throw new Error('A requisição deveria ter falhado')
}
