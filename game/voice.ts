// Ленивый AudioPlayer: настоящий плеер создаётся только при play() и освобождается после конца,
// чтобы на телефоне не держать десятки плееров сразу.
import { playUngated } from "./audioGate"

type Src = ConstructorParameters<typeof AudioPlayer>[0]

export class LazyAudio {
    private p: AudioPlayer | null = null
    private listeners: Array<() => void> = []
    time = 0
    volume = 1
    loop = false
    ungated = false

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
        p.volume = this.volume
        p.loop = this.loop
        p.time = this.time
        if (this.ungated) playUngated(() => p.play())
        else p.play()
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
