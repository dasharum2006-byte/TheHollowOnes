// Город: лента фона, здания, Ева, прохожая, землетрясение, дымка, монстры и рюкзак с чатом.
import { startMist, stopMist, poofAt } from "./Mist"
import { strangeBookShown } from "./StrangeBook"
import { startPark } from "./Park"
import { MOM_DICTIONARY } from "./config"

const SCREEN_W = 390
const SCREEN_H = 844
const GREEN = "#3ddc84"
const GREEN_SOFT = "#b8f2cf"

// ---------- МИР ----------
const Z = 1
const B_Z = 2            // здания: картинка крупнее в 2 раза
const B_DROP = 30        // здания опущены вниз (было 20 + ещё 10)
const FENCE_Z = 2.6      // забор между домами: в 2 раза крупнее прежнего (+30%)
const FENCE_LIFT = 20    // сам забор поднят на 20px вверх
const GATE_FENCE_Z = 1.3 // большой забор у книжного: +30%
const WOMAN_Z = 2        // прохожая: крупнее в 2 раза
export const B_SCALE = B_Z
export const B_DROP_PX = B_DROP
export const BASE_Y = 536
const LANE_TOP = BASE_Y - 24
const EVA_SCALE = 1.25
const EVA_W = Math.round(130 * Z * EVA_SCALE)
const EVA_H = Math.round(240 * Z * EVA_SCALE)
const EVA_MIN_FEET = 640
const EVA_MAX_FEET = SCREEN_H - 40
const EVA_WALK_RIGHT = [
    "TheHollowOnes/public/images/eva_walk/right_1.png",
    "TheHollowOnes/public/images/eva_walk/right_2.png",
    "TheHollowOnes/public/images/eva_walk/right_3.png",
    "TheHollowOnes/public/images/eva_walk/right_4.png",
    "TheHollowOnes/public/images/eva_walk/right_5.png",
    "TheHollowOnes/public/images/eva_walk/right_6.png",
    "TheHollowOnes/public/images/eva_walk/right_7.png",
    "TheHollowOnes/public/images/eva_walk/right_8.png",
]
const EVA_WALK_LEFT = [
    "TheHollowOnes/public/images/eva_walk/left_1.png",
    "TheHollowOnes/public/images/eva_walk/left_2.png",
    "TheHollowOnes/public/images/eva_walk/left_3.png",
    "TheHollowOnes/public/images/eva_walk/left_4.png",
    "TheHollowOnes/public/images/eva_walk/left_5.png",
    "TheHollowOnes/public/images/eva_walk/left_6.png",
    "TheHollowOnes/public/images/eva_walk/left_7.png",
    "TheHollowOnes/public/images/eva_walk/left_8.png",
]
const TILE_W = 1688
const BG_SCALE = 0.75
const BG_H = Math.round(SCREEN_H * BG_SCALE)
const BG_W = BG_H * 2
const BG_TOP = Math.round(LANE_TOP - 0.593 * BG_H)
const GAP = -25
const EVA_SPEED = 10
const WOMAN_SPEED = 5
const MON_SPEED = 5

type B = { src: string; w: number; h: number; dy?: number }
// dy = прозрачный запас снизу файла (gapB * h): опускает картинку, чтобы видимый низ встал на землю
const spec = (src: string, w: number, h: number, gapB: number, scale = B_Z): B =>
    ({ src, w: Math.round(w * Z * scale), h: Math.round(h * Z * scale), dy: Math.round(gapB * h * Z * scale) })
const IMG = "TheHollowOnes/public/images/"
export const BOOK_W = Math.round(468 * Z * B_Z)
export const BOOK_H = Math.round(312 * Z * B_Z)
const BUILDINGS: B[] = [
    spec("TheHollowOnes/public/images/garden.png", 1024, 341, 0.15, 1),
    spec("TheHollowOnes/public/images/clothes.png", 472, 431, 0.0459),
    spec("TheHollowOnes/public/images/cafe.png", 464, 424, 0.02),
    spec("TheHollowOnes/public/images/Grocery.png", 635, 318, 0.0237),
    spec("TheHollowOnes/public/images/home1.png", 440, 442, 0.035),
    spec("TheHollowOnes/public/images/home2.png", 454, 457, 0.0267),
    spec("TheHollowOnes/public/images/zabor.png", 150, 75, 0.02, FENCE_Z),   // забор между домами: в 2 раза крупнее
    spec("TheHollowOnes/public/images/home3.png", 511, 514, 0.0158),
    spec("TheHollowOnes/public/images/home4.png", 726, 532, 0.0176),
    { ...spec("TheHollowOnes/public/images/Pharmacy.png", 600, 300, 0.02), dy: Math.round(0.02 * 300 * Z * B_Z) + 30 },
    spec("TheHollowOnes/public/images/bookshop.png", 468, 312, 0.0029),   // книжный магазин — в самом конце города
]
const LEFTS: number[] = []
const isFenceAt = (i: number) => (BUILDINGS[i]?.src.split("/").pop() ?? "") === "zabor.png"
let cursor = 60
BUILDINGS.forEach((b, i) => {
    LEFTS.push(cursor)
    // дома, между которыми стоит забор, стоят вплотную к нему — без промежутка
    const flush = isFenceAt(i) || isFenceAt(i + 1)
    cursor += b.w + (flush ? 0 : GAP)
})
export const BOOK_LEFT = LEFTS[LEFTS.length - 1]
const GATE_X = BOOK_LEFT + BOOK_W + 80
const WORLD_W = Math.max(cursor + 200, GATE_X + 700)

const GATE_FENCE_W = Math.round(600 * GATE_FENCE_Z)   // большой забор с объявлениями у книжного
const GATE_FENCE_H = Math.round(300 * GATE_FENCE_Z)

