// Книжный магазин: вход — здание в конце города, выход — кнопка слева вверху.
import { LazyAudio } from "./voice"
import { started } from "./hud"
import { strangeBookShown } from "./StrangeBook"
import { cityShown, cityUiOpen, camX, BOOK_LEFT, BOOK_W, BOOK_H, BASE_Y, B_DROP_PX, buyFairyTale, startMonsterEvent, addBook, ownedBooks, type OwnedBook } from "./City"

const SCREEN_W = 390
const SCREEN_H = 844
const EVA_W = 300
const EVA_H = 500
const MIN_FEET = 600                 // место для ходьбы: от этой линии
const MAX_FEET = SCREEN_H - 40       // до нижнего края

export const bookShown = signal(false)
const evaX = signal(SCREEN_W / 2)
const evaY = signal(720)
let target = { x: SCREEN_W / 2, y: 720 }
let timer: ReturnType<typeof setInterval> | null = null

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

const tick = () => {
    const dx = target.x - evaX.peek()
    const dy = target.y - evaY.peek()
    const d = Math.sqrt(dx * dx + dy * dy)
    if (d > 6) {
        evaX.value = clamp(evaX.peek() + (dx / d) * 6, EVA_W / 2, SCREEN_W - EVA_W / 2)
        evaY.value = clamp(evaY.peek() + (dy / d) * 6, MIN_FEET, MAX_FEET)
    }
}

const setTarget = (x: number, y: number) => {
    target = { x: clamp(x, EVA_W / 2, SCREEN_W - EVA_W / 2), y: clamp(y, MIN_FEET, MAX_FEET) }
}

const BOOK_FRAMES = [
    "TheHollowOnes/public/images/book_fall_frames/book_03.png",
    "TheHollowOnes/public/images/book_fall_frames/book_04.png",
    "TheHollowOnes/public/images/book_fall_frames/book_05.png",
    "TheHollowOnes/public/images/book_fall_frames/book_06.png",
    "TheHollowOnes/public/images/book_fall_frames/book_07.png",
    "TheHollowOnes/public/images/book_fall_frames/book_08.png",
    "TheHollowOnes/public/images/book_fall_frames/book_09.png",
    "TheHollowOnes/public/images/book_fall_frames/book_10.png",
    "TheHollowOnes/public/images/book_fall_frames/book_11.png",
    "TheHollowOnes/public/images/book_fall_frames/book_12.png",
]
const BOOK_DELAY = 150
const BOOK_FRAME_MS = 90
const bookFrame = signal(-1)          // -1: книги не видно
const fallBookImage = UIImage(BOOK_FRAMES[0]).style({
    position: "absolute", left: 115, top: 560, width: 160, height: 160, objectFit: "contain",
    display: () => (bookFrame.value >= 0 && !ownedBooks.value.includes("legends") ? "flex" : "none"),
})
BOOK_FRAMES.forEach((src) => { preloadImage(src, { width: 160, height: 160 }).catch(() => {}) })
effect(() => { if (bookFrame.value >= 0) fallBookImage.src = BOOK_FRAMES[bookFrame.value] ?? BOOK_FRAMES[0] })
const bookDropSound = new LazyAudio(asset("/audio/book_drop.wav"))
bookDropSound.ungated = true        // звук падения книги — эффект, не озвучка
const bookBought = signal(false)
const buyMessage = signal("")
const bagOpen = signal(false)
let bookDelayTimer: ReturnType<typeof setTimeout> | null = null
let bookAnimTimer: ReturnType<typeof setInterval> | null = null

const stopBookFall = () => {
    if (bookDelayTimer !== null) { clearTimeout(bookDelayTimer); bookDelayTimer = null }
    if (bookAnimTimer !== null) { clearInterval(bookAnimTimer); bookAnimTimer = null }
    bookDropSound.stop()
    bookFrame.value = -1
}

const startBookFall = () => {
    stopBookFall()
    bookDelayTimer = setTimeout(() => {
        bookDelayTimer = null
        bookFrame.value = 0
        bookAnimTimer = setInterval(() => {
            if (bookFrame.peek() >= BOOK_FRAMES.length - 1) {
                if (bookAnimTimer !== null) { clearInterval(bookAnimTimer); bookAnimTimer = null }
                return
            }
            bookFrame.value = bookFrame.peek() + 1
            if (bookFrame.peek() === BOOK_FRAMES.length - 1) bookDropSound.play()
        }, BOOK_FRAME_MS)
    }, BOOK_DELAY)
}

