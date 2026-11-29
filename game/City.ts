// Город: лента фона, здания, Ева, прохожая, землетрясение, дымка, монстры и рюкзак с чатом.
import { startMist, stopMist } from "./Mist"
import { MOM_DICTIONARY } from "./config"

const SCREEN_W = 390
const SCREEN_H = 844
const GREEN = "#3ddc84"
const GREEN_SOFT = "#b8f2cf"

// ---------- МИР ----------
const LANE_TOP = 506
export const BASE_Y = LANE_TOP + 30          // здания опущены на 30px ниже линии тротуара
const EVA_W = 180
const EVA_H = 300
const EVA_MIN_FEET = 640
const EVA_MAX_FEET = SCREEN_H - 40
const TILE_W = 1688
const BG_SCALE = 1
const BG_W = TILE_W * BG_SCALE
const BG_H = SCREEN_H * BG_SCALE
const BG_TOP = 0
const house = { w: 985, h: 900 }          // магазины/кафе
const home = { w: 985, h: 1035 }          // жилые дома: +15% по высоте
const homeWide = { w: 1350, h: 1035 }     // home4 шире остальных домов
const wide = { w: 1200, h: 600 }
const fence = { w: 600, h: 300 }          // забор уменьшен на 20%
const GAP = 10
const EVA_SPEED = 15
const WOMAN_SPEED = 7
const MON_SPEED = 7

export const BOOK_W = 1200
export const BOOK_H = 800
type B = { src: string; w: number; h: number; dy?: number }
const BUILDINGS: B[] = [
    { src: "TheHollowOnes/public/images/clothes.png", ...house, dy: 20 },
    { src: "TheHollowOnes/public/images/cafe.png", ...house },
    { src: "TheHollowOnes/public/images/Grocery.png", w: 1320, h: 660 },
    { src: "TheHollowOnes/public/images/home1.png", w: 1133, h: 1190, dy: 40 },
    { src: "TheHollowOnes/public/images/home2.png", w: 1182, h: 1242, dy: 40 },
    { src: "TheHollowOnes/public/images/home3.png", w: 1379, h: 1449, dy: 30 },
    { src: "TheHollowOnes/public/images/home4.png", w: 1755, h: 1346, dy: 30 },
    { src: "TheHollowOnes/public/images/Pharmacy.png", ...wide, dy: 30 },
    { src: "images/bookshop.png", w: BOOK_W, h: BOOK_H },   // книжный магазин — в самом конце города
]
const LEFTS: number[] = []
let cursor = 60
for (const b of BUILDINGS) { LEFTS.push(cursor); cursor += b.w + GAP }
export const BOOK_LEFT = LEFTS[LEFTS.length - 1]
const WORLD_W = cursor + 200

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
const shakeX = signal(0)
const shakeY = signal(0)
const dusk = signal(0)
const flick = signal(0)
const evaEnergy = signal(1)
const womanEnergy = signal(1)
const drainEva = signal(false)
const drainWoman = signal(false)

const womanX = signal(-500)
const womanFrame = signal(0)
const womanIdle = signal(false)
const WOMAN_W = 303
const WOMAN_H = 413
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

// монстры: mode 0 нет, 1 появляется, 2 идёт, 3 высасывает, 4 исчезает, 5 конец
type Mon = {
    x: Signal<number>; frame: Signal<number>; mode: Signal<number>
    face: Signal<number>; alpha: Signal<number>; charge: Signal<number>
    victim: number; spawnAt: number
}
const MON_XS = [BOOK_LEFT - 900, BOOK_LEFT - 450, BOOK_LEFT, BOOK_LEFT + 450]
const MON_W = 300
const MON_H = 360
const MON_FEET = 690
const mons: Mon[] = MON_XS.map((_, i) => ({
    x: signal(MON_XS[i]), frame: signal(0), mode: signal(0), face: signal(1),
    alpha: signal(0), charge: signal(0), victim: i % 2, spawnAt: 10000 + i * 1500,
}))

