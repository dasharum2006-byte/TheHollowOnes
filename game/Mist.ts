// Магическая дымка и дым.
//  - Тёмно-фиолетовая дымка с искорками и светящимися жилками растёт на земле перед появлением монстров.
//  - Когда монстра побеждают: вспышка и чёрный клубящийся дым (poofAt).
//  - GlowFx: неровное голубое свечение вместо ровных овалов (для монстров и аур).
// Картинки: папка mist/ из архива mist_assets.zip -> TheHollowOnes/public/images/mist/
// Это замена твоего Mist.ts целиком. Подключение в самом низу.

const DIR = "TheHollowOnes/public/images/mist/"

const COUNT = 4
const START_DELAY = 6500      // дымка появляется перед монстрами (как было)
const STAGGER = 1500          // дымки появляются по очереди
const GROW_MS = 5000          // за сколько дымка набирает силу
const DEFAULT_XS = [250, 520, 800, 1100]

const FEET_Y = 690            // линия ног монстров (MON_FEET в city.ts)
const MON_H = 162             // высота монстра (MON_H в city.ts)
const MIST_W = 290            // размер дымки на экране при полной силе
const MIST_H = 190
const MIST_FRAMES = 12
const MIST_FRAME_MS = 100     // скорость анимации дымки
const POOF_FRAMES = 10
const POOF_FRAME_MS = 60      // скорость чёрного дыма (всего ~0,6 сек)
const POOF_SIZE = 300
const AURA_FRAMES = 6
const AURA_FRAME_MS = 90

let worldXs = [...DEFAULT_XS]

const prog = Array.from({ length: COUNT }, () => signal(0))
const fading = Array.from({ length: COUNT }, () => false)   // дымка тает после победы над монстром
const poofFrame = Array.from({ length: COUNT }, () => signal(-1))
const poofX = Array.from({ length: COUNT }, () => signal(0))
const poofStart = Array.from({ length: COUNT }, () => 0)
const mistFrame = signal(0)
const auraFrame = signal(0)
let timer: ReturnType<typeof setInterval> | null = null

export const stopMist = () => {
    if (timer !== null) { clearInterval(timer); timer = null }
    prog.forEach((p) => { p.value = 0 })
    poofFrame.forEach((p) => { p.value = -1 })
    for (let i = 0; i < COUNT; i++) { fading[i] = false; poofStart[i] = 0 }
}

export const startMist = (positions: number[] = DEFAULT_XS) => {
    worldXs = positions.slice()
    stopMist()
    const t0 = Date.now()
    timer = setInterval(() => {
        const now = Date.now()
        const t = now - t0 - START_DELAY
        mistFrame.value = Math.floor((now - t0) / MIST_FRAME_MS) % MIST_FRAMES
        auraFrame.value = Math.floor((now - t0) / AURA_FRAME_MS) % AURA_FRAMES
        prog.forEach((p, i) => {
            if (fading[i]) p.value = Math.max(0, p.peek() - 0.04)
            else p.value = Math.max(0, Math.min(1, (t - i * STAGGER) / GROW_MS))
        })
        for (let i = 0; i < COUNT; i++) {
            if (poofStart[i] <= 0) continue
            const f = Math.floor((now - poofStart[i]) / POOF_FRAME_MS)
            if (f >= POOF_FRAMES) { poofFrame[i].value = -1; poofStart[i] = 0 }
            else poofFrame[i].value = f
        }
    }, 40)
}

// Монстр побеждён: вспышка и чёрный дым. worldX = x монстра в мире, slot = номер монстра (0..3).
// Дымка, из которой он появился, постепенно тает.
export const poofAt = (worldX: number, slot: number) => {
    if (slot < 0 || slot >= COUNT) return
    poofX[slot].value = worldX
    poofStart[slot] = Date.now()
    poofFrame[slot].value = 0
    fading[slot] = true
}

// ---------- ВИДЫ ----------
// Фиолетовая дымка: 12 кадров, у каждой дымки свой сдвиг по кадрам, чтобы не двигались одинаково.
const MistCluster = (i: number, camX: () => number) => {
    const k = () => prog[i].value
    const w = () => MIST_W * (0.55 + 0.45 * k())
    const h = () => MIST_H * (0.35 + 0.65 * k())
    const frames = Array.from({ length: MIST_FRAMES }, (_, f) =>
        UIImage(`${DIR}mist_${f}.png`).style({
            position: "absolute", left: 0, top: 0, width: "100%", height: "100%", objectFit: "fill",
            display: () => (mistFrame.value === (f + i * 3) % MIST_FRAMES ? "flex" : "none"),
        }),
    )
    return UIColumn(...frames).style({
        position: "absolute",
        width: () => w(),
        height: () => h(),
        left: () => (worldXs[i] ?? DEFAULT_XS[i]) - camX() - w() / 2,
        top: () => FEET_Y + 10 - h(),
        opacity: () => Math.min(1, k() * 1.6) * 0.92,
    })
}