export const enterBookStore = () => {
    stopBookFall()
    bookBought.value = false
    buyMessage.value = ""
    bagOpen.value = false
    promptOn.value = false
    cityShown.value = false
    evaX.value = SCREEN_W / 2
    evaY.value = 720
    target = { x: SCREEN_W / 2, y: 720 }
    bookShown.value = true
    if (timer !== null) clearInterval(timer)
    timer = setInterval(tick, 40)
}

export const exitBookStore = () => {
    stopBookScene()
    stopBookFall()
    if (timer !== null) { clearInterval(timer); timer = null }
    bookShown.value = false
    cityShown.value = true
    startMonsterEvent()
}

const abs = (w: number, h: number) => ({ position: "absolute" as const, width: w, height: h })

// Здание в городе (нажми — зайдёшь внутрь). Пока без картинки bookshop.png: она не прикрепилась.
// Кнопка входа — только нижняя часть фасада: раньше она была во всю высоту здания
// и невидимо накрывала кнопку рюкзака в правом верхнем углу.
const DOOR_CLICK_H = 300

export const makeBookshopDoor = () =>
    UIWidget(
        // картинка здания рисуется в City.ts (за Евой), здесь только невидимая кнопка входа
        UIButton()
            .named("bookshop-door")
            .style({
                width: BOOK_W, height: DOOR_CLICK_H,
                left: () => BOOK_LEFT - camX.value,
                top: BASE_Y + B_DROP_PX - DOOR_CLICK_H,
            })
            .onClick(() => enterBookStore()),
    ).style({
        top: 0, left: 0, right: 0, bottom: 0,
        display: () => (cityShown.value && !cityUiOpen.value ? "flex" : "none"),
    })

// ================= СЦЕНА «Книга выбрала тебя» =================
// Картинок папки book/ в проекте нет, поэтому линии, руки, вены и шары нарисованы фигурами.
const QUESTION = "Buy?"
const CHOSEN_TEXT = "The Book has chosen you, Eva."
const T = {
    fadeToBlack: 900, linesLife: 1000, linesIn: 300, linesOut: 300, girlGhost: 0.07,
    flickerTime: 700, girlHold: 2200, blackBeat: 700, handsIn: 700, veinsDelay: 500,
    veinsRamp: 1600, orbsIn: 1100, orbsHold: 1600, finalFade: 700, afterBlack: 500, reveal: 800,
}
const HANDS_DIM = 0.55
const ORB_SIZE = 110
const ORB_LIFT = 35

const promptOn = signal(false)
const sceneOn = signal(false)
const blackA = signal(0)
const linesA = signal(0)
const shimmer = signal(1)
const lineOff = signal(0)
const girlA = signal(0)
const textA = signal(0)
const handsA = signal(0)
const veinA = signal(0)
const veinDraw = signal(0)
const orbA = signal(0)
const orbScale = signal(0.25)
const orbPulse = signal(1)

type Ease = (p: number) => number
const easeInOut: Ease = (p) => 0.5 - 0.5 * Math.cos(Math.PI * p)
const easeIn: Ease = (p) => p * p
const easeOut: Ease = (p) => 1 - (1 - p) * (1 - p)
type Tween = { sig: Signal<number>; from: number; to: number; start: number; dur: number; ease: Ease }
let tweens: Tween[] = []
const tween = (sig: Signal<number>, to: number, dur: number, ease: Ease = easeInOut) => {
    tweens = tweens.filter((t) => t.sig !== sig)
    tweens.push({ sig, from: sig.peek(), to, start: Date.now(), dur, ease })
}
let sceneTicker: ReturnType<typeof setInterval> | null = null
let sceneTimeouts: ReturnType<typeof setTimeout>[] = []
let sceneT0 = 0
let flickerUntil = 0
const later = (ms: number, fn: () => void) => { sceneTimeouts.push(setTimeout(fn, ms)) }

