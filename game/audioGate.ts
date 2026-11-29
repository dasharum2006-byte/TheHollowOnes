// Глобальный "шлюз" для озвучки:
// - auto: всё играет сразу;
// - manual: каждый новый play() ждёт нажатия круглой кнопки звука.
// Кнопку можно нажимать сколько угодно раз — последняя озвучка перезапускается.
export const audioMode = signal<"auto" | "manual">("auto")
export const pendingAudio = signal(false)

let pendingPlay: (() => void) | null = null
let lastPlay: (() => void) | null = null
let installed = false
let bypass = false

// Музыка и звуки, которые всегда включаются сами, без круглой кнопки
export const playUngated = (fn: () => void) => {
    bypass = true
    try { fn() } finally { bypass = false }
}

export const installAudioGate = () => {
    if (installed) return
    installed = true
    const originalPlay = AudioPlayer.prototype.play
    AudioPlayer.prototype.play = function () {
        if (audioMode.peek() === "manual" && !bypass) {
            const play = () => {
                this.time = 0
                originalPlay.call(this)
            }
            pendingPlay = play
            lastPlay = play
            pendingAudio.value = true
            return
        }
        originalPlay.call(this)
    }
}

export const playPendingAudio = () => {
    const play = pendingPlay ?? lastPlay
    pendingPlay = null
    pendingAudio.value = false
    if (play) play()
}
