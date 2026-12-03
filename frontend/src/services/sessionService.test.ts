import {sessionService, toLocalIsoDate} from './sessionService'

describe('sessionService', () => {
    let fetchMock: ReturnType<typeof vi.fn>

    beforeEach(() => {
        fetchMock = vi.fn(async () => Response.json({}))
        vi.stubGlobal('fetch', fetchMock)
    })

    afterEach(() => {
        vi.unstubAllGlobals()
    })

    it('record: POST /api/sessions com a tarefa e a duração', async () => {
        await sessionService.record(3, 1500)

        const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
        expect(url).toBe('/api/sessions')
        expect(init.method).toBe('POST')
        expect(JSON.parse(String(init.body))).toEqual({taskId: 3, durationSeconds: 1500})
    })

    it('record sem tarefa envia taskId null', async () => {
        await sessionService.record(null, 1500)

        const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
        expect(JSON.parse(String(init.body))).toEqual({taskId: null, durationSeconds: 1500})
    })

    it('todaySummary: envia a data LOCAL e o fuso do navegador', async () => {
        await sessionService.todaySummary(new Date(2026, 11, 2, 23, 30))

        const [url] = fetchMock.mock.calls[0] as [string]
        const params = new URL(url, 'http://localhost').searchParams
        expect(url.startsWith('/api/sessions/summary?')).toBe(true)
        expect(params.get('date')).toBe('2026-12-02')
        expect(params.get('zone')).toBe(Intl.DateTimeFormat().resolvedOptions().timeZone)
    })
})

describe('toLocalIsoDate', () => {
    it('formata AAAA-MM-DD no horário local, com zeros à esquerda', () => {
        // 23h30 do dia 2: em UTC (toISOString) já seria dia 3 no Brasil.
        expect(toLocalIsoDate(new Date(2026, 11, 2, 23, 30))).toBe('2026-12-02')
        expect(toLocalIsoDate(new Date(2026, 0, 5))).toBe('2026-01-05')
    })
})
