// CatSea — игра с дельфином: плыви вперёд, двигай пальцем влево/вправо, избегай скал.
// Новое: быстрее, дельфин в 2 раза больше, финишная линия, полосы ускорения, честный хитбокс.

import { startPlaygroundPage } from "./Island"
import { DevSkipButton } from "./devSkip"
import { LazyAudio } from "./voice"

const GAME_W = 390
const GAME_H = 844

// ---------- РАЗМЕРЫ ----------
const PLAYER_W = 130                 // было 65 (x2)
const PLAYER_H = 240                 // было 120 (x2)
const PLAYER_Y = GAME_H - 300        // поднят выше, чтобы большой дельфин влез в экран

// ---------- СКОРОСТЬ ----------
const BASE_SPEED = 380               // было 170
const SPEED_GROWTH = 1.12            // во сколько раз быстрее каждые 10 секунд
const FRAME_MS = 20

// ---------- ТРАССА И ФИНИШ ----------
const TRACK_LENGTH = 14000           // длина пути в пикселях (больше число = дольше игра)
const FINISH_Y = PLAYER_Y + PLAYER_H / 2   // линия засчитывается, когда доходит до середины дельфина

// ---------- СКАЛЫ И УСКОРЕНИЕ ----------
const ROCK_GAP = 480                 // расстояние между скалами по пути (не зависит от скорости)
const BOOST_GAP = 2600               // расстояние между полосами ускорения
const BOOST_W = 110
const BOOST_H = 90
const BOOST_MULT = 1.7               // во сколько раз быстрее во время ускорения
const BOOST_TIME = 1.6               // сколько секунд длится ускорение

// ---------- ХИТБОКС ----------
// Раньше проверялся почти весь прямоугольник картинки, поэтому цеплялся хвост.
// Теперь хитбокс узкий и обрезан снизу (там хвост). Значения = доли от размера картинки.
const HB = { left: 0.30, right: 0.30, top: 0.10, bottom: 0.32 }
const ROCK_PAD = 0.15                // скалы тоже чуть "прощают" касание по краю
const DEBUG_HITBOX = false           // поставь true, чтобы увидеть красный хитбокс на экране

// Флаг: true — игра ждёт кнопку Start (до начала и после финиша)
const waiting = signal(true)

export const catSeaShown = signal(false)

// Фоновая музыка игры: громкость 0.7 (на 30% тише)
const music = new LazyAudio(asset("/audio/island_arrivals.mp3"))
music.ungated = true
music.loop = true
music.volume = 0.7
effect(() => {
    if (catSeaShown.value) {
        music.time = 0
        music.play()
    } else {
        music.stop()
    }
})

const playerX = signal((GAME_W - PLAYER_W) / 2)
const hearts = signal(3)
const progress = signal(0)
const seaY = signal(0)
const playerOpacity = signal(1)
const gameRunning = signal(false)
const gameWon = signal(false)
const finishY = signal(-500)
const boosting = signal(false)

type Rock = { id: number; x: number; y: Signal<number>; w: number; h: number; large: boolean }
type Boost = { id: number; x: number; y: Signal<number>; w: number; h: number }
const rocks = signal<Rock[]>([])
const boosts = signal<Boost[]>([])

let elapsed = 0
let dist = 0
let invincible = 0
let boostTimer = 0
let rockDist = 0
let boostDist = 0
let rockId = 0
let timer: ReturnType<typeof setInterval> | null = null

const spawnRock = () => {
    const large = Math.random() > 0.5
    const w = large ? 104 : 110                                                                                    
   const h = large ? 98 : 100
    rocks.value = [...rocks.value, { id: rockId++, x: Math.random() * (GAME_W - w), y: signal(-h), w, h, large }]
}

const spawnBoost = () => {
    boosts.value = [...boosts.value, { id: rockId++, x: Math.random() * (GAME_W - BOOST_W), y: signal(-BOOST_H), w: BOOST_W, h: BOOST_H }]
}

type R = { x: number; y: number; w: number; h: number }
const overlap = (a: R, b: R) =>
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y

