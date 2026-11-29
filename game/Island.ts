import { LazyAudio as AudioPlayer } from "./voice"
// Island — копия игры CatSea, но с фоном ground.png
import { HERO_DICTIONARY, ISLAND_DICTIONARY } from "./config"
import { startCity } from "./City"
import { DevSkipButton } from "./devSkip"

const GAME_W = 390
const GAME_H = 844

// ---------- РАЗМЕРЫ ----------
const PLAYER_W = 130                 // было 65 (x2)
const PLAYER_H = 240                 // было 120 (x2)
const PLAYER_Y = GAME_H - 300        // поднят выше, чтобы большая лошадь влезла в экран

// ---------- СКОРОСТЬ ----------
const BASE_SPEED = 260               // было 100
const SPEED_GROWTH = 1.1             // во сколько раз быстрее каждые 10 секунд
const FRAME_MS = 20

// ---------- ТРАССА ----------
const TRACK_LENGTH = 9500            // длина пути в пикселях (больше число = дольше игра)
const ROCK_GAP = 420                 // расстояние между скалами по пути

// ---------- ЯБЛОКИ (ускорение) ----------
const APPLE_GAP = 1700               // расстояние между яблоками
const APPLE_SIZE = 56
const APPLE_MULT = 1.6               // во сколько раз быстрее во время ускорения
const APPLE_TIME = 2.0               // сколько секунд длится ускорение
// Если есть картинка яблока, укажи путь, например "TheHollowOnes/public/images/apple.png".
// Если null, яблоко нарисуется кодом (красный круг с листиком).
const APPLE_IMAGE: string | null = "TheHollowOnes/public/images/apple.png"

// ---------- ХИТБОКС ----------
// Хитбокс уже и короче картинки: не цепляется хвост лошади и пустые углы картинки.
// Значения = доли от размера картинки.
const HB = { left: 0.22, right: 0.22, top: 0.08, bottom: 0.28 }
const ROCK_PAD = 0.15                // скалы тоже прощают касание по краю
const DEBUG_HITBOX = false           // true = на экране виден красный хитбокс

const waiting = signal(true)
const lost = signal(false)

export const islandShown = signal(false)
const islandFinishY = signal(-500)

// Клетчатая финишная линия: отдельный слой поверх игры
const CHK = 30
const chkRow = (o: number) =>
    UIRow(
        ...Array.from({ length: Math.ceil(GAME_W / CHK) + 2 }, (_, i) =>
            UIColumn().style({ width: CHK, height: CHK, bgColor: (i + o) % 2 === 0 ? "#ffffff" : "#111111" }),
        ),
    )
export const makeIslandFinish = () =>
    UIWidget(
        UIColumn(chkRow(0), chkRow(1)).style({
            position: "absolute", left: 0, width: GAME_W, height: CHK * 2,
            top: () => islandFinishY.value - CHK,
            display: () => (islandShown.value && islandFinishY.value > -CHK * 2 && islandFinishY.value < GAME_H + CHK * 2 ? "flex" : "none"),
        }),
    ).style({ top: 0, left: 0, right: 0, bottom: 0 })
const FinishLine = () =>
    UIColumn(chkRow(0), chkRow(1)).style({
        position: "absolute", left: 0, width: GAME_W, height: CHK * 2,
        top: () => islandFinishY.value - CHK,
        display: () => (islandFinishY.value > -CHK * 2 && islandFinishY.value < GAME_H + CHK * 2 ? "flex" : "none"),
    })


const playerX = signal((GAME_W - PLAYER_W) / 2)
const hearts = signal(3)
const gameRunning = signal(false)

// Музыка игры: громкость 0.7 (на 30% тише), играет, пока идёт игра
const gameMusic = new AudioPlayer(asset("/audio/dusty_trail_dash.mp3"))
gameMusic.loop = true
gameMusic.volume = 0.7
gameMusic.ungated = true
effect(() => {
    if (gameRunning.value && islandShown.value) {
        gameMusic.time = 0
        gameMusic.play()
    } else {
        gameMusic.stop()
    }
})
const progress = signal(0)
const groundY = signal(0)
const playerOpacity = signal(1)
const gameWon = signal(false)
const boosting = signal(false)

type Rock = { id: number; x: number; y: Signal<number>; w: number; h: number; large: boolean }
type Apple = { id: number; x: number; y: Signal<number>; w: number; h: number }
const rocks = signal<Rock[]>([])
const apples = signal<Apple[]>([])

