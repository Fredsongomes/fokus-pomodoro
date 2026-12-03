import {taskService} from './taskService'

// Confere que cada função chama o endpoint certo do TaskController, com o método e o corpo esperados.
describe('taskService', () => {
    let fetchMock: ReturnType<typeof vi.fn>

    beforeEach(() => {
        fetchMock = vi.fn(async () => new Response(null, {status: 204}))
        vi.stubGlobal('fetch', fetchMock)
    })

    afterEach(() => {
        vi.unstubAllGlobals()
    })

    const lastCall = () => {
        const [url, init] = fetchMock.mock.calls.at(-1) as [string, RequestInit]
        return {url, method: init.method ?? 'GET', body: init.body ? JSON.parse(String(init.body)) : undefined}
    }

    it('list: GET /api/tasks', async () => {
        await taskService.list()
        expect(lastCall()).toMatchObject({url: '/api/tasks', method: 'GET'})
    })

    it('create: POST /api/tasks com título e completed=false', async () => {
        await taskService.create('Estudar React')
        expect(lastCall()).toEqual({url: '/api/tasks', method: 'POST', body: {title: 'Estudar React', completed: false}})
    })

    it('update: PUT /api/tasks/{id} com a tarefa inteira', async () => {
        await taskService.update({id: 7, title: 'Revisar', completed: true, focusSessions: 2})
        expect(lastCall()).toEqual({url: '/api/tasks/7', method: 'PUT', body: {title: 'Revisar', completed: true}})
    })

    it('remove: DELETE /api/tasks/{id}', async () => {
        await taskService.remove(7)
        expect(lastCall()).toMatchObject({url: '/api/tasks/7', method: 'DELETE'})
    })

    it('removeCompleted: DELETE /api/tasks?completed=true', async () => {
        await taskService.removeCompleted()
        expect(lastCall()).toMatchObject({url: '/api/tasks?completed=true', method: 'DELETE'})
    })

    it('removeAll: DELETE /api/tasks', async () => {
        await taskService.removeAll()
        expect(lastCall()).toMatchObject({url: '/api/tasks', method: 'DELETE'})
    })
})
