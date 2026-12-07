import {act, render, screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import {installFakeApi} from './test/fakeApi'

const FOCUS_MS = 25 * 60 * 1000
const EMPTY_CURRENT_TASK = 'Clique em uma tarefa da lista para selecioná-la'

const currentTask = () => screen.getByText('#Em andamento:').parentElement!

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

        expect(screen.getByText(EMPTY_CURRENT_TASK)).toBeInTheDocument()
        const select = await screen.findByRole('button', {name: 'Selecionar "Estudar JPA" como tarefa em andamento'})

        await user.click(select)
        expect(select).toHaveAttribute('aria-pressed', 'true')
        expect(within(currentTask()).getByText('Estudar JPA')).toBeInTheDocument()

        await user.click(select)
        expect(screen.getByText(EMPTY_CURRENT_TASK)).toBeInTheDocument()
    })

    it('o card do timer mostra a tarefa em foco', async () => {
        installFakeApi([{title: 'Estudar JPA', completed: false}])
        const user = userEvent.setup()
        render(<App/>)

        expect(screen.getByLabelText('Tarefa em foco')).toHaveTextContent('Nenhuma tarefa selecionada')
        await user.click(await screen.findByRole('button', {name: /Selecionar "Estudar JPA"/}))
        expect(screen.getByLabelText('Tarefa em foco')).toHaveTextContent('Focando em: Estudar JPA')

        await user.click(screen.getByRole('tab', {name: 'Descanso curto'}))
        expect(screen.queryByLabelText('Tarefa em foco')).not.toBeInTheDocument()
    })

    it('a seleção sobrevive a um recarregamento da página', async () => {
        installFakeApi([{title: 'Estudar JPA', completed: false}])
        const user = userEvent.setup()
        const {unmount} = render(<App/>)
        await user.click(await screen.findByRole('button', {name: /Selecionar "Estudar JPA"/}))
        unmount()

        render(<App/>)
        expect(await within(currentTask()).findByText('Estudar JPA')).toBeInTheDocument()
    })

    it('ignora um id salvo que não existe mais', async () => {
        localStorage.setItem('fokus:activeTaskId', '999')
        installFakeApi([{title: 'Estudar JPA', completed: false}])
        render(<App/>)

        await screen.findByRole('button', {name: /Selecionar "Estudar JPA"/})
        expect(screen.getByText(EMPTY_CURRENT_TASK)).toBeInTheDocument()
    })

    it('durante o foco a tarefa fica travada e o pomodoro vai para ela', async () => {
        const api = installFakeApi([
            {title: 'Tarefa A', completed: false},
            {title: 'Tarefa B', completed: false},
        ])
        const user = userEvent.setup()
        render(<App/>)

        await user.click(await screen.findByRole('button', {name: /Selecionar "Tarefa A"/}))
        await user.click(screen.getByRole('button', {name: /começar/i}))

        const selectB = screen.getByRole('button', {name: /Selecionar "Tarefa B"/})
        expect(selectB).toBeDisabled()
        expect(screen.getByText('Travada até o fim do foco')).toBeInTheDocument()

        // Pausar não libera a troca: o ciclo continua sendo da Tarefa A.
        await user.click(screen.getByRole('button', {name: /pausar/i}))
        expect(selectB).toBeDisabled()
        await user.click(screen.getByRole('button', {name: /começar/i}))

        act(() => {
            vi.advanceTimersByTime(FOCUS_MS)
        })

        await waitFor(() => expect(api.sessions).toHaveLength(1))
        expect(api.sessions[0].taskId).toBe(1)
        expect(selectB).toBeEnabled()
        expect(screen.queryByText('Travada até o fim do foco')).not.toBeInTheDocument()
    })

    it('trocar de aba encerra o ciclo e libera a troca de tarefa', async () => {
        installFakeApi([
            {title: 'Tarefa A', completed: false},
            {title: 'Tarefa B', completed: false},
        ])
        const user = userEvent.setup()
        render(<App/>)

        await user.click(await screen.findByRole('button', {name: /Selecionar "Tarefa A"/}))
        await user.click(screen.getByRole('button', {name: /começar/i}))
        await user.click(screen.getByRole('tab', {name: 'Foco'}))

        expect(screen.getByRole('button', {name: /Selecionar "Tarefa B"/})).toBeEnabled()
    })

    it('foco iniciado sem tarefa adota a primeira tarefa escolhida', async () => {
        const api = installFakeApi([{title: 'Tarefa A', completed: false}])
        const user = userEvent.setup()
        render(<App/>)
        await screen.findByRole('button', {name: /Selecionar "Tarefa A"/})

        await user.click(screen.getByRole('button', {name: /começar/i}))
        await user.click(screen.getByRole('button', {name: /Selecionar "Tarefa A"/}))
        expect(screen.getByText('Travada até o fim do foco')).toBeInTheDocument()

        act(() => {
            vi.advanceTimersByTime(FOCUS_MS)
        })

        await waitFor(() => expect(api.sessions).toHaveLength(1))
        expect(api.sessions[0].taskId).toBe(1)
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

        await waitFor(() => expect(api.sessions).toHaveLength(1))
        expect(api.sessions[0]).toMatchObject({taskId: 1, durationSeconds: 1500})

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