let elapsed = 0
let dist = 0
let invincible = 0
let boostTimer = 0
let rockDist = 0
let appleDist = 0
let rockId = 0
let timer: ReturnType<typeof setInterval> | null = null

// свободен ли x для объекта шириной w, который появляется сверху, от других объектов рядом по высоте
const NEAR_Y = 220
const NEAR_X = 50
const freeX = (x: number, w: number, others: { x: number; y: Signal<number>; w: number }[]) =>
    others.every(o => Math.abs(o.y.peek() + 40) > NEAR_Y || x + w + NEAR_X < o.x || x > o.x + o.w + NEAR_X)

const pickX = (w: number, others: { x: number; y: Signal<number>; w: number }[]) => {
    let x = Math.random() * (GAME_W - w)
    for (let i = 0; i < 15; i++) {
        x = Math.random() * (GAME_W - w)
        if (freeX(x, w, others)) return x
    }
    return x
}

const spawnRock = () => {
    const large = Math.random() > 0.5
    const w = large ? 90 : 55
    const h = large ? 85 : 50
    rocks.value = [...rocks.value, { id: rockId++, x: pickX(w, apples.peek()), y: signal(-h), w, h, large }]
}

const spawnApple = () => {
    apples.value = [...apples.value, { id: rockId++, x: pickX(APPLE_SIZE, rocks.peek()), y: signal(-APPLE_SIZE), w: APPLE_SIZE, h: APPLE_SIZE }]
}

type R = { x: number; y: number; w: number; h: number }
const overlap = (a: R, b: R) =>
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y

const playerBox = (): R => {
    const px = playerX.peek()
    return {
        x: px + PLAYER_W * HB.left,
        y: PLAYER_Y + PLAYER_H * HB.top,
        w: PLAYER_W * (1 - HB.left - HB.right),
        h: PLAYER_H * (1 - HB.top - HB.bottom),
    }
}

const rockBox = (r: Rock): R => ({
    x: r.x + r.w * ROCK_PAD,
    y: r.y.peek() + r.h * ROCK_PAD,
    w: r.w * (1 - 2 * ROCK_PAD),
    h: r.h * (1 - 2 * ROCK_PAD),
})

const appleBox = (a: Apple): R => ({ x: a.x, y: a.y.peek(), w: a.w, h: a.h })

const stopGame = () => {
    gameRunning.value = false
    if (timer !== null) { clearInterval(timer); timer = null }
}

const resetState = () => {
    elapsed = 0
    dist = 0
    invincible = 0
    boostTimer = 0
    rockDist = 0
    appleDist = 0
    hearts.value = 3
    progress.value = 0
    rocks.value = []
    apples.value = []
    groundY.value = 0
    boosting.value = false
    playerOpacity.value = 1
    playerX.value = (GAME_W - PLAYER_W) / 2
    gameWon.value = false
    lost.value = false
    islandFinishY.value = -500
}

const startGame = () => {
    stopGame()
    resetState()
    waiting.value = false
    gameRunning.value = true
    timer = setInterval(update, FRAME_MS)
}

const finishGame = () => {
    stopGame()
    progress.value = 100
    gameWon.value = true
    waiting.value = true
    playerOpacity.value = 1
    boosting.value = false
}

const currentSpeed = () =>
    BASE_SPEED * Math.pow(SPEED_GROWTH, Math.floor(elapsed / 10)) * (boostTimer > 0 ? APPLE_MULT : 1)

