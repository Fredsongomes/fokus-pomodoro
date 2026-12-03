import type {Task} from '../types'
import {request} from './api'

export const taskService = {
    list(): Promise<Task[]> {
        return request<Task[]>('/tasks')
    },

    create(title: string): Promise<Task> {
        return request<Task>('/tasks', {
            method: 'POST',
            body: JSON.stringify({title, completed: false}),
        })
    },

    update(task: Task): Promise<Task> {
        return request<Task>(`/tasks/${task.id}`, {
            method: 'PUT',
            body: JSON.stringify({title: task.title, completed: task.completed}),
        })
    },

    remove(id: number): Promise<void> {
        return request<void>(`/tasks/${id}`, {method: 'DELETE'})
    },

    removeCompleted(): Promise<void> {
        return request<void>('/tasks?completed=true', {method: 'DELETE'})
    },

    removeAll(): Promise<void> {
        return request<void>('/tasks', {method: 'DELETE'})
    },
}