const onSceneTick = () => {
    const now = Date.now()
    const t = (now - sceneT0) / 1000
    tweens = tweens.filter((tw) => {
        const p = Math.min(1, (now - tw.start) / tw.dur)
        tw.sig.value = tw.from + (tw.to - tw.from) * tw.ease(p)
        return p < 1
    })
    lineOff.value = (t * 140) % LINE_P
    orbFrame.value = Math.floor(t * 12) % 8
    shimmer.value = 0.78 + 0.22 * Math.sin(t * 7)
    if (now < flickerUntil) girlA.value = 0.15 + 0.85 * Math.random()
    veinDraw.value = veinA.value * (0.86 + 0.14 * Math.sin(t * 4.2))
    orbPulse.value = 1 + 0.05 * Math.sin(t * 5)
}

const chosenVoice = new LazyAudio(asset("/audio/Eva,_the_book_has_chosen_.mp3"))
const cancelScene = () => {
    chosenVoice.stop()
    sceneTimeouts.forEach(clearTimeout)
    sceneTimeouts = []
    tweens = []
    if (sceneTicker !== null) { clearInterval(sceneTicker); sceneTicker = null }
    flickerUntil = 0
}
const endScene = () => {
    cancelScene()
    blackA.value = 0; linesA.value = 0; girlA.value = 0; textA.value = 0
    handsA.value = 0; veinA.value = 0; veinDraw.value = 0; orbA.value = 0; orbScale.value = 0.25
    sceneOn.value = false
}

const startBookCutscene = (onDone?: () => void) => {
    endScene()
    sceneOn.value = true
    sceneT0 = Date.now()
    sceneTicker = setInterval(onSceneTick, 33)
    tween(blackA, 1, T.fadeToBlack)
    const tLines = T.fadeToBlack + 100
    later(tLines, () => { tween(linesA, 1, T.linesIn); tween(girlA, T.girlGhost, 700) })
    later(tLines + T.linesLife - T.linesOut, () => tween(linesA, 0, T.linesOut))
    const tFlicker = tLines + T.linesLife
    later(tFlicker, () => { flickerUntil = Date.now() + T.flickerTime; tween(textA, 1, 500); chosenVoice.play() })
    later(tFlicker + T.flickerTime, () => tween(girlA, 1, 250))
    const tGirlOut = tFlicker + T.girlHold
    later(tGirlOut, () => { tween(girlA, 0, 400); tween(textA, 0, 400) })
    const tHands = tGirlOut + 400 + T.blackBeat
    later(tHands, () => tween(handsA, HANDS_DIM, T.handsIn))
    const tVeins = tHands + T.handsIn + T.veinsDelay
    later(tVeins, () => tween(veinA, 1, T.veinsRamp, easeIn))
    const tOrbs = tVeins + Math.round(T.veinsRamp * 0.6)
    later(tOrbs, () => { tween(orbA, 1, T.orbsIn); tween(orbScale, 1, T.orbsIn, easeOut) })
    const tEnd = tOrbs + T.orbsIn + T.orbsHold
    later(tEnd, () => { tween(handsA, 0, T.finalFade); tween(veinA, 0, T.finalFade); tween(orbA, 0, T.finalFade) })
    const tBack = tEnd + T.finalFade + T.afterBlack
    later(tBack, () => { if (onDone) onDone(); tween(blackA, 0, T.reveal) })
    later(tBack + T.reveal + 50, endScene)
}

let promptDone: (() => void) | undefined
export const askTakeBook = (onDone?: () => void) => { promptDone = onDone; promptOn.value = true }
export const stopBookScene = () => { endScene(); promptOn.value = false }

const AnswerButton = (label: string, name: string, bg: string, onTap: () => void) =>
    UIButton(UIText(label).style({ color: "#1a1028", fontSize: 18, fontWeight: 700 }))
        .named(name)
        .style({ flexGrow: 1, height: 50, borderRadius: 25, bgColor: bg, justifyContent: "center", alignItems: "center", $pressed: { opacity: 0.8 } })
        .onClick(onTap)

const fullBox = { position: "absolute" as const, left: 0, top: 0, width: SCREEN_W, height: SCREEN_H }
const LINE_COUNT = 14
const HAND_W = 130
const HAND_H = 190
const HAND_Y = 330
const palmCx = [SCREEN_W * 0.3, SCREEN_W * 0.7]
const palmCy = HAND_Y + HAND_H * 0.5