// ---------- КАДРЫ ----------
const W_WALK = [
    "TheHollowOnes/public/images/woman_sprites/walk_1.png",
    "TheHollowOnes/public/images/woman_sprites/walk_2.png",
    "TheHollowOnes/public/images/woman_sprites/walk_3.png",
    "TheHollowOnes/public/images/woman_sprites/walk_4.png",
]
const W_IDLE = [
    "TheHollowOnes/public/images/woman_sprites/idle_1.png",
    "TheHollowOnes/public/images/woman_sprites/idle_2.png",
]
const MR_WALK = [
    "TheHollowOnes/public/images/monster_sprites/walk_1.png",
    "TheHollowOnes/public/images/monster_sprites/walk_2.png",
    "TheHollowOnes/public/images/monster_sprites/walk_3.png",
    "TheHollowOnes/public/images/monster_sprites/walk_4.png",
]
const MR_ATK = [
    "TheHollowOnes/public/images/monster_sprites/attack_1.png",
    "TheHollowOnes/public/images/monster_sprites/attack_2.png",
    "TheHollowOnes/public/images/monster_sprites/attack_3.png",
    "TheHollowOnes/public/images/monster_sprites/attack_5.png",
]
const ML_WALK = [
    "TheHollowOnes/public/images/monster_left_sprites/walk_left_1.png",
    "TheHollowOnes/public/images/monster_left_sprites/walk_left_2.png",
    "TheHollowOnes/public/images/monster_left_sprites/walk_left_3.png",
    "TheHollowOnes/public/images/monster_left_sprites/walk_left_4.png",
]
const ML_ATK = [
    "TheHollowOnes/public/images/monster_left_sprites/attack_left_1.png",
    "TheHollowOnes/public/images/monster_left_sprites/attack_left_2.png",
    "TheHollowOnes/public/images/monster_left_sprites/attack_left_3.png",
    "TheHollowOnes/public/images/monster_left_sprites/attack_left_4.png",
]

// ---------- СОСТОЯНИЕ ГОРОДА ----------
export const cityShown = signal(false)
export const camX = signal(0)
const evaX = signal(150)
const evaY = signal(700)
const evaFrame = signal(0)
const evaDir = signal(1)
const shakeX = signal(0)
const shakeY = signal(0)
const dusk = signal(0)
const gardenHint = signal(false)
const gardenUnlocked = signal(false)
let gardenHintShown = false
let gardenHintAt = 0
const flick = signal(0)
const evaEnergy = signal(1)
const womanEnergy = signal(1)
const drainEva = signal(false)
const drainWoman = signal(false)
const joyX = signal(0)
const joyY = signal(0)
const joyActive = signal(false)

const womanX = signal(-500)
const womanFrame = signal(0)
const womanIdle = signal(false)
const WOMAN_W = Math.round(136 * Z * WOMAN_Z)
const WOMAN_H = Math.round(186 * Z * WOMAN_Z)
const WOMAN_FEET = 690

const womanImage = UIImage(W_IDLE[0]).style({ width: WOMAN_W, height: WOMAN_H, objectFit: "contain" })
const womanShade = UIImage(W_IDLE[0]).style({
    position: "absolute", left: 0, top: 0, width: WOMAN_W, height: WOMAN_H,
    objectFit: "contain", tintColor: "#000000",
    opacity: () => (drainWoman.value ? 0.3 + (1 - womanEnergy.value) * 0.5 : 0),
})
;[...W_WALK, ...W_IDLE].forEach((src) => { preloadImage(src, { width: WOMAN_W, height: WOMAN_H }).catch(() => {}) })
effect(() => {
    const src = womanIdle.value ? W_IDLE[womanFrame.value % 2] : W_WALK[womanFrame.value % 4]
    womanImage.src = src
    womanShade.src = src
})

const evaImage = UIImage(EVA_WALK_RIGHT[0]).style({ width: EVA_W, height: EVA_H, objectFit: "contain" })
;[...EVA_WALK_RIGHT, ...EVA_WALK_LEFT].forEach((src) => { preloadImage(src, { width: EVA_W, height: EVA_H }).catch(() => {}) })
effect(() => {
    const frames = evaDir.value >= 0 ? EVA_WALK_RIGHT : EVA_WALK_LEFT
    evaImage.src = frames[evaFrame.value % 8] ?? frames[0]
})

// монстры: mode 0 нет, 1 появляется, 2 идёт, 3 высасывает, 4 исчезает, 5 конец
type Mon = {
    x: Signal<number>; frame: Signal<number>; mode: Signal<number>
    face: Signal<number>; alpha: Signal<number>; charge: Signal<number>
    hp: Signal<number>; flash: Signal<number>
    victim: number; spawnAt: number
}
const MON_MAX_HP = 3
const MON_XS = [BOOK_LEFT - 900, BOOK_LEFT - 450, BOOK_LEFT, BOOK_LEFT + 450]
const MON_SCALE = 3
const MON_W = Math.round(135 * Z * MON_SCALE)
const MON_H = Math.round(162 * Z * MON_SCALE)
const MON_FEET = 690
const mons: Mon[] = MON_XS.map((_, i) => ({
    x: signal(MON_XS[i]), frame: signal(0), mode: signal(0), face: signal(1),
    alpha: signal(0), charge: signal(0), hp: signal(MON_MAX_HP), flash: signal(0),
    victim: i % 2, spawnAt: 10000 + i * 1500,
}))

// ---------- УДАР МЕЧОМ ----------
// Анимации боя нет: по тапу на монстра Ева делает «хопа мечом по кругу» — вокруг неё
// раскручивается белая дуга со сверкающим мечом, а монстр получает урон и отлетает.
const slashOn = signal(false)
const slashAngle = signal(0)
const slashScale = signal(0.7)
const SLASH_MS = 260
let slashTimer: ReturnType<typeof setInterval> | null = null

const startSlash = () => {
    if (slashTimer !== null) clearInterval(slashTimer)
    const t0 = Date.now()
    slashOn.value = true
    slashAngle.value = -50
    slashScale.value = 0.72
    slashTimer = setInterval(() => {
        const p = Math.min(1, (Date.now() - t0) / SLASH_MS)
        slashAngle.value = -50 + 430 * p
        slashScale.value = 0.72 + 0.33 * p
        if (p >= 1) {
            slashOn.value = false
            if (slashTimer !== null) { clearInterval(slashTimer); slashTimer = null }
        }
    }, 16)
}

