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
        // Navegador sem áudio disponível: o ciclo termina sem o bipe.
    }
}