// Чёрный дым при победе: 10 кадров, показывается один раз и исчезает
const PoofView = (i: number, camX: () => number) => {
    const frames = Array.from({ length: POOF_FRAMES }, (_, f) =>
        UIImage(`${DIR}poof_${f}.png`).style({
            position: "absolute", left: 0, top: 0, width: "100%", height: "100%", objectFit: "fill",
            display: () => (poofFrame[i].value === f ? "flex" : "none"),
        }),
    )
    return UIColumn(...frames).style({
        position: "absolute", width: POOF_SIZE, height: POOF_SIZE,
        left: () => poofX[i].value - camX() - POOF_SIZE / 2,
        top: FEET_Y - MON_H / 2 - POOF_SIZE * 0.6,
        display: () => (poofFrame[i].value >= 0 ? "flex" : "none"),
    })
}

// Неровное голубое свечение (языки энергии вместо ровного овала).
// op = функция прозрачности. dx, dy сдвигают картинку внутри родителя.
export const GlowFx = (w: number, h: number, op: () => number, dx = 0, dy = 0) =>
    UIColumn(
        ...Array.from({ length: AURA_FRAMES }, (_, f) =>
            UIImage(`${DIR}aura_${f}.png`).style({
                position: "absolute", left: 0, top: 0, width: "100%", height: "100%", objectFit: "fill",
                display: () => (auraFrame.value === f ? "flex" : "none"),
            }),
        ),
    ).style({ position: "absolute", width: w, height: h, left: dx, top: dy, opacity: op })

export const makeMist = (camX: () => number, shown: () => boolean) =>
    UIWidget(
        ...Array.from({ length: COUNT }, (_, i) => MistCluster(i, camX)),
        ...Array.from({ length: COUNT }, (_, i) => PoofView(i, camX)),
    ).style({
        top: 0, left: 0, right: 0, bottom: 0,
        display: () => (shown() ? "flex" : "none"),
    })

// ======================================================================
// ПОДКЛЮЧЕНИЕ в city.ts
//
// 1) Папка mist/ из архива -> TheHollowOnes/public/images/mist/
//
// 2) Импорт:
//      import { startMist, stopMist, makeMist, poofAt, GlowFx } from "./Mist"
//
// 3) В makeCity добавь дымку В ТОТ ЖЕ UIColumn, что и монстры (чтобы тряслась вместе с городом),
//    сразу после монстров. Тогда монстры вылезают из неё:
//      ...mons.map(MonsterView),
//      makeMist(() => camX.value, () => cityShown.value),
//    (в твоём makeCity я makeMist не нашла. Если ты вызываешь его в другом месте, оставь там.)
//
// 4) Победа над монстром, в tick(), там где ставишь mode = 4:
//      if (energy.peek() <= 0.2) { m.mode.value = 4; poofAt(m.x.peek(), mons.indexOf(m)) }
//    и в ветке mode === 4 сделай исчезновение быстрее, чтобы он пропал внутри дыма:
//      m.alpha.value = Math.max(0, m.alpha.peek() - 0.12)
//
// 5) Убрать ровные овалы у монстров и аур:
//    а) в MonsterView вместо первого UIColumn с borderRadius: MON_W / 2 поставь
//         GlowFx(MON_W * 1.5, MON_H * 1.35, () => (m.mode.value === 3
//             ? (0.2 + 0.6 * m.charge.value) * (0.6 + 0.4 * flick.value) * m.alpha.value
//             : m.charge.value * 0.3 * m.alpha.value),
//             -MON_W * 0.25, -MON_H * 0.2)
//    б) Aura замени на:
//         const Aura = (cx: () => number, feet: () => number, w: number, h: number, op: () => number) =>
//             UIColumn(GlowFx(w, h, op)).style({
//                 ...abs(w, h), left: () => cx() - w / 2 - camX.value, top: () => feet() - h,
//             })
// ======================================================================
