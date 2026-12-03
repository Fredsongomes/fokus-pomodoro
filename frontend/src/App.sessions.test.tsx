import {act, render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import {installFakeApi} from './test/fakeApi'

const FOCUS_MS = 25 * 60 * 1000

/**
 * Tarefa em andamento e fim do ciclo. Só o setInterval é simulado (vi.useFakeTimers com toFake):
 * assim "25 minutos" passam num instante, e o resto (promises, waitFor) continua real.
 */
describe('App: sessões de foco', () => {
    beforeEach(() => {
        vi.useFakeTimers({toFake: ['setInterval', 'clearInterval']})
    })

    afterEach(() => {
        vi.useRealTimers()
        vi.unstubAllGlobals()
    })

    it('selecionar uma tarefa mostra o nome em "Em andamento"; clicar de novo desmarca', async () => {
        installFakeApi([{title: 'Estudar JPA', completed: false}])
        const user = userEvent.setup()
        render(<App/>)

        expect(screen.getByText('Selecione uma tarefa da lista')).toBeInTheDocument()
        const select = await screen.findByRole('button', {name: 'Selecionar "Estudar JPA" como tarefa em andamento'})

        await user.click(select)
        expect(select).toHaveAttribute('aria-pressed', 'true')
        expect(screen.getByText('Estudar JPA', {selector: 'strong'})).toBeInTheDocument()

        await user.click(select)
        expect(screen.getByText('Selecione uma tarefa da lista')).toBeInTheDocument()
    })

    it('tarefa concluída não pode ser selecionada', async () => {
        installFakeApi([{title: 'Já feita', completed: true}])
        render(<App/>)

        expect(await screen.findByRole('button', {name: 'Selecionar "Já feita" como tarefa em andamento'}))
            .toBeDisabled()
    })

    it('ao fim do foco: reseta o timer, registra a sessão da tarefa e atualiza os contadores', async () => {
        const api = installFakeApi([{title: 'Escrever o README', completed: false}])
        const user = userEvent.setup()
        render(<App/>)

        await user.click(await screen.findByRole('button', {name: /Selecionar "Escrever o README"/}))
        await user.click(screen.getByRole('button', {name: /começar/i}))

        act(() => {
            vi.advanceTimersByTime(FOCUS_MS)
        })

        // Registrou na API, ligado à tarefa em andamento.
        await waitFor(() => expect(api.sessions).toHaveLength(1))
        expect(api.sessions[0]).toMatchObject({taskId: 1, durationSeconds: 1500})

        // Timer parado e de volta aos 25:00; contador da tarefa e resumo do dia atualizados.
        expect(screen.getByRole('timer')).toHaveTextContent('25:00')
        expect(screen.getByRole('button', {name: /começar/i})).toBeInTheDocument()
        expect(await screen.findByLabelText('1 pomodoro(s) concluído(s)')).toBeInTheDocument()
        expect(await screen.findByText('1 pomodoro')).toBeInTheDocument()
    })

    it('foco sem tarefa selecionada também conta no resumo do dia', async () => {
        const api = installFakeApi()
        const user = userEvent.setup()
        render(<App/>)
        await waitFor(() => expect(screen.queryByText('Carregando tarefas...')).not.toBeInTheDocument())

        await user.click(screen.getByRole('button', {name: /começar/i}))
        act(() => {
            vi.advanceTimersByTime(FOCUS_MS)
        })

        await waitFor(() => expect(api.sessions).toHaveLength(1))
        expect(api.sessions[0].taskId).toBeNull()
    })

    it('o fim de uma pausa não registra sessão', async () => {
        const api = installFakeApi()
        const user = userEvent.setup()
        render(<App/>)
        await waitFor(() => expect(screen.queryByText('Carregando tarefas...')).not.toBeInTheDocument())

        await user.click(screen.getByRole('tab', {name: 'Descanso curto'}))
        await user.click(screen.getByRole('button', {name: /começar/i}))
        act(() => {
            vi.advanceTimersByTime(5 * 60 * 1000)
        })

        expect(screen.getByRole('timer')).toHaveTextContent('05:00')
        expect(api.sessions).toHaveLength(0)
    })

    it('avisa quando não consegue registrar o pomodoro', async () => {
        const api = installFakeApi()
        const user = userEvent.setup()
        render(<App/>)
        await waitFor(() => expect(screen.queryByText('Carregando tarefas...')).not.toBeInTheDocument())

        await user.click(screen.getByRole('button', {name: /começar/i}))
        api.setOffline(true)
        act(() => {
            vi.advanceTimersByTime(FOCUS_MS)
        })

        expect(await screen.findByRole('alert')).toHaveTextContent(/Não foi possível registrar o pomodoro/)
    })
})