function update() {
    if (!gameRunning.peek()) return
    const dt = FRAME_MS / 1000
    elapsed += dt

    if (boostTimer > 0) {
        boostTimer = Math.max(0, boostTimer - dt)
        boosting.value = boostTimer > 0
    }

    const step = currentSpeed() * dt
    dist += step
    progress.value = Math.min(100, (dist / TRACK_LENGTH) * 100)
    groundY.value = (groundY.peek() + step) % GAME_H
    islandFinishY.value = PLAYER_Y + PLAYER_H / 2 + (dist - TRACK_LENGTH)

    if (invincible > 0) {
        invincible = Math.max(0, invincible - dt)
        playerOpacity.value = Math.floor(invincible * 6) % 2 === 0 ? 0.35 : 1
    } else {
        playerOpacity.value = 1
    }

    // Спавн по пройденному расстоянию, плотность одинаковая на любой скорости
    rockDist += step
    if (rockDist >= ROCK_GAP) { rockDist = 0; spawnRock() }
    appleDist += step
    if (appleDist >= APPLE_GAP) { appleDist = 0; spawnApple() }

    for (const r of rocks.peek()) r.y.value = r.y.peek() + step
    for (const a of apples.peek()) a.y.value = a.y.peek() + step

    const aliveRocks = rocks.peek().filter(r => r.y.peek() < GAME_H + 100)
    if (aliveRocks.length !== rocks.peek().length) rocks.value = aliveRocks
    const aliveApples = apples.peek().filter(a => a.y.peek() < GAME_H + 100)
    if (aliveApples.length !== apples.peek().length) apples.value = aliveApples

    const pb = playerBox()

    // яблоки: поймал — конь бежит быстрее
    for (const a of apples.peek()) {
        if (overlap(pb, appleBox(a))) {
            boostTimer = APPLE_TIME
            boosting.value = true
            apples.value = apples.peek().filter(i => i.id !== a.id)
            break
        }
    }

    // скалы
    if (invincible <= 0) {
        for (const r of rocks.peek()) {
            if (overlap(pb, rockBox(r))) {
                rocks.value = rocks.peek().filter(i => i.id !== r.id)
                hearts.value = hearts.peek() - 1
                if (hearts.peek() <= 0) {
                    stopGame()
                    playerOpacity.value = 1
                    boosting.value = false
                    lost.value = true
                    waiting.value = true
                    return
                }
                invincible = 1.5
                break
            }
        }
    }

    if (dist >= TRACK_LENGTH) finishGame()
}

// Вызывается из room.ts после выбора «On an island»
export const startIsland = () => {
    islandShown.value = true
    stopGame()
    resetState()
    waiting.value = true
}

// Метка кнопки «On an island»: сама ловит нажатие
export const IslandTap = (label: string) =>
    UIButton(UIText(label).style({ color: "#1a1028", fontSize: 18, fontWeight: 700 }))
        .named("island-tap")
        .style({ flexGrow: 1, height: "100%", justifyContent: "center", alignItems: "center" })
        .onClick(() => startIslandIntro())

// ---- Страница перед игрой: Journey.png + текст + аудио + «Далее» ----
const introShown = signal(false)
const introDone = signal(false)
const itip = signal("")
const itipText = signal("")
const setTip = (id: string, text: string) => {
    if (itip.value === id) { itip.value = ""; itipText.value = ""; return }
    itip.value = id
    itipText.value = text
    setTimeout(() => { if (itip.value === id) { itip.value = ""; itipText.value = "" } }, 2500)
}
const ISLAND_BODY = [
    "The plane landed safely on the island. The island's native people helped the passengers and offered to guide us to the nearest city. They even gave us horses!",
    "Cat: Eva! Do you know how to ride a horse?",
    "Eva: Of course!",
    "Cat: Great! Because I don't!",
    "Eva: Just hold on tight!",
    "Cat: WAIT FOR MEEEE!",
]
const islVoices = [
    new AudioPlayer(asset("/audio/isl1.mp3")),
    new AudioPlayer(asset("/audio/isl2.mp3")),
    new AudioPlayer(asset("/audio/isl3.mp3")),
    new AudioPlayer(asset("/audio/isl4.mp3")),
    new AudioPlayer(asset("/audio/islhold.mp3")),
    new AudioPlayer(asset("/audio/isl5.mp3")),
]
let islIdx = -1
const playIsl = (i: number) => {
    if (!introShown.peek()) { islIdx = -1; return }
    if (i >= islVoices.length) { islIdx = -1; introDone.value = true; return }
    islIdx = i
    islVoices[i].time = 0
    islVoices[i].play()
}
islVoices.forEach((v, i) => {
    v.addEventListener("completed", () => { if (introShown.peek() && islIdx === i) playIsl(i + 1) })
})

// Страница выбора «To be at home / To go for a walk» (после CatSea)
export function startPlaygroundPage() {
    islandShown.value = false
    playgroundShown.value = true
}

const hoofs = new AudioPlayer(asset("/audio/horse_gallop.wav"))
hoofs.volume = 0.25
hoofs.ungated = true                // топот лошади — эффект, не ждёт кнопку звука
let hoofTimer: ReturnType<typeof setTimeout> | null = null

