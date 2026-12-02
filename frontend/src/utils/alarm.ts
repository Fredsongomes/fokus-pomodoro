/**
 * Toca um bipe curto quando o ciclo termina, gerado pela Web Audio API (sem arquivo de áudio).
 * Em ambientes sem áudio (testes no jsdom, navegador bloqueando som) simplesmente não toca.
 */
export function playAlarm() {
    const AudioContextClass = globalThis.AudioContext
    if (!AudioContextClass) {
        return
    }
    try {
        const audio = new AudioContextClass()
        const oscillator = audio.createOscillator()
        const gain = audio.createGain()
        oscillator.type = 'sine'
        oscillator.frequency.value = 880
        gain.gain.setValueAtTime(0.2, audio.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 1.2)
        oscillator.connect(gain).connect(audio.destination)
        oscillator.start()
        oscillator.stop(audio.currentTime + 1.2)
        oscillator.onended = () => audio.close()
    } catch {
        // sem som: o aviso visual (timer resetado e contador atualizado) já basta
    }
}
