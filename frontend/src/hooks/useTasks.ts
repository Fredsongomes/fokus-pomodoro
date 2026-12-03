import {useEffect, useState} from 'react'
import type {Task} from '../types'
import {taskService} from '../services/taskService'
import {getErrorMessage} from '../services/api'

export function useTasks() {
    const [tasks, setTasks] = useState<Task[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let ignore = false
        taskService.list()
            .then(data => !ignore && setTasks(data))
            .catch(e => !ignore && setError(getErrorMessage(e)))
            .finally(() => !ignore && setIsLoading(false))
        return () => {
            ignore = true
        }
    }, [])

    async function reload() {
        setIsLoading(true)
        setError(null)
        try {
            setTasks(await taskService.list())
        } catch (e) {
            setError(getErrorMessage(e))
        } finally {
            setIsLoading(false)
        }
    }

    async function createTask(title: string) {
        setError(null)
        const created = await taskService.create(title)
        setTasks(prev => [...prev, created])
    }

    async function renameTask(task: Task, title: string) {
        setError(null)
        const updated = await taskService.update({...task, title})
        setTasks(prev => prev.map(t => t.id === updated.id ? updated : t))
    }

    async function toggleTaskComplete(task: Task) {
        await runListAction(async () => {
            const updated = await taskService.update({...task, completed: !task.completed})
            setTasks(prev => prev.map(t => t.id === updated.id ? updated : t))
        })
    }

    async function deleteTask(id: number): Promise<boolean> {
        return runListAction(async () => {
            await taskService.remove(id)
            setTasks(prev => prev.filter(t => t.id !== id))
        })
    }

    async function clearCompletedTasks() {
        await runListAction(async () => {
            await taskService.removeCompleted()
            setTasks(prev => prev.filter(t => !t.completed))
        })
    }

    async function clearAllTasks() {
        await runListAction(async () => {
            await taskService.removeAll()
            setTasks([])
        })
    }

    function addFocusSession(taskId: number) {
        setTasks(prev => prev.map(t => t.id === taskId ? {...t, focusSessions: t.focusSessions + 1} : t))
    }

    async function runListAction(action: () => Promise<void>): Promise<boolean> {
        setError(null)
        try {
            await action()
            return true
        } catch (e) {
            setError(getErrorMessage(e))
            return false
        }
    }

    return {
        tasks,
        isLoading,
        error,
        reload,
        createTask,
        renameTask,
        toggleTaskComplete,
        deleteTask,
        clearCompletedTasks,
        clearAllTasks,
        addFocusSession,
    }
}