const stopSlash = () => {
    if (slashTimer !== null) { clearInterval(slashTimer); slashTimer = null }
    slashOn.value = false
}

const HIT_RANGE = 320
const monstersAlive = () => mons.some((m) => m.mode.peek() === 1 || m.mode.peek() === 2 || m.mode.peek() === 3)

// Тап по монстру: замах есть всегда, урон — если монстр в радиусе удара
const hitMonster = (m: Mon) => {
    const mode = m.mode.peek()
    if (mode !== 2 && mode !== 3) return
    startSlash()
    if (Math.abs(m.x.peek() - evaX.peek()) > HIT_RANGE) return

    m.flash.value = 1
    m.hp.value = Math.max(0, m.hp.peek() - 1)
    // отбрасываем от Евы, чтобы монстр выпустил жертву и пошёл заново
    const dir = m.x.peek() >= evaX.peek() ? 1 : -1
    m.x.value = clamp(m.x.peek() + dir * 90, 0, WORLD_W)
    m.mode.value = 2
    m.frame.value = 0

    if (m.hp.peek() <= 0) {
        m.mode.value = 4
        poofAt(m.x.peek(), mons.indexOf(m))
        // все монстры повержены — дымка уходит
        if (!monstersAlive()) {
            stopMist()
            setTimeout(() => { if (cityShown.peek()) dusk.value = Math.min(dusk.peek(), 0.15) }, 600)
        }
    }
}

let target = { x: 150, y: 700 }
let t0 = 0
let tickN = 0
let timer: ReturnType<typeof setInterval> | null = null
let stops: number[] = []
let stopIdx = 0
let idleUntil = 0
let respawnAt = 0
const evaDamaged = signal(false)
let damageTimeout: ReturnType<typeof setTimeout> | null = null

const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

function resetWoman() {
    womanX.value = -WOMAN_W
    womanIdle.value = false
    stopIdx = 0
    respawnAt = 0
    stops = Math.random() < 0.5
        ? [rnd(WORLD_W * 0.2, WORLD_W * 0.8)]
        : [rnd(WORLD_W * 0.15, WORLD_W * 0.4), rnd(WORLD_W * 0.55, WORLD_W * 0.85)]
}

function tick() {
    const now = Date.now()
    const t = now - t0
    tickN++
    flick.value = 0.5 + 0.5 * Math.sin(t / 60)

    // землетрясение и сумерки начинаются только после покупки книги
    const eventAge = fairyBought.peek() && boughtAt > 0 ? now - boughtAt : -1
    if (eventAge >= 3000) dusk.value = Math.min(1, (eventAge - 3000) / 2000)
    if (eventAge >= 3000 && eventAge < 7000) {
        const a = 6 * (1 - (eventAge - 3000) / 4000)
        shakeX.value = (Math.random() - 0.5) * 2 * a
        shakeY.value = (Math.random() - 0.5) * a
    } else if (shakeX.peek() !== 0 || shakeY.peek() !== 0) {
        shakeX.value = 0
        shakeY.value = 0
    }

    // Ева: джойстик или точка касания
    const dx = target.x - evaX.peek()
    const dy = target.y - evaY.peek()
    const d = Math.sqrt(dx * dx + dy * dy)
    if (joyActive.peek()) {
        target = { x: evaX.peek(), y: evaY.peek() }
        const jx = joyX.peek()
        const jy = joyY.peek()
        if (Math.abs(jx) > 0.02 || Math.abs(jy) > 0.02) {
            if (Math.abs(jx) > 0.05) evaDir.value = jx >= 0 ? 1 : -1
            evaX.value = clamp(evaX.peek() + jx * EVA_SPEED, EVA_W / 2, WORLD_W - EVA_W / 2)
            evaY.value = clamp(evaY.peek() + jy * EVA_SPEED, EVA_MIN_FEET, EVA_MAX_FEET)
            if (tickN % 4 === 0) evaFrame.value = (evaFrame.value + 1) % 8
            target = { x: evaX.peek(), y: evaY.peek() }
        } else {
            evaFrame.value = 0
        }
    } else if (d > 6) {
        if (Math.abs(dx) > 0.5) evaDir.value = dx >= 0 ? 1 : -1
        evaX.value = clamp(evaX.peek() + (dx / d) * EVA_SPEED, EVA_W / 2, WORLD_W - EVA_W / 2)
        evaY.value = clamp(evaY.peek() + (dy / d) * 6, EVA_MIN_FEET, EVA_MAX_FEET)
        if (tickN % 4 === 0) evaFrame.value = (evaFrame.value + 1) % 8
    } else {
        evaFrame.value = 0
    }
    camX.value = clamp(evaX.peek() - SCREEN_W * 0.35, 0, WORLD_W - SCREEN_W)

    // сквозь прохожую не проходим: узкие хитбоксы у ног и только когда стоим на её линии,
    // иначе её огромный спрайт превращается в невидимую стену через всю улицу
    const DEPTH = 46          // насколько близко по глубине должны стоять
    const EVA_HALF = 24 * EVA_SCALE       // полуширина Евы у ног
    const WOMAN_HALF = 40     // полуширина прохожей у ног
    if (Math.abs(evaY.peek() - WOMAN_FEET) < DEPTH) {
        const ex = evaX.peek()
        const wx = womanX.peek() + WOMAN_W / 2
        const overlap = EVA_HALF + WOMAN_HALF - Math.abs(ex - wx)
        if (overlap > 0) {
            // выталкиваем с силой, пропорциональной глубине проникновения
            const dir = ex <= wx ? -1 : 1
            const pushForce = Math.min(overlap, EVA_SPEED)
            evaX.value = clamp(ex + dir * pushForce, EVA_W / 2, WORLD_W - EVA_W / 2)
        }
    }

    // прохожая
    if (drainWoman.peek()) {
        womanIdle.value = false
        womanFrame.value = 0
    }
    if (respawnAt > 0) {
        if (now >= respawnAt) resetWoman()
    } else if (womanIdle.peek()) {
        if (tickN % 8 === 0) womanFrame.value = (womanFrame.peek() + 1) % 2
        if (now >= idleUntil) { womanIdle.value = false; womanFrame.value = 0 }
    } else if (!drainWoman.peek()) {
        womanX.value += WOMAN_SPEED
        if (tickN % 4 === 0) womanFrame.value = (womanFrame.peek() + 1) % 4
        if (stopIdx < stops.length && womanX.peek() >= stops[stopIdx]) {
            womanIdle.value = true
            womanFrame.value = 0
            idleUntil = now + rnd(1500, 3000)
            stopIdx++
        }
        if (womanX.peek() > WORLD_W) { womanX.value = -500; respawnAt = now + rnd(2000, 5000) }
    }

    // монстры
    let dEva = false
    let dWoman = false
    for (const m of mons) {
        if (m.flash.peek() > 0) m.flash.value = Math.max(0, m.flash.peek() - 0.08)
        const mode = m.mode.peek()
        if (mode === 0) {
            if (fairyBought.peek() && boughtAt > 0 && now - boughtAt >= 8000 + (m.spawnAt - 10000)) { m.mode.value = 1; m.alpha.value = 0 }
            continue
        }
        if (mode === 5) continue
        if (mode === 1) {
            m.alpha.value = Math.min(1, m.alpha.peek() + 0.03)
            if (m.alpha.peek() >= 1) m.mode.value = 2
            continue
        }
        if (mode === 4) {
            m.alpha.value = Math.max(0, m.alpha.peek() - 0.12)
            if (m.alpha.peek() <= 0) m.mode.value = 5
            continue
        }
        const vx = m.victim === 1 ? evaX.peek() : womanX.peek() + WOMAN_W / 2
        const vdx = vx - m.x.peek()
        m.face.value = vdx >= 0 ? 1 : -1
        if (mode === 2) {
            if (tickN % 4 === 0) m.frame.value = (m.frame.peek() + 1) % 4
            if (Math.abs(vdx) < MON_W * 0.7) { m.mode.value = 3; m.frame.value = 0 }
            else m.x.value += Math.sign(vdx) * MON_SPEED
        } else {
            if (Math.abs(vdx) > 160) { m.mode.value = 2; continue }
            if (tickN % 5 === 0) m.frame.value = (m.frame.peek() + 1) % 4
            const energy = m.victim === 1 ? evaEnergy : womanEnergy
            energy.value = Math.max(0.2, energy.peek() - 0.0025)
            m.charge.value = Math.min(1, m.charge.peek() + 0.0031)
            if (m.victim === 1) dEva = true; else dWoman = true
            if (energy.peek() <= 0.2) { m.mode.value = 4; poofAt(m.x.peek(), mons.indexOf(m)) }
        }
    }
    drainEva.value = dEva
    drainWoman.value = dWoman
    if (dEva && !evaDamaged.peek()) {
        evaDamaged.value = true
        if (damageTimeout) clearTimeout(damageTimeout)
        damageTimeout = setTimeout(() => {
            evaDamaged.value = false
        }, 10000)
    }
    if (!dEva && evaEnergy.peek() < 1 && !evaDamaged.peek()) evaEnergy.value = Math.min(1, evaEnergy.peek() + 0.004)
    if (!dWoman && womanEnergy.peek() < 1) womanEnergy.value = Math.min(1, womanEnergy.peek() + 0.004)
}