let target = { x: 150, y: 700 }
let t0 = 0
let tickN = 0
let timer: ReturnType<typeof setInterval> | null = null
let stops: number[] = []
let stopIdx = 0
let idleUntil = 0
let respawnAt = 0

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

    // Ева идёт к точке касания
    const dx = target.x - evaX.peek()
    const dy = target.y - evaY.peek()
    const d = Math.sqrt(dx * dx + dy * dy)
    if (d > 6) {
        evaX.value = clamp(evaX.peek() + (dx / d) * EVA_SPEED, EVA_W / 2, WORLD_W - EVA_W / 2)
        evaY.value = clamp(evaY.peek() + (dy / d) * 6, EVA_MIN_FEET, EVA_MAX_FEET)
    }
    camX.value = clamp(evaX.peek() - SCREEN_W * 0.35, 0, WORLD_W - SCREEN_W)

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
            m.alpha.value = Math.max(0, m.alpha.peek() - 0.03)
            if (m.alpha.peek() <= 0) m.mode.value = 5
            continue
        }
        const vx = m.victim === 1 ? evaX.peek() : womanX.peek() + WOMAN_W / 2
        const vdx = vx - m.x.peek()
        m.face.value = vdx >= 0 ? 1 : -1
        if (mode === 2) {
            if (tickN % 4 === 0) m.frame.value = (m.frame.peek() + 1) % 4
            if (Math.abs(vdx) < 100) { m.mode.value = 3; m.frame.value = 0 }
            else m.x.value += Math.sign(vdx) * MON_SPEED
        } else {
            if (Math.abs(vdx) > 160) { m.mode.value = 2; continue }
            if (tickN % 5 === 0) m.frame.value = (m.frame.peek() + 1) % 4
            const energy = m.victim === 1 ? evaEnergy : womanEnergy
            energy.value = Math.max(0.2, energy.peek() - 0.0025)
            m.charge.value = Math.min(1, m.charge.peek() + 0.0031)
            if (m.victim === 1) dEva = true; else dWoman = true
            if (energy.peek() <= 0.2) m.mode.value = 4
        }
    }
    drainEva.value = dEva
    drainWoman.value = dWoman
    if (!dEva && evaEnergy.peek() < 1) evaEnergy.value = Math.min(1, evaEnergy.peek() + 0.004)
    if (!dWoman && womanEnergy.peek() < 1) womanEnergy.value = Math.min(1, womanEnergy.peek() + 0.004)
}

// Монстры и дымка начинаются только после покупки книги Fairy Tale
const fairyBought = signal(false)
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
    }
    dusk.value = 0
    shakeX.value = 0
    shakeY.value = 0
    startMist(MON_XS)
}

export const stopCity = () => {
    if (timer !== null) { clearInterval(timer); timer = null }
    stopMist()
    stopBackpack()
    cityShown.value = false
}

export const startCity = () => {
    if (timer !== null) clearInterval(timer)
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
        m.alpha.value = 0; m.frame.value = 0
    }
    resetWoman()
    if (fairyBought.peek()) startMonsterEvent()
    startBackpackHint()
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
    const left = isFence ? LEFTS[i] - GAP : LEFTS[i]
    const width = isFence ? b.w + GAP * 2 : b.w
    return UIImage(b.src).style({
        position: "absolute", width, height: b.h,
        left: () => left - camX.value,
        top: BASE_Y - b.h + trim + (b.dy ?? 0),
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
    UIImage("TheHollowOnes/public/images/girlroom2.png").style({
        ...abs(EVA_W, EVA_H), objectFit: "contain",
        left: () => evaX.value - EVA_W / 2 - camX.value, top: () => evaY.value - EVA_H,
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
        }).style({ ...abs(MON_W, MON_H), left: 0, top: 0, opacity: () => m.alpha.value }),
    ).style({
        ...abs(MON_W, MON_H), left, top: MON_FEET - MON_H,
        display: () => (m.mode.value === 0 || m.mode.value === 5 ? "none" : "flex"),
    })
}