export function startIslandIntro() {
    islVoices.forEach((v) => v.stop())
    hoofs.stop()
    if (hoofTimer !== null) clearTimeout(hoofTimer)
    hoofTimer = setTimeout(() => { if (introShown.peek()) hoofs.play() }, 3000)
    islIdx = -1
    itip.value = ""
    itipText.value = ""
    introDone.value = false
    introShown.value = true
    playIsl(0)
    setTimeout(() => { if (introShown.peek()) introDone.value = true }, 2000)
}

const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
const paraMatchers = new Map<Record<string, string>, RegExp>()
const paraRe = (dict: Record<string, string>) => {
    let re = paraMatchers.get(dict)
    if (!re) {
        const phrases = Object.keys(dict).sort((a, b) => b.length - a.length)
        re = new RegExp("(" + phrases.map(escRe).join("|") + ")", "gi")
        paraMatchers.set(dict, re)
    }
    return re
}
const paraLookup = (dict: Record<string, string>, s: string) => {
    const k = Object.keys(dict).find((x) => x.toLowerCase() === s.toLowerCase())
    return k ? dict[k] : ""
}

const IslParagraph = (
    text: string,
    pi: number,
    dict: Record<string, string> = ISLAND_DICTIONARY,
    fs: number = 17,
    key: string = "isl",
    center: boolean = false,
) => {
    const L = Math.round(fs * 1.45)
    const parts: (string | UIText)[] = []
    const speakerMatch = text.match(/^([A-Z][A-Za-z]+):\s*/)
    const speaker = speakerMatch?.[1]
    const body = speaker && speakerMatch ? text.slice(speakerMatch[0].length) : text
    if (speaker) {
        // имя говорящего жирным, но в том же текстовом потоке — без отдельного абзаца
        parts.push(UIText(`${speaker}: `).style({ fontSize: fs, lineHeight: L, fontWeight: 700, color: "#000000" }))
    }
    body.split(paraRe(dict)).forEach((part, i) => {
        if (!part) return
        if (i % 2 === 1) {
            const id = `${key}-${pi}-${i}`
            const tr = paraLookup(dict, part)
            parts.push(
                UIText(part).style({
                    fontSize: fs, lineHeight: L, textDecoration: "underline",
                    color: () => (itip.value === id ? "#8a4fff" : "#333333"),
                }).onClick(() => setTip(id, tr)),
            )
        } else {
            parts.push(part)
        }
    })
    return UIText(parts).style({
        fontSize: fs, lineHeight: L, color: "#000000", width: "100%", textWrap: "pretty",
        textAlign: center ? "center" : "left",
    })
}

export const makeIslandIntro = () =>
    UIWidget(
        UIImage("TheHollowOnes/public/images/Journey.png").style({
            position: "absolute", top: 160, left: 12, right: 12, height: 260, objectFit: "contain",
        }),
        UIScrollable(
            UIColumn(ISLAND_BODY.map((t, i) => IslParagraph(t, i))).style({ gap: 10, p: 18, overflow: "visible", alignItems: "stretch" }),
        ).style({
            position: "absolute", left: 16, right: 16, top: 425, height: 300, bgColor: "#ffffff", borderRadius: 18,
        }),
        // подсказка-перевод для подчёркнутого слова
        UIText(() => itipText.value).style({
            position: "absolute", left: 24, right: 24, top: 336, textAlign: "center",
            color: "#8a4fff", fontSize: 16, fontWeight: 700, bgColor: "#fffffff2",
            borderRadius: 12, py: 6, px: 10, zIndex: 20,
            display: () => (itipText.value ? "flex" : "none"),
        }).onClick(() => { itip.value = ""; itipText.value = "" }),
        UIButton(UIText("Назад").style({ color: "#1f1f22", fontSize: 14, fontWeight: 700 }))
            .named("island-intro-back")
            .style({
                position: "absolute", left: 24, bottom: 32, width: 80, height: 52, borderRadius: 26,
                bgColor: "#a9adb3", $pressed: { opacity: 0.7 },
            })
            .onClick(() => {
                islVoices.forEach((v) => v.stop())
                islIdx = -1
                itip.value = ""
                itipText.value = ""
                introDone.value = false
                introShown.value = false
            }),
        UIButton(UIText("Далее").style({ color: "#1f1f22", fontSize: 20, fontWeight: 700 }))
            .named("island-intro-next")
            .style({
                position: "absolute", left: 112, right: 84, bottom: 32, height: 52, borderRadius: 26, bgColor: "#a9adb3",
                $pressed: { opacity: 0.8 }, display: () => (introDone.value ? "flex" : "none"),
            })
            .onClick(() => {
                islIdx = -1
                islVoices.forEach((v) => v.stop())
                itip.value = ""
                itipText.value = ""
                introShown.value = false
                startIsland()
            }),
            DevSkipButton(() => {
            islVoices.forEach((v) => v.stop())
            islIdx = -1
            itip.value = ""
            itipText.value = ""
            introShown.value = false
            startIsland()
        }),
       ).style({
        top: 0, left: 0, right: 0, bottom: 0, bgColor: "#e6e6e6",
        display: () => (introShown.value ? "flex" : "none"),
    })

