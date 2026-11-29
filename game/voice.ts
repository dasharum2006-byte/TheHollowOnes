// Ленивый AudioPlayer: настоящий плеер создаётся только при play() и освобождается после конца,
// чтобы на телефоне не держать десятки плееров сразу.
type Src = ConstructorParameters<typeof AudioPlayer>[0]

export class LazyAudio {
    private p: AudioPlayer | null = null
    private listeners: Array<() => void> = []
    time = 0

    constructor(private src: Src) {}

    addEventListener(_name: "completed", cb: () => void) {
        this.listeners.push(cb)
    }

    play() {
        this.release()
        const p = new AudioPlayer(this.src)
        this.p = p
        p.addEventListener("completed", () => {
            const ls = this.listeners.slice()
            if (this.p === p) this.p = null
            ls.forEach((cb) => cb())
        })
        p.time = this.time
        p.play()
    }

    stop() {
        this.release()
    }

    private release() {
        const p = this.p
        this.p = null
        if (p) p.stop()
    }
}
