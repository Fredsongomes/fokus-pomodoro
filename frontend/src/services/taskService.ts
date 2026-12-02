import type {Task} from '../types'
import {request} from './api'

/**
 * Chamadas de /api/tasks. Cada função corresponde a um endpoint do TaskController no back-end;
 * os componentes não sabem de URL nem de método HTTP, só chamam estas funções.
 */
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

    // O PUT da API substitui a tarefa inteira: sempre envia título e status.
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
