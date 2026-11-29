// Тёмно-фиолетовая дымка на земле: сначала прозрачная, потом гуще, и поднимается вверх.
// Позже в ней появятся монстры.
const COUNT = 4
const START_DELAY = 6500      // дымка появляется перед монстрами
const STAGGER = 1500          // дымки появляются по очереди
const GROW_MS = 5000          // за сколько дымка набирает силу
const RISE = 70               // на сколько px поднимается
const GROUND_Y = 640          // где дымка лежит на земле
const MIST_W = 170
const MIST_H = 64
const DEFAULT_XS = [250, 520, 800, 1100]
let worldXs = [...DEFAULT_XS]

const prog = Array.from({ length: COUNT }, () => signal(0))
let timer: ReturnType<typeof setInterval> | null = null

export const stopMist = () => {
    if (timer !== null) { clearInterval(timer); timer = null }
    prog.forEach((p) => { p.value = 0 })
}

export const startMist = (positions: number[] = DEFAULT_XS) => {
    worldXs = positions.slice()
    stopMist()
    const t0 = Date.now()
    timer = setInterval(() => {
        const t = Date.now() - t0 - START_DELAY
        prog.forEach((p, i) => {
            p.value = Math.max(0, Math.min(1, (t - i * STAGGER) / GROW_MS))
        })
    }, 40)
}

const Blob = (i: number, camX: () => number) =>
    UIColumn().style({
        position: "absolute",
        width: MIST_W,
        height: MIST_H,
        borderRadius: MIST_H / 2,
        bgColor: "#4a1d7a",
        left: () => (worldXs[i] ?? DEFAULT_XS[i]) - camX() - MIST_W / 2,
        top: () => GROUND_Y - RISE * prog[i].value,
        opacity: () => prog[i].value * 0.85,
    })

export const makeMist = (camX: () => number, shown: () => boolean) =>
    UIWidget(
        ...Array.from({ length: COUNT }, (_, i) => Blob(i, camX)),
    ).style({
        top: 0, left: 0, right: 0, bottom: 0,
        display: () => (shown() ? "flex" : "none"),
    })