// Монстры и дымка начинаются только после покупки книги Fairy Tale
const fairyBought = signal(false).stored("hollow-fairy-bought")
let boughtAt = 0
export const buyFairyTale = () => {
    if (fairyBought.peek()) return
    fairyBought.value = true
}

export const startMonsterEvent = () => {
    if (!fairyBought.peek()) return
    boughtAt = Date.now()
    for (const m of mons) {
        m.mode.value = 0
        m.x.value = MON_XS[mons.indexOf(m)]
        m.charge.value = 0
        m.alpha.value = 0
        m.frame.value = 0
        m.hp.value = MON_MAX_HP
        m.flash.value = 0
    }
    dusk.value = 0
    shakeX.value = 0
    shakeY.value = 0
    startMist(MON_XS)
}

export const stopCity = () => {
    if (timer !== null) { clearInterval(timer); timer = null }
    if (damageTimeout) { clearTimeout(damageTimeout); damageTimeout = null }
    stopSlash()
    stopMist()
    stopBackpack()
    cityShown.value = false
}

export const startCity = () => {
    if (timer !== null) clearInterval(timer)
    if (damageTimeout) { clearTimeout(damageTimeout); damageTimeout = null }
    evaDamaged.value = false
    stopMist()
    cityShown.value = true
    t0 = Date.now()
    tickN = 0
    target = { x: 150, y: 700 }
    evaX.value = 150
    evaY.value = 700
    camX.value = 0
    dusk.value = 0
    shakeX.value = 0
    shakeY.value = 0
    evaEnergy.value = 1
    womanEnergy.value = 1
    for (const m of mons) {
        m.mode.value = 0; m.x.value = MON_XS[mons.indexOf(m)]; m.charge.value = 0
        m.alpha.value = 0; m.frame.value = 0; m.hp.value = MON_MAX_HP; m.flash.value = 0
    }
    resetWoman()
    if (fairyBought.peek()) startMonsterEvent()
    if (!phoneSeen.peek()) startBackpackHint()
    timer = setInterval(tick, 40)
}

// ---------- ВИДЫ ГОРОДА ----------
const abs = (w: number, h: number) => ({ position: "absolute" as const, width: w, height: h })