// Хитбокс дельфина: узкий, без хвоста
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

const boostBox = (b: Boost): R => ({ x: b.x, y: b.y.peek(), w: b.w, h: b.h })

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
    boostDist = 0
    hearts.value = 3
    progress.value = 0
    rocks.value = []
    boosts.value = []
    seaY.value = 0
    finishY.value = -500
    boosting.value = false
    playerOpacity.value = 1
    playerX.value = (GAME_W - PLAYER_W) / 2
    gameWon.value = false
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
    BASE_SPEED * Math.pow(SPEED_GROWTH, Math.floor(elapsed / 10)) * (boostTimer > 0 ? BOOST_MULT : 1)

function update() {
    if (!gameRunning.peek()) return
    const dt = FRAME_MS / 1000
    elapsed += dt

    if (boostTimer > 0) {
        boostTimer = Math.max(0, boostTimer - dt)
        boosting.value = boostTimer > 0
    }

    const speed = currentSpeed()
    const step = speed * dt
    dist += step

    progress.value = Math.min(100, (dist / TRACK_LENGTH) * 100)
    seaY.value = (seaY.peek() + step) % GAME_H
    // линия финиша едет вниз вместе с морем и доходит до дельфина ровно в конце трассы
    finishY.value = FINISH_Y + (dist - TRACK_LENGTH)

    if (invincible > 0) {
        invincible = Math.max(0, invincible - dt)
        playerOpacity.value = Math.floor(invincible * 6) % 2 === 0 ? 0.35 : 1
    } else {
        playerOpacity.value = 1
    }

    // Спавн по пройденному расстоянию, поэтому плотность скал одинаковая на любой скорости.
    // Перед финишем скалы и полосы не спавнятся, чтобы финиш был чистым.
    const canSpawn = dist < TRACK_LENGTH - PLAYER_Y - 150
    rockDist += step
    if (rockDist >= ROCK_GAP) { rockDist = 0; if (canSpawn) spawnRock() }
    boostDist += step
    if (boostDist >= BOOST_GAP) { boostDist = 0; if (canSpawn) spawnBoost() }

    for (const r of rocks.peek()) r.y.value = r.y.peek() + step
    for (const b of boosts.peek()) b.y.value = b.y.peek() + step

    const aliveRocks = rocks.peek().filter(r => r.y.peek() < GAME_H + 100)
    if (aliveRocks.length !== rocks.peek().length) rocks.value = aliveRocks
    const aliveBoosts = boosts.peek().filter(b => b.y.peek() < GAME_H + 100)
    if (aliveBoosts.length !== boosts.peek().length) boosts.value = aliveBoosts

    const pb = playerBox()

    // полосы ускорения
    for (const b of boosts.peek()) {
        if (overlap(pb, boostBox(b))) {
            boostTimer = BOOST_TIME
            boosting.value = true
            boosts.value = boosts.peek().filter(i => i.id !== b.id)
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
                    resetState()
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

// Вызывается из room.ts после нажатия Play
export const startCatSea = () => {
    catSeaShown.value = true
    stopGame()
    resetState()
    waiting.value = true
}

const abs = (w: number, h: number) => ({ position: "absolute" as const, width: w, height: h })

const RockView = (r: Rock) =>
    (r.large ? UIImage("TheHollowOnes/public/images/bigrock.png") : UIImage("TheHollowOnes/public/images/smallrock.png")).style({
        ...abs(r.w, r.h), left: r.x, top: () => r.y.value, objectFit: "contain",
    })

// Полоса ускорения: жёлтая плашка со стрелками. Картинки не нужны.
const BoostView = (b: Boost) =>
    UIColumn(
        UIText("▲▲▲").style({ color: "#7a4b00", fontSize: 26, fontWeight: 800, textAlign: "center" }),
        UIText("▲▲▲").style({ color: "#7a4b00", fontSize: 26, fontWeight: 800, textAlign: "center" }),
    ).style({
        ...abs(b.w, b.h), left: b.x, top: () => b.y.value,
        bgColor: "#ffd60acc", borderRadius: 14, justifyContent: "center",
    })

// Клетчатая финишная линия на всю ширину
const CHECK = 30
const checkerRow = (offset: number) =>
    UIRow(
        ...Array.from({ length: Math.ceil(GAME_W / CHECK) }, (_, i) =>
            UIColumn().style({ flex: 1, height: CHECK, bgColor: (i + offset) % 2 === 0 ? "#ffffff" : "#111111" }),
        ),
    ).style({ width: "100%", flexGrow: 1 })

const FinishLine = () =>
    UIColumn(checkerRow(0), checkerRow(1)).style({
        position: "absolute", left: 0, right: 0, height: CHECK * 2,
        top: () => finishY.value - CHECK, // центр линии = finishY
        display: () => (finishY.value > -CHECK * 2 && finishY.value < GAME_H + CHECK * 2 ? "flex" : "none"),
    })

const Heart = (i: number) =>
    UIImage(assetIcon("tabler:heart-filled")).style({
        width: 30, height: 30, tintColor: "#ff4d6d",
        display: () => (hearts.value > i ? "flex" : "none"),
    })

export const makeCatSea = () =>
    UIWidget(
           UIImage("TheHollowOnes/public/images/seagame.png").style({                                                     
       position: "absolute", left: 0, right: 0, height: GAME_H,                                                   
       top: () => seaY.value - GAME_H, objectFit: "cover",                                                        
   }),                                                                                                            
   UIImage("TheHollowOnes/public/images/seagame.png").style({                                                     
       position: "absolute", left: 0, right: 0, height: GAME_H,                                                   
       top: () => seaY.value, objectFit: "cover",                                                                 
   }),       
        FinishLine(),
        UIColumn(() => boosts.value.map(BoostView)).style({ ...abs(GAME_W, GAME_H), left: 0, top: 0 }),
        UIColumn(() => rocks.value.map(RockView)).style({ ...abs(GAME_W, GAME_H), left: 0, top: 0 }),
        UIImage("TheHollowOnes/public/images/catd.png").style({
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
        UIButton().style({ ...abs(GAME_W, GAME_H), left: 0, top: 0 }).named("sea-touch").onTouchStart(ev => {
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
        // подпись во время ускорения
        UIText("SPEED UP!").style({
            position: "absolute", top: 90, left: 0, right: 0, textAlign: "center",
            color: "#ffd60a", fontSize: 24, fontWeight: 800,
            display: () => (boosting.value ? "flex" : "none"),
        }),
        UIColumn(
            UIText(() => (gameWon.value ? "Well done! You've reached the island!" : "Help Cat reach the island!")).style({ color: "#2a6f97", fontSize: 22, fontWeight: 700, textAlign: "center" }),
            UIButton(UIText(() => (gameWon.value ? "Restart" : "Start")).style({ color: "#1f1f22", fontSize: 18, fontWeight: 700 }))
                .named("sea-start")
                .style({ height: 50, borderRadius: 25, bgColor: "#a9adb3", $pressed: { opacity: 0.7 } })
                .onClick(() => startGame()),
            UIButton(UIText("Далее").style({ color: "#1f1f22", fontSize: 18, fontWeight: 700 }))
                .named("sea-next")
                .style({
                    height: 50, borderRadius: 25, bgColor: "#a9adb3", $pressed: { opacity: 0.8 },
                    display: () => (gameWon.value ? "flex" : "none"),
                })
                .onClick(() => { stopGame(); catSeaShown.value = false; startPlaygroundPage() }),
        ).style({
            position: "absolute", left: 30, right: 30, top: 300, p: 20, gap: 16, borderRadius: 20, bgColor: "#ffffff",
            display: () => (waiting.value ? "flex" : "none"),
        }),
            DevSkipButton(() => {
            stopGame()
            catSeaShown.value = false
            startPlaygroundPage()
        }),
       ).style({
        top: 0, left: 0, right: 0, bottom: 0, bgColor: "#2a6f97",
        display: () => (catSeaShown.value ? "flex" : "none"),
    })