const abs = (w: number, h: number) => ({ position: "absolute" as const, width: w, height: h })

const RockView = (r: Rock) =>
    (r.large ? UIImage("TheHollowOnes/public/images/bigrock.png") : UIImage("TheHollowOnes/public/images/Cartoon.png").style({ transform: "scale(2)" })).style({
        ...abs(r.w, r.h), left: r.x, top: () => r.y.value, objectFit: "contain",
    })

// Яблоко: картинка, если задана APPLE_IMAGE, иначе красный круг с листиком
const AppleView = (a: Apple) =>
    APPLE_IMAGE
        ? UIImage(APPLE_IMAGE).style({ ...abs(a.w, a.h), left: a.x, top: () => a.y.value, objectFit: "contain" })
        : UIColumn(
            UIColumn().style({ position: "absolute", top: -4, left: a.w / 2, width: 16, height: 9, borderRadius: 5, bgColor: "#3a7d2c" }),
        ).style({ ...abs(a.w, a.h), left: a.x, top: () => a.y.value, borderRadius: a.w / 2, bgColor: "#e63946" })

const Heart = (i: number) =>
    UIImage(assetIcon("tabler:heart-filled")).style({
        width: 30, height: 30, tintColor: "#ff4d6d",
        display: () => (hearts.value > i ? "flex" : "none"),
    })

const playgroundShown = signal(false)
const HERO_TEXT = "That’s how Eva became a hero on the playground. Our time."

const ChoiceButton = (label: string, name: string) =>
    UIButton(UIText(label).style({ color: "#1f1f22", fontSize: 18, fontWeight: 700 }))
        .named(name)
        .style({ height: 52, borderRadius: 26, bgColor: "#a9adb3", $pressed: { opacity: 0.7 } })

export const makePlayground = () =>
    UIWidget(
        UIImage("TheHollowOnes/public/images/playground.png").style({
            position: "absolute", top: 160, left: 12, right: 12, height: 260, objectFit: "contain",
        }),
        UIColumn(
            IslParagraph(HERO_TEXT, 0, HERO_DICTIONARY, 17, "hero", true),
        ).style({ position: "absolute", left: 16, right: 16, top: 425, p: 14, bgColor: "#ffffff", borderRadius: 18 }),
        UIColumn(
            ChoiceButton("Eva is going for a walk", "choice-walk").onClick(() => { playgroundShown.value = false; startCity() }),
        ).style({ position: "absolute", left: 40, right: 84, bottom: 32, gap: 12 }),
            DevSkipButton(() => {
            playgroundShown.value = false
            startCity()
        }),
       ).style({
        top: 0, left: 0, right: 0, bottom: 0, bgColor: "#e6e6e6",
        display: () => (playgroundShown.value ? "flex" : "none"),
    })

// Фон на всю ширину экрана (не 390 фиксированно) + запас по краям, чтобы справа не было полосы.
// Высота +2, чтобы между двумя копиями фона не было щели.
const GROUND = "TheHollowOnes/public/images/ground.png"
const BG_OVERSCAN = 8
const GroundImage = (top: () => number) =>
    UIImage(GROUND).style({
        position: "absolute", left: -BG_OVERSCAN, right: -BG_OVERSCAN, height: GAME_H + 2,
        top, objectFit: "cover",
    })