const BOTTOM_GAP: Record<string, number> = {
    "clothes.png": 24 / 1199,
    "cafe.png": 21 / 1199,
    "Grocery.png": 14 / 887,
    "home1.png": 33 / 1199,
    "home2.png": 28 / 1199,
    "home3.png": 0,
    "home4.png": 14 / 1024,
    "Cartoon.png": 0,
    "zabor.png": 16 / 887,
    "Pharmacy.png": 0,
    "bookshop.png": 0,
}
const Building = (b: B, i: number) => {
    const file = b.src.split("/").pop() ?? ""
    const trim = (BOTTOM_GAP[file] ?? 0) * b.h
    const isFence = file === "Cartoon.png"
    const lift = file === "zabor.png" ? FENCE_LIFT : 0
    const left = isFence ? LEFTS[i] - GAP : LEFTS[i]
    const width = isFence ? b.w + GAP * 2 : b.w
    return UIImage(b.src).style({
        position: "absolute", width, height: b.h,
        left: () => left - camX.value,
        top: BASE_Y + B_DROP - b.h + trim + (b.dy ?? 0) - lift,
        objectFit: isFence ? "cover" : ["clothes.png", "cafe.png", "home1.png", "home2.png", "home3.png", "home4.png"].includes(file) ? "fill" : "contain",
    })
}

const Tile = (i: number) =>
    UIImage("TheHollowOnes/public/images/citybackground.png").style({
        ...abs(BG_W, BG_H), left: () => i * BG_W - camX.value, top: BG_TOP, objectFit: "cover",
    })

const Shadow = (cx: () => number, feet: () => number, w: number, energy: () => number) =>
    UIColumn().style({
        ...abs(w, 24), borderRadius: 12, bgColor: "#000000",
        left: () => cx() - w / 2 - camX.value, top: () => feet() - 12,
        opacity: () => (1 - energy()) * 0.7,
    })

const Aura = (cx: () => number, feet: () => number, w: number, h: number, op: () => number) =>
    UIColumn().style({
        ...abs(w, h), borderRadius: w / 2, bgColor: "#3ec5ff",
        left: () => cx() - w / 2 - camX.value, top: () => feet() - h,
        opacity: op,
    })

const EvaView = () =>
    UIColumn(evaImage).style({
        ...abs(EVA_W, EVA_H),
        left: () => evaX.value - EVA_W / 2 - camX.value, top: () => evaY.value - EVA_H,
        zIndex: 10,
    })

const WomanView = () =>
    UIColumn(womanImage, womanShade).style({
        ...abs(WOMAN_W, WOMAN_H),
        left: () => womanX.value - camX.value, top: WOMAN_FEET - WOMAN_H,
    })

const MonsterView = (m: Mon) => {
    const left = () => m.x.value - MON_W / 2 - camX.value
    return UIColumn(
        // голубое свечение монстра: мерцает при высасывании, густеет с зарядом
        UIColumn().style({
            ...abs(MON_W, MON_H), borderRadius: MON_W / 2, bgColor: "#3ec5ff",
            opacity: () => (m.mode.value === 3
                ? (0.15 + 0.5 * m.charge.value) * (0.6 + 0.4 * flick.value) * m.alpha.value
                : m.charge.value * 0.3 * m.alpha.value),
        }),
        UIColumn(() => {
            const attack = m.mode.value === 3
            const right = m.face.value >= 0
            const list = attack ? (right ? MR_ATK : ML_ATK) : (right ? MR_WALK : ML_WALK)
            return [UIImage(list[m.frame.value % 4]).style({ width: MON_W, height: MON_H, objectFit: "contain" })]
        }).style({ ...abs(MON_W, MON_H), left: 0, top: 0, opacity: () => m.alpha.value * (1 - 0.55 * m.flash.value) }),
    ).style({
        ...abs(MON_W, MON_H), left, top: MON_FEET - MON_H,
        display: () => (m.mode.value === 0 || m.mode.value === 5 ? "none" : "flex"),
    })
}

// ---------- МЕЧ: «хопа по кругу» ----------
// Анимации боя нет: по тапу на монстра вокруг Евы проходит дуга удара с мечом.
const SLASH_SIZE = 230
const SlashView = () =>
    UIColumn(
        UIImage("TheHollowOnes/public/images/slash_arc.png").style({
            position: "absolute", left: 0, top: 0, width: SLASH_SIZE, height: SLASH_SIZE,
            objectFit: "contain",
        }),
        UIImage("TheHollowOnes/public/images/sword.png").style({
            position: "absolute", width: 58, height: 58,
            left: SLASH_SIZE / 2 - 29, top: 6,
            transform: "rotate(-10deg)",
        }),
    ).style({
        ...abs(SLASH_SIZE, SLASH_SIZE),
        left: () => evaX.value - SLASH_SIZE / 2 - camX.value,
        top: () => evaY.value - EVA_H * 0.5 - SLASH_SIZE / 2,
        transform: () => `rotate(${slashAngle.value}deg) scale(${slashScale.value})`,
        transformOrigin: "50% 50%",
        display: () => (slashOn.value ? "flex" : "none"),
        zIndex: 12,
    })

// Слой поверх мира (но под джойстиком): тап по монстру = удар
const MonsterHit = (m: Mon) =>
    UIButton()
        .named(`monster-hit-${mons.indexOf(m)}`)
        .style({
            position: "absolute",
            left: () => m.x.value - MON_W / 2 - camX.value,
            top: MON_FEET - MON_H,
            width: MON_W, height: MON_H,
            display: () => (m.mode.value === 2 || m.mode.value === 3 ? "flex" : "none"),
        })
        .onClick(() => hitMonster(m))

// ---------- РЮКЗАК ----------
const BACKPACK_IMAGE: string | null = null
const PHONE_IMAGE: string | null = null
const MOM_MESSAGES = [
    "Eva, please go to the bookstore and buy some fairy tales for children.",
    "Your cousin's birthday is coming up soon. We'll give him a book and a toy!",
]
const PHONE_AUDIO = new AudioPlayer(asset("/audio/phone_notification.wav"))
const MSG_DELAYS = [700, 2000]
const hintBlink = signal(false)
const invOpen = signal(false)
const chatOpen = signal(false)
export const cityUiOpen = computed(() => invOpen.value || chatOpen.value)
const phoneBlink = signal(false)
const msgCount = signal(0)
const evaReply = signal("")
export const bookQuestActive = signal(false)

export type OwnedBook = "fairyTales" | "legends"
export const ownedBooks = signal<OwnedBook[]>([]).stored("hollow-owned-books")
export const addBook = (book: OwnedBook) => {
    const next = new Set(ownedBooks.peek())
    next.add(book)
    ownedBooks.value = [...next]
}

