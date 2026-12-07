import {Activity, useActionState, useEffect, useState} from 'react'
import {Alert} from './components/Alert'
import {Banner} from './components/Banner'
import {Button} from './components/Button'
import {CurrentTask} from './components/CurrentTask'
import {FocusSummary} from './components/FocusSummary'
import {FocusTarget} from './components/FocusTarget'
import {HeaderFokus} from './components/HeaderFokus'
import {IconAddCircle} from './components/Icons/IconAddCircle'
import {IconCheck} from './components/Icons/IconCheck'
import {IconClose} from './components/Icons/IconClose'
import {IconDeleteOutline} from './components/Icons/IconDeleteOutline'
import {IconPause} from './components/Icons/IconPause'
import {IconPlay} from './components/Icons/IconPlay'
import {IconSave} from './components/Icons/IconSave'
import {MainContent} from './components/MainContent'
import {MusicToggle} from './components/MusicToggle'
import {PageLayout} from './components/PageLayout'
import {SiteFooter} from './components/SiteFooter'
import {TaskBoard} from './components/TaskBoard'
import {TaskBoardHeader} from './components/TaskBoardHeader'
import {TaskForm} from './components/TaskForm'
import {TaskList} from './components/TaskList'
import {TaskListItem} from './components/TaskListItem'
import {TaskMenu} from './components/TaskMenu'
import {TaskMenuItem} from './components/TaskMenuItem'
import {TimerCard} from './components/TimerCard'
import {TimerDisplay} from './components/TimerDisplay'
import {TimerForm} from './components/TimerForm'
import {TimerTab} from './components/TimerTab'
import {TimerTabs} from './components/TimerTabs'
import {useActiveTask} from './hooks/useActiveTask'
import {useSessions} from './hooks/useSessions'
import {useTasks} from './hooks/useTasks'
import {getErrorMessage} from './services/api'
import type {FokusMode, Task} from './types'
import {playAlarm} from './utils/alarm'
import focusImage from './assets/images/mode-1.png'
import shortBreakImage from './assets/images/mode-2.png'
import longBreakImage from './assets/images/mode-3.png'

function formatTimer(seconds: number) {
    const date = new Date(seconds * 1000)

    return date.toLocaleTimeString('pt-BR', {
        minute: '2-digit',
        second: '2-digit',
        timeZone: 'UTC'
    })
}

type TimerModeContent = {
    title: string
    highlight: string
    imageUrl: string
    totalSeconds: number
}

const timerModes: Record<FokusMode, TimerModeContent> = {
    'focus': {
        title: 'Otimize sua produtividade,',
        highlight: 'mergulhe no que importa',
        imageUrl: focusImage,
        totalSeconds: 25 * 60
    },
    'shortBreak': {
        title: 'Que tal dar uma respirada?',
        highlight: 'Faça uma pausa curta!',
        imageUrl: shortBreakImage,
        totalSeconds: 5 * 60
    },
    'longBreak': {
        title: 'Hora de voltar à superfície.',
        highlight: 'Faça uma pausa longa.',
        imageUrl: longBreakImage,
        totalSeconds: 15 * 60
    }
}

function App() {
    const [mode, setMode] = useState<FokusMode>('focus')

    const [remainingSeconds, setRemainingSeconds] = useState<number>(timerModes[mode].totalSeconds)

    const [isTimerStarted, setIsTimerStarted] = useState<boolean>(false)

    const isTimerRunning = isTimerStarted && remainingSeconds > 0

    const [isFormVisible, setIsFormVisible] = useState<boolean>(false)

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

    const {activeTaskId, changeActiveTask} = useActiveTask()
    const activeTask = tasks.find(t => t.id === activeTaskId && !t.completed)

    // Tarefa do ciclo de foco atual, fixada ao clicar em "Começar".
    // undefined = nenhum ciclo em andamento; null = ciclo sem tarefa (a primeira escolhida passa a valer).
    const [focusCycleTaskId, setFocusCycleTaskId] = useState<number | null | undefined>(undefined)
    const isTaskLocked = typeof focusCycleTaskId === 'number'
    const currentTask = isTaskLocked ? tasks.find(t => t.id === focusCycleTaskId) : activeTask

    function selectTask(task: Task) {
        if (isTaskLocked) {
            return
        }
        const nextId = activeTaskId === task.id ? null : task.id
        changeActiveTask(nextId)
        if (focusCycleTaskId === null) {
            setFocusCycleTaskId(nextId)
        }
    }

    useEffect(() => {
        if (!isTimerStarted || remainingSeconds > 0) {
            return
        }
        setIsTimerStarted(false)
        setRemainingSeconds(timerModes[mode].totalSeconds)
        playAlarm()
        if (mode === 'focus') {
            // Se a tarefa travada foi apagada no meio do foco, o pomodoro conta só no resumo do dia.
            const lockedId = focusCycleTaskId
            const taskId = typeof lockedId === 'number' && tasks.some(t => t.id === lockedId) ? lockedId : null
            setFocusCycleTaskId(undefined)
            recordFocusSession(taskId, timerModes.focus.totalSeconds)
                .then(ok => ok && taskId !== null && addFocusSession(taskId))
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isTimerStarted, remainingSeconds])

    const [taskToBeEdited, setTaskToBeEdited] = useState<Task | null>(null)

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

    function resetForm(draft?: string, error: string | null = null) {
        setFormDraft(draft)
        setFormError(error)
        setFormKey(key => key + 1)
    }

    function changeMode(newMode: FokusMode) {
        setMode(newMode)
        setRemainingSeconds(timerModes[newMode].totalSeconds)
        setIsTimerStarted(false)
        setFocusCycleTaskId(undefined)
    }

    function toggleTimer() {
        if (!isTimerStarted && mode === 'focus' && focusCycleTaskId === undefined) {
            setFocusCycleTaskId(activeTask?.id ?? null)
        }
        setIsTimerStarted(!isTimerStarted)
    }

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
                    title={timerModes[mode].title}
                    highlight={timerModes[mode].highlight}
                    imageUrl={timerModes[mode].imageUrl}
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
                    {mode === 'focus' && <FocusTarget name={currentTask?.title}/>}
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
                    <CurrentTask name={currentTask?.title} locked={isTaskLocked}/>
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
                                active={task.id === currentTask?.id}
                                focusSessions={task.focusSessions}
                                selectionLocked={isTaskLocked}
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