export const makeIsland = () =>
    UIWidget(
        GroundImage(() => groundY.value - GAME_H),
        GroundImage(() => groundY.value),
        UIColumn(() => apples.value.map(AppleView)).style({ ...abs(GAME_W, GAME_H), left: 0, top: 0 }),
        UIColumn(() => rocks.value.map(RockView)).style({ ...abs(GAME_W, GAME_H), left: 0, top: 0 }),
        FinishLine(),
        UIImage("TheHollowOnes/public/images/cathorse.png").style({
            ...abs(PLAYER_W, PLAYER_H), top: PLAYER_Y, left: () => playerX.value,
            objectFit: "contain", opacity: () => playerOpacity.value,
        }),
        // красный хитбокс для отладки (включается через DEBUG_HITBOX)
        UIColumn().style({
            position: "absolute",
            left: () => playerX.value + PLAYER_W * HB.left,
            top: PLAYER_Y + PLAYER_H * HB.top,
            width: PLAYER_W * (1 - HB.left - HB.right),
            height: PLAYER_H * (1 - HB.top - HB.bottom),
            bgColor: "#ff000066",
            display: DEBUG_HITBOX ? "flex" : "none",
        }),
        UIButton().style({ position: "absolute", left: 0, right: 0, top: 0, height: GAME_H }).named("island-touch").onTouchStart(ev => {
            if (gameRunning.peek()) playerX.value = Math.max(0, Math.min(GAME_W - PLAYER_W, ev.clientX - PLAYER_W / 2))
            ev.track({
                onMove: p => {
                    if (gameRunning.peek()) playerX.value = Math.max(0, Math.min(GAME_W - PLAYER_W, p.clientX - PLAYER_W / 2))
                },
            })
        }),
        UIRow(Heart(0), Heart(1), Heart(2)).style({ position: "absolute", top: 50, left: 16, gap: 6 }),
        UIColumn(
            UIColumn().style({
                height: 8, borderRadius: 4, bgColor: "#ffffff",
                width: () => `${progress.value}%`,
            }),
        ).style({ position: "absolute", top: 36, left: 16, right: 16, height: 8, borderRadius: 4, bgColor: "#00000066" }),
        // подпись во время ускорения от яблока
        UIText("SPEED UP!").style({
            position: "absolute", top: 90, left: 0, right: 0, textAlign: "center",
            color: "#ffd60a", fontSize: 24, fontWeight: 800,
            display: () => (boosting.value ? "flex" : "none"),
        }),
        UIColumn(
            UIText(() => (lost.value ? "Oh no! Try again!" : gameWon.value ? "Great! You are in the city!" : "Help Cat reach the city!")).style({ color: "#2a6f97", fontSize: 22, fontWeight: 700, textAlign: "center" }),
            UIButton(UIText("Далее").style({ color: "#1f1f22", fontSize: 18, fontWeight: 700 }))
                .named("island-next")
                .style({ height: 50, borderRadius: 25, bgColor: "#a9adb3", $pressed: { opacity: 0.7 }, display: () => (gameWon.value ? "flex" : "none") })
                .onClick(() => { islandShown.value = false; playgroundShown.value = true }),
            UIButton(UIText(() => (lost.value || gameWon.value ? "Restart" : "Start")).style({ color: "#1f1f22", fontSize: 18, fontWeight: 700 }))
                .named("island-start")
                .style({ height: 50, borderRadius: 25, bgColor: "#a9adb3", $pressed: { opacity: 0.7 } })
                .onClick(() => startGame()),
            UIButton(UIText("Назад").style({ color: "#1f1f22", fontSize: 18, fontWeight: 700 }))
                .named("island-back")
                .style({ height: 50, borderRadius: 25, bgColor: "#a9adb3", $pressed: { opacity: 0.7 } })
                .onClick(() => {
                    stopGame()
                    resetState()
                    islVoices.forEach((v) => v.stop())
                    islIdx = -1
                    itip.value = ""
                    itipText.value = ""
                    islandShown.value = false
                    introShown.value = true
                    introDone.value = true
                }),
        ).style({
            position: "absolute", left: 30, right: 30, top: 300, p: 20, gap: 16, borderRadius: 20, bgColor: "#ffffff",
            display: () => (waiting.value ? "flex" : "none"),
        }),
            DevSkipButton(() => {
            stopGame()
            resetState()
            islandShown.value = false
            playgroundShown.value = true
        }),
       ).style({
        top: 0, left: 0, right: 0, bottom: 0, bgColor: "#5a7a3a",
        display: () => (islandShown.value ? "flex" : "none"),
    })