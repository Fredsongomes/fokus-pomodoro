import {render, screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import {installFakeApi} from './test/fakeApi'

/**
 * Testes da tela inteira contra a API falsa (src/test/fakeApi.ts): o que a pessoa vê e faz,
 * e o que ficou "salvo no back-end" depois de cada ação.
 */
describe('App: lista de tarefas integrada à API', () => {
    afterEach(() => {
        vi.unstubAllGlobals()
    })

    const taskList = () => screen.getByRole('list')

    it('carrega e mostra as tarefas vindas da API', async () => {
        installFakeApi([
            {title: 'Estudar Spring Boot', completed: false},
            {title: 'Revisar código', completed: true},
        ])

        render(<App/>)

        expect(screen.getByText('Carregando tarefas...')).toBeInTheDocument()
        expect(await screen.findByText('Estudar Spring Boot')).toBeInTheDocument()
        expect(screen.getByText('Revisar código')).toBeInTheDocument()
        expect(screen.queryByText('Carregando tarefas...')).not.toBeInTheDocument()
    })

    it('cria uma tarefa pela API e fecha o formulário', async () => {
        const api = installFakeApi()
        const user = userEvent.setup()
        render(<App/>)
        await waitFor(() => expect(screen.queryByText('Carregando tarefas...')).not.toBeInTheDocument())

        await user.click(screen.getByRole('button', {name: /adicionar nova tarefa/i}))
        await user.type(screen.getByLabelText('Adicionando tarefa'), 'Escrever testes')
        await user.click(screen.getByRole('button', {name: /salvar/i}))

        expect(await within(taskList()).findByText('Escrever testes')).toBeInTheDocument()
        expect(api.tasks).toEqual([{id: 1, title: 'Escrever testes', completed: false, focusSessions: 0}])
        expect(screen.getByRole('button', {name: /adicionar nova tarefa/i})).toBeInTheDocument()
    })

    it('mostra o erro de validação da API no formulário e mantém o texto digitado', async () => {
        const api = installFakeApi()
        const user = userEvent.setup()
        render(<App/>)
        await waitFor(() => expect(screen.queryByText('Carregando tarefas...')).not.toBeInTheDocument())

        await user.click(screen.getByRole('button', {name: /adicionar nova tarefa/i}))
        const textarea = screen.getByLabelText('Adicionando tarefa')
        // Contorna a validação do navegador (minLength) para provar que a mensagem da API chega à tela.
        textarea.removeAttribute('minlength')
        await user.type(textarea, 'ab')
        await user.click(screen.getByRole('button', {name: /salvar/i}))

        expect(await screen.findByText('O título deve ter entre 3 e 100 caracteres')).toBeInTheDocument()
        expect(screen.getByLabelText('Adicionando tarefa')).toHaveValue('ab')
        expect(api.tasks).toEqual([])
    })

    it('edita o título de uma tarefa', async () => {
        const api = installFakeApi([{title: 'Título antigo', completed: false}])
        const user = userEvent.setup()
        render(<App/>)

        await user.click(await screen.findByRole('button', {name: 'Editar "Título antigo"'}))
        const textarea = screen.getByLabelText('Editando tarefa')
        expect(textarea).toHaveValue('Título antigo')
        await user.clear(textarea)
        await user.type(textarea, 'Título novo')
        await user.click(screen.getByRole('button', {name: /salvar/i}))

        expect(await within(taskList()).findByText('Título novo')).toBeInTheDocument()
        expect(api.tasks[0].title).toBe('Título novo')
    })

    it('marca uma tarefa como concluída', async () => {
        const api = installFakeApi([{title: 'Estudar', completed: false}])
        const user = userEvent.setup()
        render(<App/>)

        await user.click(await screen.findByRole('button', {name: 'Marcar "Estudar" como concluída'}))

        expect(await screen.findByRole('button', {name: 'Desmarcar "Estudar" como concluída'})).toBeInTheDocument()
        expect(api.tasks[0].completed).toBe(true)
    })

    it('deleta uma tarefa pelo formulário de edição', async () => {
        const api = installFakeApi([{title: 'Apagar esta', completed: false}])
        const user = userEvent.setup()
        render(<App/>)

        await user.click(await screen.findByRole('button', {name: 'Editar "Apagar esta"'}))
        await user.click(screen.getByRole('button', {name: /deletar/i}))

        await waitFor(() => expect(within(taskList()).queryByText('Apagar esta')).not.toBeInTheDocument())
        expect(api.tasks).toEqual([])
    })

    it('limpa só as tarefas concluídas', async () => {
        const api = installFakeApi([
            {title: 'Pendente', completed: false},
            {title: 'Feita', completed: true},
        ])
        const user = userEvent.setup()
        render(<App/>)
        await screen.findByText('Feita')

        await user.click(screen.getByRole('menuitem', {name: /limpar tarefas concluídas/i}))

        await waitFor(() => expect(screen.queryByText('Feita')).not.toBeInTheDocument())
        expect(screen.getByText('Pendente')).toBeInTheDocument()
        expect(api.tasks.map(t => t.title)).toEqual(['Pendente'])
    })

    it('limpa todas as tarefas', async () => {
        const api = installFakeApi([
            {title: 'Uma', completed: false},
            {title: 'Outra', completed: true},
        ])
        const user = userEvent.setup()
        render(<App/>)
        await screen.findByText('Uma')

        await user.click(screen.getByRole('menuitem', {name: /limpar todas as tarefas/i}))

        await waitFor(() => expect(screen.queryByText('Uma')).not.toBeInTheDocument())
        expect(api.tasks).toEqual([])
    })

    it('avisa quando a API está fora do ar e permite tentar de novo', async () => {
        const api = installFakeApi([{title: 'Tarefa salva', completed: false}])
        api.setOffline(true)
        const user = userEvent.setup()
        render(<App/>)

        expect(await screen.findByRole('alert')).toHaveTextContent(/Não foi possível conectar à API/)

        api.setOffline(false)
        await user.click(screen.getByRole('button', {name: /tentar novamente/i}))

        expect(await screen.findByText('Tarefa salva')).toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('mantém a lista como estava quando uma ação falha', async () => {
        const api = installFakeApi([{title: 'Estudar', completed: false}])
        const user = userEvent.setup()
        render(<App/>)
        await screen.findByText('Estudar')

        api.setOffline(true)
        await user.click(screen.getByRole('button', {name: 'Marcar "Estudar" como concluída'}))

        expect(await screen.findByRole('alert')).toHaveTextContent(/Não foi possível conectar à API/)
        // Atualização pessimista: sem confirmação da API, a tarefa continua pendente na tela.
        expect(screen.getByRole('button', {name: 'Marcar "Estudar" como concluída'})).toBeInTheDocument()
    })
})