const handViews = (i: number) => [
    UIColumn().style({
        position: "absolute", width: HAND_W, height: HAND_H, borderRadius: 60,
        left: palmCx[i] - HAND_W / 2, top: HAND_Y, bgColor: "#3a2a2e", opacity: () => handsA.value,
    }),
    UIColumn().style({
        position: "absolute", width: HAND_W, height: HAND_H, borderRadius: 60,
        left: palmCx[i] - HAND_W / 2, top: HAND_Y, border: "3px solid #4fc3ff", opacity: () => veinDraw.value,
    }),
]
const orbSize = () => ORB_SIZE * orbScale.value * orbPulse.value
const orbView = (i: number) =>
    UIColumn().style({
        position: "absolute", borderRadius: 100, bgColor: "#4fc3ff", border: "3px solid #bfe6ff",
        width: () => orbSize(), height: () => orbSize(),
        left: () => palmCx[i] - orbSize() / 2, top: () => palmCy - ORB_LIFT - orbSize() / 2,
        opacity: () => orbA.value * 0.85,
    })

const LINE_P = 780
const linesLayer = (src: string, dir: 1 | -1) => {
    const x0 = () => (dir === 1 ? -lineOff.value : lineOff.value * 0.6 - LINE_P)
    const img = (x: () => number) =>
        UIImage(src).style({
            position: "absolute", top: 0, width: LINE_P, height: SCREEN_H, objectFit: "fill",
            left: x, opacity: () => linesA.value * shimmer.value,
        })
    return [img(x0), img(() => x0() + LINE_P)]
}
const HW = Math.round(SCREEN_W * 1.3)
const HH = Math.round(HW * (941 / 1671))
const HX = Math.round((SCREEN_W - HW) / 2)
const HY = Math.round((SCREEN_H - HH) / 2) + 20
const ORB_PATHS = [
    "TheHollowOnes/public/images/book_assets(1)/book/orb_0.png",
    "TheHollowOnes/public/images/book_assets(1)/book/orb_1.png",
    "TheHollowOnes/public/images/book_assets(1)/book/orb_2.png",
    "TheHollowOnes/public/images/book_assets(1)/book/orb_3.png",
    "TheHollowOnes/public/images/book_assets(1)/book/orb_4.png",
    "TheHollowOnes/public/images/book_assets(1)/book/orb_5.png",
    "TheHollowOnes/public/images/book_assets(1)/book/orb_6.png",
    "TheHollowOnes/public/images/book_assets(1)/book/orb_7.png",
]
const orbFrame = signal(0)
const orbViews = (px: number, py: number, phase: number) => {
    const cx = HX + HW * px
    const cy = HY + HH * py - ORB_LIFT
    return ORB_PATHS.map((p, i) =>
        UIImage(p).style({
            position: "absolute", objectFit: "contain",
            width: () => orbSize(), height: () => orbSize(),
            left: () => cx - orbSize() / 2, top: () => cy - orbSize() / 2,
            opacity: () => orbA.value,
            display: () => (orbA.value > 0.01 && (orbFrame.value + phase) % 8 === i ? "flex" : "none"),
        }),
    )
}

const makeBookScene = () =>
    UIColumn(
        UIColumn(
            UIText(QUESTION).style({ color: "#1a1028", fontSize: 22, fontWeight: 700, textAlign: "center" }),
            UIRow(
                AnswerButton("Yes", "book-yes", "#a9adb3", () => {
                    promptOn.value = false
                    buyMessage.value = ""
                    bookBought.value = true
                    addBook("fairyTales")
                    startBookFall()
                    buyFairyTale()
                }),
                AnswerButton("No", "book-no", "#e5e5ec", () => {
                    promptOn.value = false
                    buyMessage.value = "You need buy this book for your cousin."
                }),
            ).style({ gap: 12 }),
        ).style({
            position: "absolute", left: 24, right: 84, bottom: 32, p: 18, gap: 14, borderRadius: 22, bgColor: "#ffffffee",
            display: () => (promptOn.value ? "flex" : "none"),
        }),
        UIColumn(
            UIColumn().style({ ...fullBox, bgColor: "#000000", opacity: () => blackA.value }),
            UIImage("TheHollowOnes/public/images/book_assets(1)/book/enchantress.png").style({
                position: "absolute", left: 0, top: 148, width: SCREEN_W, height: 427, objectFit: "contain",
                opacity: () => girlA.value,
            }),
            ...linesLayer("TheHollowOnes/public/images/book_assets(1)/book/lines_a.png", 1),
            ...linesLayer("TheHollowOnes/public/images/book_assets(1)/book/lines_b.png", -1),
            UIText(CHOSEN_TEXT).style({
                position: "absolute", left: 20, right: 20, top: 690, textAlign: "center",
                color: "#bfe6ff", fontSize: 24, fontWeight: 700, opacity: () => textA.value,
            }),
            UIImage("TheHollowOnes/public/images/book_assets(1)/book/hands_dim.png").style({
                position: "absolute", left: HX, top: HY, width: HW, height: HH, objectFit: "contain",
                opacity: () => handsA.value,
            }),
            UIImage("TheHollowOnes/public/images/book_assets(1)/book/hands_veins.png").style({
                position: "absolute", left: HX, top: HY, width: HW, height: HH, objectFit: "contain",
                opacity: () => veinDraw.value,
            }),
            ...orbViews(0.287, 0.542, 0), ...orbViews(0.712, 0.574, 4),
            UIButton().style({ ...fullBox }).named("book-scene-block"),
        ).style({
            ...fullBox,
            display: () => (sceneOn.value ? "flex" : "none"),
        }),
    ).style({ ...fullBox })