const msgTip = signal("")
const msgTipText = signal("")
const msgMatchers = new Map<Record<string, string>, RegExp>()
const msgEsc = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
const msgRe = (dict: Record<string, string>) => {
    let re = msgMatchers.get(dict)
    if (!re) {
        const phrases = Object.keys(dict).sort((a, b) => b.length - a.length)
        re = new RegExp("\\b(" + phrases.map(msgEsc).join("|") + ")\\b", "gi")
        msgMatchers.set(dict, re)
    }
    return re
}
const msgLookup = (dict: Record<string, string>, s: string) => {
    const k = Object.keys(dict).find((x) => x.toLowerCase() === s.toLowerCase())
    return k ? dict[k] : ""
}
const clearMsgTip = () => {
    msgTip.value = ""
    msgTipText.value = ""
}
const MessageText = (text: string, idx: number) => {
    const lines: UITextPart[] = []
    text.split(msgRe(MOM_DICTIONARY)).forEach((part, i) => {
        if (!part) return
        if (i % 2 === 1) {
            const tr = msgLookup(MOM_DICTIONARY, part)
            const id = `${idx}-${i}`
            lines.push(
                UIText(part)
                    .style({
                        textDecoration: "underline",
                        color: () => (msgTip.value === id ? "#8a4fff" : "#333333"),
                    })
                    .onClick(() => {
                        if (msgTip.value === id) { clearMsgTip(); return }
                        msgTip.value = id
                        msgTipText.value = tr
                        setTimeout(() => { if (msgTip.value === id) clearMsgTip() }, 2500)
                    }),
            )
        } else {
            lines.push(part)
        }
    })
    return UIText(lines).style({ fontSize: 15, lineHeight: 20, color: "#000000", width: "100%", textWrap: "pretty" })
}

const phoneSeen = signal(false).stored("hollow-phone-seen")
let hintTimeout: ReturnType<typeof setTimeout> | null = null
let hintBlinkTimer: ReturnType<typeof setInterval> | null = null
let hintEndTimeout: ReturnType<typeof setTimeout> | null = null
let phoneTimer: ReturnType<typeof setInterval> | null = null
let msgTimeouts: ReturnType<typeof setTimeout>[] = []

const stopHint = () => {
    if (hintTimeout !== null) { clearTimeout(hintTimeout); hintTimeout = null }
    if (hintBlinkTimer !== null) { clearInterval(hintBlinkTimer); hintBlinkTimer = null }
    if (hintEndTimeout !== null) { clearTimeout(hintEndTimeout); hintEndTimeout = null }
    hintBlink.value = false
}

export const startBackpackHint = () => {
    stopBackpack()
    hintTimeout = setTimeout(() => {
        hintBlinkTimer = setInterval(() => { hintBlink.value = !hintBlink.peek() }, 300)
        hintEndTimeout = setTimeout(() => {
            if (hintBlinkTimer !== null) { clearInterval(hintBlinkTimer); hintBlinkTimer = null }
            hintBlink.value = false
        }, 2000)
    }, 3000)
}

export function stopBackpack() {
    stopHint()
    stopPhoneBlink()
    msgTimeouts.forEach(clearTimeout)
    msgTimeouts = []
    invOpen.value = false
    chatOpen.value = false
    msgCount.value = 0
}

const startPhoneBlink = () => {
    stopPhoneBlink()
    if (phoneSeen.peek()) return
    PHONE_AUDIO.play()
    phoneBlink.value = true
    phoneTimer = setInterval(() => { phoneBlink.value = !phoneBlink.peek() }, 450)
}

function stopPhoneBlink() {
    if (phoneTimer !== null) { clearInterval(phoneTimer); phoneTimer = null }
    phoneBlink.value = false
}

const openInventory = () => { stopHint(); invOpen.value = true; startPhoneBlink() }
const closeInventory = () => { stopPhoneBlink(); invOpen.value = false }

const openChat = () => {
    clearMsgTip()
    stopPhoneBlink()
    chatOpen.value = true
    msgTimeouts.forEach(clearTimeout)
    msgTimeouts = []
    if (phoneSeen.peek()) { msgCount.value = MOM_MESSAGES.length; return }
    msgCount.value = 0
    MOM_MESSAGES.forEach((_, i) => {
        msgTimeouts.push(setTimeout(() => {
            msgCount.value = i + 1
            if (i === MOM_MESSAGES.length - 1) { phoneSeen.value = true; bookQuestActive.value = true }
        }, MSG_DELAYS[i] ?? (i + 1) * 1200))
    })
}

const closeChat = () => {
    clearMsgTip()
    msgTimeouts.forEach(clearTimeout)
    msgTimeouts = []
    chatOpen.value = false
    if (!phoneSeen.peek()) startPhoneBlink()
}

const icon = (src: SvgSource, size: number, color: string) =>
    UIImage(src).style({ width: size, height: size, tintColor: color })

const BackpackButton = () =>
    UIButton(
        BACKPACK_IMAGE
            ? UIImage(BACKPACK_IMAGE).style({ width: 30, height: 30, objectFit: "contain" })
            : icon(assetIcon("tabler:backpack"), 30, "#2b2b33"),
    )
        .named("backpack-button")
        .style({
            position: "absolute", top: 50, right: 16, width: 54, height: 54, borderRadius: 27,
            justifyContent: "center", alignItems: "center",
            bgColor: () => (hintBlink.value || phoneBlink.value ? GREEN : "#ffffffe6"),
            $pressed: { opacity: 0.8 },
        })
        .onClick(openInventory)

const BackButton = (name: string, onBack: () => void, color = "#2b2b33", label = "Назад") =>
    UIButton(
        UIRow(
            icon(assetIcon("tabler:arrow-left"), 24, color),
            UIText(label).style({ color, fontSize: 17, fontWeight: 700 }),
        ).style({ gap: 6, alignItems: "center" }),
    )
        .named(name)
        .style({ position: "absolute", top: 50, left: 16, height: 40, zIndex: 10, $pressed: { opacity: 0.6 } })
        .onClick(onBack)

