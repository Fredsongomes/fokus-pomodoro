import {PageLayout} from './components/PageLayout'
import {HeaderFokus} from "./components/HeaderFokus/index";
import {Banner} from "./components/Banner/index";
import {MainContent} from "./components/MainContent/index";
import {TimerCard} from "./components/TimerCard/index";
import {TimerTabs} from "./components/TimerTabs/index";
import {TimerTab} from "./components/TimerTab/index";
import {TimerDisplay} from "./components/TimerDisplay/index";
import {MusicToggle} from "./components/MusicToggle/index";
import {TimerForm} from "./components/TimerForm/index";
import {Button} from "./components/Button/index";
import {TaskBoard} from "./components/TaskBoard/index";
import {CurrentTask} from "./components/CurrentTask/index";
import {TaskBoardHeader} from "./components/TaskBoardHeader/index";
import {TaskMenu} from "./components/TaskMenu/index";
import {TaskMenuItem} from "./components/TaskMenuItem/index";
import {TaskList} from "./components/TaskList/index";
import {TaskListItem} from "./components/TaskListItem/index";
import {TaskForm} from "./components/TaskForm/index";
import {SiteFooter} from "./components/SiteFooter/index";
import { IconPlay } from './components/Icons/IconPlay';
import { IconPause } from './components/Icons/IconPause';
import { IconCheck } from './components/Icons/IconCheck';
import { IconDeleteOutline } from './components/Icons/IconDeleteOutline';
import { IconAddCircle } from './components/Icons/IconAddCircle';
import { IconClose } from './components/Icons/IconClose';
import { IconSave } from './components/Icons/IconSave';
import {Alert} from "./components/Alert/index";
import {Activity, useActionState, useEffect, useState} from 'react';
import type {FokusMode, Task} from './types';
import {useTasks} from './hooks/useTasks';
import {getErrorMessage} from './services/api';
import {useSessions} from './hooks/useSessions';
import {playAlarm} from './utils/alarm';
import {FocusSummary} from './components/FocusSummary/index';

function formatTimer(seconds: number) {
    const date = new Date(seconds * 1000)

    return date.toLocaleTimeString('pt-BR', {
        minute: '2-digit',
        second: '2-digit',
        timeZone: 'UTC'
    })
}

const context = {
    'focus': {
        title: 'Otimize sua produtividade,',
        highlight: 'mergulhe no que importa',
        imageUrl: '/mode-1.png',
        totalSeconds: 25 * 60
    },
    'shortBreak': {
        title: 'Que tal dar uma respirada?',
        highlight: 'Faça uma pausa curta!',
        imageUrl: '/mode-2.png',
        totalSeconds: 5 * 60
    },
    'longBreak': {
        title: 'Hora de voltar à superfície.',
        highlight: 'Faça uma pausa longa.',
        imageUrl: '/mode-3.png',
        totalSeconds: 15 * 60
    }
}