const REMINDER_LINES = [
    "TheHollowOnes/public/images/book_assets(1)/book/lines_a.png",
    "TheHollowOnes/public/images/book_assets(1)/book/lines_b.png",
]
const reminderVisible = signal(false)
const reminderLine = signal(0)
const reminderImage = UIImage(REMINDER_LINES[0]).style({
    position: "absolute", top: 0, left: 0, right: 0, bottom: 0, objectFit: "cover",
})
REMINDER_LINES.forEach((src) => { preloadImage(src, { width: 390, height: 844 }).catch(() => {}) })
effect(() => { reminderImage.src = REMINDER_LINES[reminderLine.value % 2] ?? REMINDER_LINES[0] })

// TODO: сюда вставить голос "Возьми ту книгу"
const reminderVoice: LazyAudio | null = null
let reminderInterval: ReturnType<typeof setInterval> | null = null
let reminderLineTimer: ReturnType<typeof setInterval> | null = null
let reminderHideTimer: ReturnType<typeof setTimeout> | null = null

const stopReminder = () => {
    if (reminderInterval !== null) { clearInterval(reminderInterval); reminderInterval = null }
    if (reminderLineTimer !== null) { clearInterval(reminderLineTimer); reminderLineTimer = null }
    if (reminderHideTimer !== null) { clearTimeout(reminderHideTimer); reminderHideTimer = null }
    reminderVisible.value = false
}

const showReminder = () => {
    reminderVisible.value = true
    reminderLine.value = 0
    reminderVoice?.play()
    if (reminderLineTimer !== null) clearInterval(reminderLineTimer)
    reminderLineTimer = setInterval(() => { reminderLine.value += 1 }, 250)
    if (reminderHideTimer !== null) clearTimeout(reminderHideTimer)
    reminderHideTimer = setTimeout(() => {
        reminderVisible.value = false
        if (reminderLineTimer !== null) { clearInterval(reminderLineTimer); reminderLineTimer = null }
        reminderHideTimer = null
    }, 2200)
}

effect(() => {
    const active = started.value && !bookShown.value && !strangeBookShown.value &&
        ownedBooks.value.includes("fairyTales") && !ownedBooks.value.includes("legends")
    stopReminder()
    if (active) reminderInterval = setInterval(showReminder, 5000)
})

export const makeBookReminder = () =>
    UIWidget(
        UIColumn().style({ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, bgColor: "#000000" }),
        reminderImage,
        UIText("Take that book.").style({
            position: "absolute", left: 30, right: 30, bottom: 120, textAlign: "center",
            color: "#ffffff", fontSize: 24, fontWeight: 700,
        }),
    ).style({
        top: 0, left: 0, right: 0, bottom: 0,
        display: () => (reminderVisible.value ? "flex" : "none"),
    })

const BAG_ICONS: Record<OwnedBook, string> = {
    fairyTales: "TheHollowOnes/public/images/FairyTales.png",
    legends: "TheHollowOnes/public/images/book_fall_frames/book_12.png",
}
const BagSlot = (i: number) => {
    const isPhone = i === 0
    const book: OwnedBook | null = i === 1 ? "fairyTales" : i === 2 ? "legends" : null
    return UIColumn(() => {
        if (isPhone) return [UIImage(assetIcon("tabler:device-mobile")).style({ width: 52, height: 52, tintColor: "#2b2b33" })]
        if (book && ownedBooks.value.includes(book)) return [UIImage(BAG_ICONS[book]).style({ width: 72, height: 92, objectFit: "contain" })]
        return []
    }).style({
        width: 104, height: 104, borderRadius: 18, bgColor: "#eeeef3",
        justifyContent: "center", alignItems: "center",
    })
}
const BagRow = (a: number, b: number, c: number) =>
    UIRow(BagSlot(a), BagSlot(b), BagSlot(c)).style({ gap: 14, width: "100%", justifyContent: "space-evenly" })