const SLOT = 104
const BOOK_ICONS: Record<OwnedBook, string> = {
    fairyTales: "TheHollowOnes/public/images/FairyTales.png",
    legends: "TheHollowOnes/public/images/book_fall_frames/book_12.png",
}
const Slot = (i: number) => {
    const isPhone = i === 0
    const book: OwnedBook | null = i === 1 ? "fairyTales" : i === 2 ? "legends" : null
    const base = UIColumn(() => {
        if (isPhone) {
            return [PHONE_IMAGE
                ? UIImage(PHONE_IMAGE).style({ width: 60, height: 60, objectFit: "contain" })
                : icon(assetIcon("tabler:device-mobile"), 56, "#2b2b33")]
        }
        if (book && ownedBooks.value.includes(book)) {
            return [UIImage(BOOK_ICONS[book]).style({ width: 72, height: 92, objectFit: "contain" })]
        }
        return []
    }).style({
        width: SLOT, height: SLOT, borderRadius: 18, justifyContent: "center", alignItems: "center",
        bgColor: () => (isPhone && phoneBlink.value ? GREEN_SOFT : "#eeeef3"),
    })
    if (isPhone) return UIButton(base).named("slot-phone").style({ width: SLOT, height: SLOT, $pressed: { opacity: 0.8 } }).onClick(openChat)
    if (book === "legends") {
        // кнопка создаётся всегда: проверка наличия книги — в обработчике, иначе слот
        // остаётся некликабельным, если книгу получили уже после сборки рюкзака
        return UIButton(base).named("slot-legends").style({ width: SLOT, height: SLOT, $pressed: { opacity: 0.8 } })
            .onClick(() => { if (ownedBooks.value.includes("legends")) strangeBookShown.value = true })
    }
    return base
}

const SlotRow = (a: number, b: number, c: number) => UIRow(Slot(a), Slot(b), Slot(c)).style({ gap: 14, width: "100%", justifyContent: "space-evenly" })

const makeInventory = () =>
    UIColumn(
        UIButton().style({ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }),
        BackButton("inventory-back", closeInventory, "#2b2b33", "Город"),
        UIText("Рюкзак").style({
            position: "absolute", top: 56, left: 0, right: 0, textAlign: "center",
            color: "#2b2b33", fontSize: 20, fontWeight: 700,
        }),
        UIColumn(SlotRow(0, 1, 2), SlotRow(3, 4, 5)).style({
            position: "absolute", left: 0, right: 0, top: 130, gap: 14, alignItems: "center",
        }),
    ).style({
        position: "absolute", top: 0, left: 0, right: 0, bottom: 0, bgColor: "#ffffff",
        display: () => (invOpen.value ? "flex" : "none"),
    })

const Bubble = (text: string, idx: number) =>
    UIRow(
        UIColumn(MessageText(text, idx))
            .style({ width: 270, p: 10, bgColor: "#ffffff", borderRadius: 14 }),
    ).style({
        justifyContent: "flex-start",
        display: () => (msgCount.value > idx ? "flex" : "none"),
    })

const makeChat = () =>
    UIColumn(
        UIButton().style({ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }),
        UIColumn().style({ position: "absolute", left: 0, top: 0, right: 0, height: 110, bgColor: "#527da3" }),
        BackButton("chat-back", closeChat, "#ffffff"),
        UIRow(
            UIColumn(
                UIText("Mom").style({ color: "#ffffff", fontSize: 17, fontWeight: 700 }),
                UIText(() => (msgCount.value < MOM_MESSAGES.length ? "typing…" : "online")).style({ color: "#d6e4f0", fontSize: 12 }),
            ).style({ gap: 2 }),
            UIColumn(UIText("M").style({ color: "#ffffff", fontSize: 20, fontWeight: 700, textAlign: "center" }))
                .style({ width: 40, height: 40, borderRadius: 20, bgColor: "#e67a9b", justifyContent: "center", alignItems: "center" }),
        ).style({ position: "absolute", top: 50, right: 20, gap: 10, alignItems: "center" }),
        UIColumn(
            ...MOM_MESSAGES.map((t, i) => Bubble(t, i)),
            UIRow(
                UIColumn(UIText(() => evaReply.value).style({ color: "#000000", fontSize: 15, lineHeight: 20 }))
                    .style({ width: 200, p: 10, bgColor: "#d9f7c4", borderRadius: 14 }),
            ).style({ justifyContent: "flex-end", display: () => (evaReply.value ? "flex" : "none") }),
        ).style({
            position: "absolute", left: 12, right: 12, top: 130, gap: 8,
        }),
        UIRow(
            UIButton(UIText("👍").style({ color: "#1f1f22", fontSize: 22, fontWeight: 700, textAlign: "center" }))
                .style({ width: 84, height: 44, borderRadius: 22, bgColor: "#ffffff", justifyContent: "center", alignItems: "center", $pressed: { opacity: 0.7 } })
                .onClick(() => { evaReply.value = "👍" }),
            UIButton(UIText("OK").style({ color: "#1f1f22", fontSize: 18, fontWeight: 700, textAlign: "center" }))
                .style({ width: 84, height: 44, borderRadius: 22, bgColor: "#ffffff", justifyContent: "center", alignItems: "center", $pressed: { opacity: 0.7 } })
                .onClick(() => { evaReply.value = "OK" }),
            UIButton(UIText("😐").style({ color: "#1f1f22", fontSize: 22, fontWeight: 700, textAlign: "center" }))
                .style({ width: 84, height: 44, borderRadius: 22, bgColor: "#ffffff", justifyContent: "center", alignItems: "center", $pressed: { opacity: 0.7 } })
                .onClick(() => { evaReply.value = "😐" }),
        ).style({
            position: "absolute", left: 0, right: 0, bottom: 32, gap: 10, justifyContent: "center", zIndex: 15,
            display: () => (chatOpen.value && msgCount.value >= MOM_MESSAGES.length && !evaReply.value ? "flex" : "none"),
        }),
        UIText(() => msgTipText.value).style({
            position: "absolute", left: 24, right: 24, bottom: 90,
            textAlign: "center", color: "#8a4fff", fontSize: 16, fontWeight: 700,
            bgColor: "#ffffffe8", borderRadius: 8, py: 8, px: 10,
            display: () => (msgTipText.value ? "flex" : "none"), zIndex: 20,
        }).onClick(clearMsgTip),
    ).style({
        position: "absolute", top: 0, left: 0, right: 0, bottom: 0, bgColor: "#dde6ee",
        display: () => (chatOpen.value ? "flex" : "none"),
    })

