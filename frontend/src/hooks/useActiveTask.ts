import {useState} from 'react'

const STORAGE_KEY = 'fokus:activeTaskId'

function readStoredTaskId(): number | null {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        const id = Number(raw)
        return raw !== null && Number.isInteger(id) && id > 0 ? id : null
    } catch {
        return null
    }
}

function storeTaskId(id: number | null) {
    try {
        if (id === null) {
            localStorage.removeItem(STORAGE_KEY)
        } else {
            localStorage.setItem(STORAGE_KEY, String(id))
        }
    } catch {
        // Sem localStorage (modo privado, cota cheia): a seleção só não sobrevive ao recarregamento.
    }
}

/** Guarda o id da tarefa em andamento e o mantém no localStorage entre recarregamentos. */
export function useActiveTask() {
    const [activeTaskId, setActiveTaskId] = useState<number | null>(readStoredTaskId)

    function changeActiveTask(id: number | null) {
        setActiveTaskId(id)
        storeTaskId(id)
    }

    return {activeTaskId, changeActiveTask}
}