export const makeBookStore = () =>
    UIWidget(
        UIImage("TheHollowOnes/public/images/Bookstore1.png").style({ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, objectFit: "cover" }),
        UIButton(UIImage("TheHollowOnes/public/images/FairyTales.png").style({
            width: 109, height: 179, objectFit: "fill",
        }))
            .named("fairy-tales-book")
            .style({
                position: "absolute", left: 183, top: 380, width: 109, height: 179,
                zIndex: 3, $pressed: { opacity: 0.8 },
                display: () => (ownedBooks.value.includes("fairyTales") ? "none" : "flex"),
            })
            .onClick(() => { if (!bookBought.value) { buyMessage.value = ""; promptOn.value = true } }),
        fallBookImage,
        UIButton()
            .named("legends-book")
            .style({
                position: "absolute", left: 115, top: 560, width: 160, height: 160, zIndex: 6,
                display: () => (bookFrame.value >= BOOK_FRAMES.length - 1 && !ownedBooks.value.includes("legends") ? "flex" : "none"),
                $pressed: { opacity: 0.65 },
            })
            .onClick(() => {
                addBook("legends")
                startBookCutscene()
            }),
        UIButton(UIText("← Выход").style({ color: "#ffffff", fontSize: 16, fontWeight: 700 }))
            .named("book-exit")
            .style({ position: "absolute", top: 50, left: 16, height: 40, px: 14, borderRadius: 20, bgColor: "#000000aa", $pressed: { opacity: 0.8 } })
            .onClick(() => exitBookStore()),
        UIText(() => buyMessage.value).style({
            position: "absolute", left: 24, right: 84, bottom: 32,
            textAlign: "center", color: "#1f1f22", fontSize: 18, fontWeight: 700,
            bgColor: "#ffffffee", borderRadius: 16, p: 14, zIndex: 25,
            display: () => (buyMessage.value ? "flex" : "none"),
        }),
        UIButton(UIImage(assetIcon("tabler:backpack")).style({ width: 26, height: 26, tintColor: "#2b2b33" }))
            .named("book-backpack")
            .style({
                position: "absolute", top: 50, right: 16, width: 44, height: 44, borderRadius: 22,
                bgColor: "#ffffffd9", justifyContent: "center", alignItems: "center", zIndex: 30,
                $pressed: { opacity: 0.7 },
            })
            .onClick(() => { bagOpen.value = true }),
        UIColumn(
            UIButton().style({ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }),
            UIButton(
                UIRow(
                    UIImage(assetIcon("tabler:arrow-left")).style({ width: 24, height: 24, tintColor: "#2b2b33" }),
                    UIText("Назад").style({ color: "#2b2b33", fontSize: 16, fontWeight: 700 }),
                ).style({ gap: 6, alignItems: "center" }),
            )
                .style({
                    position: "absolute", top: 50, left: 16, height: 40, px: 14,
                    borderRadius: 20, zIndex: 2, $pressed: { opacity: 0.7 },
                })
                .onClick(() => { bagOpen.value = false }),
            UIText("Рюкзак").style({
                position: "absolute", top: 56, left: 0, right: 0, textAlign: "center",
                color: "#2b2b33", fontSize: 20, fontWeight: 700,
            }),
            UIColumn(BagRow(0, 1, 2), BagRow(3, 4, 5)).style({
                position: "absolute", left: 0, right: 0, top: 130, gap: 14, alignItems: "center",
            }),
        ).style({
            position: "absolute", top: 0, left: 0, right: 0, bottom: 0, bgColor: "#ffffff",
            zIndex: 60, display: () => (bagOpen.value ? "flex" : "none"),
        }),
        makeBookScene(),
    ).style({
        top: 0, left: 0, right: 0, bottom: 0, bgColor: "#2a1a18",
        display: () => (bookShown.value ? "flex" : "none"),
    })