const makeBackpack = () =>
    UIColumn(BackpackButton(), makeInventory(), makeChat())
        .style({ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, overflow: "visible" })

// ---------- СТРАНИЦА ГОРОДА ----------
export const makeCity = () =>
    UIWidget(
        UIColumn(
            UIColumn().style({ position: "absolute", top: 0, left: 0, right: 0, height: BG_TOP, bgColor: "#a1beea" }),
            UIColumn().style({ position: "absolute", top: BG_TOP + BG_H, left: 0, right: 0, bottom: 0, bgColor: "#444452" }),
            ...Array.from({ length: Math.ceil(WORLD_W / BG_W) + 2 }, (_, i) => Tile(i)),
            ...BUILDINGS.map(Building),
            UIImage("TheHollowOnes/public/images/zabor.png").style({
                position: "absolute", left: () => GATE_X - camX.value, top: BASE_Y - GATE_FENCE_H,
                width: GATE_FENCE_W, height: GATE_FENCE_H, objectFit: "cover",
            }),
            Shadow(() => evaX.value, () => evaY.value, 140, () => evaEnergy.value),
            Shadow(() => womanX.value + WOMAN_W / 2, () => WOMAN_FEET, 220, () => womanEnergy.value),
            WomanView(),
            ...mons.map(MonsterView),
            EvaView(),
            Aura(() => evaX.value, () => evaY.value, 150, 260,
                () => (drainEva.value ? 0.4 * evaEnergy.value * (0.6 + 0.4 * flick.value) : 0)),
            Aura(() => womanX.value + WOMAN_W / 2, () => WOMAN_FEET, 100, 150,
                () => (drainWoman.value ? 0.4 * womanEnergy.value * (0.6 + 0.4 * flick.value) : 0)),
            SlashView(),
        ).style({ ...abs(SCREEN_W, SCREEN_H), left: () => shakeX.value, top: () => shakeY.value }),
        UIColumn().style({ ...abs(SCREEN_W, SCREEN_H), left: 0, top: 0, bgColor: "#2b0d4d", opacity: () => dusk.value * 0.55 }),
        UIColumn().style({
            ...abs(SCREEN_W, SCREEN_H), left: 0, top: 0, bgColor: "#808080",
            opacity: () => (evaDamaged.value ? 0.5 : 0),
            transition: "opacity 0.5s",
        }),
        UIButton().style({ ...abs(SCREEN_W, SCREEN_H), left: 0, top: 0 }).named("city-touch").onTouchStart(ev => {
            const go = (x: number, y: number) => { target = { x: x + camX.peek(), y } }
            go(ev.clientX, ev.clientY)
            ev.track({ onMove: p => go(p.clientX, p.clientY) })
        }),
        // клики по монстрам — поверх тап-слоя города, под джойстиком
        UIColumn(...mons.map(MonsterHit)).style({
            ...abs(SCREEN_W, SCREEN_H), left: 0, top: 0, zIndex: 5,
            display: () => (cityShown.value && !cityUiOpen.value ? "flex" : "none"),
        }),
        UIColumn(
            UIColumn().style({
                position: "absolute",
                left: () => 28 + joyX.value * 28,
                top: () => 28 + joyY.value * 28,
                width: 40, height: 40, borderRadius: 20, bgColor: "#ffffffdd",
            }),
        ).style({
            position: "absolute", right: 20, bottom: 20, width: 96, height: 96, borderRadius: 48,
            border: "2px solid #ffffffaa", bgColor: "#ffffff55", zIndex: 20,
            display: () => (cityShown.value && !cityUiOpen.value ? "flex" : "none"),
        }),
        UIButton()
            .named("city-joystick")
            .style({
                position: "absolute", right: 20, bottom: 20, width: 96, height: 96, borderRadius: 48,
                zIndex: 21, display: () => (cityShown.value && !cityUiOpen.value ? "flex" : "none"),
            })
            .onTouchStart((ev) => {
                const update = (x: number, y: number) => {
                    const cx = SCREEN_W - 20 - 48
                    const cy = SCREEN_H - 20 - 48
                    let dx = x - cx
                    let dy = y - cy
                    const len = Math.sqrt(dx * dx + dy * dy)
                    const max = 28
                    if (len > max) { dx = (dx / len) * max; dy = (dy / len) * max }
                    joyX.value = dx / max
                    joyY.value = dy / max
                    joyActive.value = true
                }
                update(ev.clientX, ev.clientY)
                ev.track({
                    onMove: (p) => update(p.clientX, p.clientY),
                    onEnd: () => { joyX.value = 0; joyY.value = 0; joyActive.value = false },
                    onCancel: () => { joyX.value = 0; joyY.value = 0; joyActive.value = false },
                })
            }),
        UIButton(UIText("PARK").style({ color: "#ffffff", fontSize: 15, fontWeight: 700 }))
            .named("park-gate")
            .style({
                position: "absolute", left: () => GATE_X + Math.round(245 * GATE_FENCE_Z) - camX.value, top: BASE_Y - Math.round(215 * GATE_FENCE_Z),
                width: 110, height: 52, borderRadius: 8, zIndex: 20,
                bgColor: "#7a4b2a", border: "3px solid #d9a066", $pressed: { opacity: 0.65 },
            })
            .onClick(() => startPark()),
        makeBackpack(),
    ).style({
        top: 0, left: 0, right: 0, bottom: 0, bgColor: "#3a3a3e",
        display: () => (cityShown.value ? "flex" : "none"),
    })
