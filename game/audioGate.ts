// Глобальный "шлюз" для озвучки:
// - auto: всё играет сразу;
// - manual: play() ждёт, пока пользователь не нажмёт круглую кнопку звука.
export const audioMode = signal<"auto" | "manual">("auto")
export const audioUnlocked = signal(false)

let pendingPlay: (() => void) | null = null
let installed = false

export const installAudioGate = () => {
    if (installed) return
    installed = true
    const originalPlay = AudioPlayer.prototype.play
    AudioPlayer.prototype.play = function () {
        if (audioMode.peek() === "manual" && !audioUnlocked.peek()) {
            pendingPlay = () => originalPlay.call(this)
            return
        }
        originalPlay.call(this)
    }
}

export const unlockAudio = () => {
    audioUnlocked.value = true
    const play = pendingPlay
    pendingPlay = null
    if (play) play()
}