function App() {
    const [mode, setMode] = useState<FokusMode>('focus')

    const [remainingSeconds, setRemainingSeconds] = useState<number>(context[mode].totalSeconds)

    const [isTimerStarted, setIsTimerStarted] = useState<boolean>(false)

    const isTimerRunning = isTimerStarted && remainingSeconds > 0

    const [isFormVisible, setIsFormVisible] = useState<boolean>(false)

    // As tarefas agora vêm da API (antes ficavam no localStorage). Ver hooks/useTasks.ts.
    const {
        tasks,
        isLoading,
        error: tasksError,
        reload,
        createTask,
        renameTask,
        toggleTaskComplete,
        deleteTask: deleteTaskById,
        clearCompletedTasks,
        clearAllTasks,
        addFocusSession,
    } = useTasks()

    const {summary, error: sessionsError, recordFocusSession} = useSessions()

    // Tarefa "em andamento": recebe o próximo pomodoro. Concluída ou removida = nenhuma selecionada.
    const [activeTaskId, setActiveTaskId] = useState<number | null>(null)
    const activeTask = tasks.find(t => t.id === activeTaskId && !t.completed)

    function selectTask(task: Task) {
        setActiveTaskId(current => current === task.id ? null : task.id)
    }

    // Ciclo terminou (00:00): para, volta ao tempo do modo, toca o aviso e, se era foco, registra na API.
    useEffect(() => {
        if (!isTimerStarted || remainingSeconds > 0) {
            return
        }
        setIsTimerStarted(false)
        setRemainingSeconds(context[mode].totalSeconds)
        playAlarm()
        if (mode === 'focus') {
            const taskId = activeTask?.id ?? null
            recordFocusSession(taskId, context.focus.totalSeconds)
                .then(ok => ok && taskId !== null && addFocusSession(taskId))
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isTimerStarted, remainingSeconds])

    const [taskToBeEdited, setTaskToBeEdited] = useState<Task | null>(null)

    // Estado do formulário de tarefa: mensagem de erro da API, texto a manter após um erro
    // e uma "key" que, ao mudar, recria o formulário com esses valores.
    const [formError, setFormError] = useState<string | null>(null)
    const [formDraft, setFormDraft] = useState<string | undefined>(undefined)
    const [formKey, setFormKey] = useState(0)

    useEffect(() => {
        if (!isTimerRunning) {
            return
        }

        const intervalId = setInterval(() => {
            setRemainingSeconds((prevState) => prevState - 1)
        }, 1000)

        return () => clearInterval(intervalId)
    }, [isTimerRunning])

    function showForm() {
        setIsFormVisible(true)
    }

    function hideForm() {
        setTaskToBeEdited(null)
        setIsFormVisible(false)
        resetForm()
    }

    // Recria o formulário (nova "key"): limpa o texto digitado e a mensagem de erro.
    function resetForm(draft?: string, error: string | null = null) {
        setFormDraft(draft)
        setFormError(error)
        setFormKey(key => key + 1)
    }

    function changeMode(newMode: FokusMode) {
        setMode(newMode)
        setRemainingSeconds(context[newMode].totalSeconds)
        setIsTimerStarted(false)
    }

    function toggleTimer() {
        setIsTimerStarted(!isTimerStarted)
    }

    // A action agora é assíncrona: espera a API salvar antes de fechar o formulário.
    // isSaving fica true enquanto a requisição está em andamento (o botão Salvar é desabilitado).
    const [, dispatchAction, isSaving] = useActionState(async (_prevState: null, formData: FormData) => {
        const title = String(formData.get('task')).trim()

        try {
            if (taskToBeEdited) {
                await renameTask(taskToBeEdited, title)
            } else {
                await createTask(title)
            }
            hideForm()
        } catch (error) {
            // Falhou (ex.: validação da API): o formulário continua aberto, com o texto e a mensagem.
            resetForm(title, getErrorMessage(error))
        }

        return null
    }, null)

    function editTask(task: Task) {
        setTaskToBeEdited(task)
        resetForm()
        showForm()
    }

    async function deleteTask() {
        if (taskToBeEdited && await deleteTaskById(taskToBeEdited.id)) {
            hideForm()
        }
    }

    return (<PageLayout mode={mode}>
            <HeaderFokus/>
            <MainContent>
                <Banner
                    title={context[mode].title}
                    highlight={context[mode].highlight}
                    imageUrl={context[mode].imageUrl}
                />
                <TimerCard>
                    <TimerTabs>
                        <TimerTab active={mode === 'focus'} onClick={() => changeMode('focus')}>
                            Foco
                        </TimerTab>
                        <TimerTab active={mode === 'shortBreak'} onClick={() => changeMode('shortBreak')}>
                            Descanso curto
                        </TimerTab>
                        <TimerTab active={mode === 'longBreak'} onClick={() => changeMode('longBreak')}>
                            Descanso longo
                        </TimerTab>
                    </TimerTabs>
                    <TimerDisplay time={formatTimer(remainingSeconds)} />
                    <FocusSummary summary={summary}/>
                    {sessionsError && <Alert>{sessionsError}</Alert>}
                    <MusicToggle/>
                    <TimerForm>
                        <Button onClick={toggleTimer}>
                            {isTimerStarted
                                ? <><IconPause /> Pausar</>
                                : <><IconPlay /> Começar</>}
                        </Button>
                    </TimerForm>
                </TimerCard>
                <TaskBoard>
                    <CurrentTask name={activeTask?.title}/>
                    <TaskBoardHeader title="Lista de tarefas:">
                        <TaskMenu>
                            <TaskMenuItem icon={<IconCheck/>} onClick={clearCompletedTasks}>
                                Limpar tarefas concluídas
                            </TaskMenuItem>
                            <TaskMenuItem icon={<IconDeleteOutline/>} onClick={clearAllTasks}>
                                Limpar todas as tarefas
                            </TaskMenuItem>
                        </TaskMenu>
                    </TaskBoardHeader>
                    {isLoading && <Alert variant="info">Carregando tarefas...</Alert>}
                    {tasksError && (
                        <Alert action={<Button variant="ghost" onClick={reload}>Tentar novamente</Button>}>
                            {tasksError}
                        </Alert>
                    )}
                    <TaskList>
                        {tasks.map((task) => (
                            <TaskListItem
                                key={task.id}
                                complete={task.completed}
                                active={task.id === activeTask?.id}
                                focusSessions={task.focusSessions}
                                onSelect={() => selectTask(task)}
                                onToggleComplete={() => toggleTaskComplete(task)}
                                onAskForEdit={() => editTask(task)}
                            >
                                {task.title}
                            </TaskListItem>
                        ))}
                    </TaskList>
                    <Activity mode={isFormVisible ? 'visible' : 'hidden'}>
                        <TaskForm
                            key={formKey}
                            label={taskToBeEdited ? 'Editando tarefa' : 'Adicionando tarefa'}
                            action={dispatchAction}
                            defaultValue={formDraft ?? taskToBeEdited?.title}
                            error={formError}
                        >
                            {taskToBeEdited && (
                                <Button variant="ghost" onClick={deleteTask}>
                                    <IconDeleteOutline/> Deletar
                                </Button>
                            )}
                            <Button variant="ghost" onClick={hideForm}>
                                <IconClose/> Cancelar
                            </Button>
                            <Button variant="dark" type="submit" disabled={isSaving}>
                                <IconSave/> {isSaving ? 'Salvando...' : 'Salvar'}
                            </Button>
                        </TaskForm>
                    </Activity>
                    {!isFormVisible && (
                        <Button variant="outline" fullWidth onClick={showForm}>
                            <IconAddCircle/> Adicionar nova tarefa
                        </Button>
                    )}
                </TaskBoard>
            </MainContent>
            <SiteFooter/>
        </PageLayout>);

}

export default App