// ---------- РЮКЗАК ----------
const BACKPACK_IMAGE: string | null = null
const PHONE_IMAGE: string | null = null
const MOM_MESSAGES = [
    "Eva, please go to the bookstore and buy some fairy tales for children.",
    "Your cousin's birthday is coming up soon. We'll give him a book and a toy!",
]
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
    if (!ownedBooks.peek().includes(book)) ownedBooks.value = [...ownedBooks.peek(), book]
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

let phoneSeen = false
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
    phoneSeen = false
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
    if (phoneSeen) return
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
    if (phoneSeen) { msgCount.value = MOM_MESSAGES.length; return }
    msgCount.value = 0
    MOM_MESSAGES.forEach((_, i) => {
        msgTimeouts.push(setTimeout(() => {
            msgCount.value = i + 1
            if (i === MOM_MESSAGES.length - 1) { phoneSeen = true; bookQuestActive.value = true }
        }, MSG_DELAYS[i] ?? (i + 1) * 1200))
    })
}

const closeChat = () => {
    clearMsgTip()
    msgTimeouts.forEach(clearTimeout)
    msgTimeouts = []
    chatOpen.value = false
    if (!phoneSeen) startPhoneBlink()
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
    if (!isPhone) return base
    return UIButton(base).named("slot-phone").style({ width: SLOT, height: SLOT, $pressed: { opacity: 0.8 } }).onClick(openChat)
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
                .style({ flex: 1, height: 44, borderRadius: 22, bgColor: "#ffffff", justifyContent: "center", alignItems: "center", $pressed: { opacity: 0.7 } })
                .onClick(() => { evaReply.value = "👍" }),
            UIButton(UIText("OK").style({ color: "#1f1f22", fontSize: 18, fontWeight: 700, textAlign: "center" }))
                .style({ flex: 1, height: 44, borderRadius: 22, bgColor: "#ffffff", justifyContent: "center", alignItems: "center", $pressed: { opacity: 0.7 } })
                .onClick(() => { evaReply.value = "OK" }),
            UIButton(UIText("😐").style({ color: "#1f1f22", fontSize: 22, fontWeight: 700, textAlign: "center" }))
                .style({ flex: 1, height: 44, borderRadius: 22, bgColor: "#ffffff", justifyContent: "center", alignItems: "center", $pressed: { opacity: 0.7 } })
                .onClick(() => { evaReply.value = "😐" }),
        ).style({
            position: "absolute", left: 20, right: 20, bottom: 24, gap: 10, zIndex: 15,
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
            Shadow(() => evaX.value, () => evaY.value, 120, () => evaEnergy.value),
            Shadow(() => womanX.value + WOMAN_W / 2, () => WOMAN_FEET, 220, () => womanEnergy.value),
            WomanView(),
            ...mons.map(MonsterView),
            EvaView(),
            Aura(() => evaX.value, () => evaY.value, 150, 260,
                () => (drainEva.value ? 0.4 * evaEnergy.value * (0.6 + 0.4 * flick.value) : 0)),
            Aura(() => womanX.value + WOMAN_W / 2, () => WOMAN_FEET, 100, 150,
                () => (drainWoman.value ? 0.4 * womanEnergy.value * (0.6 + 0.4 * flick.value) : 0)),
        ).style({ ...abs(SCREEN_W, SCREEN_H), left: () => shakeX.value, top: () => shakeY.value }),
        UIColumn().style({ ...abs(SCREEN_W, SCREEN_H), left: 0, top: 0, bgColor: "#2b0d4d", opacity: () => dusk.value * 0.55 }),
        UIButton().style({ ...abs(SCREEN_W, SCREEN_H), left: 0, top: 0 }).named("city-touch").onTouchStart(ev => {
            const go = (x: number, y: number) => { target = { x: x + camX.peek(), y } }
            go(ev.clientX, ev.clientY)
            ev.track({ onMove: p => go(p.clientX, p.clientY) })
        }),
        makeBackpack(),
    ).style({
        top: 0, left: 0, right: 0, bottom: 0, bgColor: "#3a3a3e",
        display: () => (cityShown.value ? "flex" : "none"),
    })
