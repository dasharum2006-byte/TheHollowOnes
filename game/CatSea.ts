// CatSea — игра с дельфином: плыви вперёд, двигай пальцем влево/вправо, избегай скал.
const GAME_W = 390
const GAME_H = 844
const PLAYER_W = 65
const PLAYER_H = 120
const PLAYER_Y = GAME_H - 190
const BASE_SPEED = 170
const GAME_DURATION = 40
const FRAME_MS = 20

// Флаг: true — игра ждёт кнопку Start (до начала и после финиша)
const waiting = signal(true)

export const catSeaShown = signal(false)

const playerX = signal((GAME_W - PLAYER_W) / 2)
const hearts = signal(3)
const progress = signal(0)
const seaY = signal(0)
const playerOpacity = signal(1)
const gameRunning = signal(false)
const gameWon = signal(false)

type Rock = { id: number; x: number; y: Signal<number>; w: number; h: number; large: boolean }
const rocks = signal<Rock[]>([])

let elapsed = 0
let invincible = 0
let spawnTimer = 0
let rockId = 0
let timer: ReturnType<typeof setInterval> | null = null

const spawnRock = () => {
    const large = Math.random() > 0.5
    const w = large ? 90 : 55
    const h = large ? 85 : 50
    rocks.value = [...rocks.value, { id: rockId++, x: Math.random() * (GAME_W - w), y: signal(-h), w, h, large }]
}

const hit = (r: Rock) => {
    const p = 12
    const y = r.y.peek()
    const px = playerX.peek()
    return px + p < r.x + r.w - p && px + PLAYER_W - p > r.x + p &&
        PLAYER_Y + p < y + r.h - p && PLAYER_Y + PLAYER_H - p > y + p
}

const stopGame = () => {
    gameRunning.value = false
    if (timer !== null) { clearInterval(timer); timer = null }
}

const startGame = () => {
    stopGame()
    elapsed = 0
    invincible = 0
    spawnTimer = 0
    hearts.value = 3
    progress.value = 0
    rocks.value = []
    seaY.value = 0
    playerOpacity.value = 1
    playerX.value = (GAME_W - PLAYER_W) / 2
    gameWon.value = false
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
}

function update() {
    if (!gameRunning.peek()) return
    const dt = FRAME_MS / 1000
    elapsed += dt
    const speed = BASE_SPEED * Math.pow(1.1, Math.floor(elapsed / 10))
    progress.value = Math.min(100, (elapsed / GAME_DURATION) * 100)
    seaY.value = (seaY.peek() + speed * dt) % GAME_H

    if (invincible > 0) {
        invincible = Math.max(0, invincible - dt)
        playerOpacity.value = Math.floor(invincible * 6) % 2 === 0 ? 0.35 : 1
    } else {
        playerOpacity.value = 1
    }

    spawnTimer += dt
    if (spawnTimer >= 1.5) { spawnTimer = 0; spawnRock() }

    for (const r of rocks.peek()) r.y.value = r.y.peek() + speed * dt
    const alive = rocks.peek().filter(r => r.y.peek() < GAME_H + 100)
    if (alive.length !== rocks.peek().length) rocks.value = alive

    if (invincible <= 0) {
        for (const r of rocks.peek()) {
            if (hit(r)) {
                rocks.value = rocks.peek().filter(i => i.id !== r.id)
                hearts.value = hearts.peek() - 1
                if (hearts.peek() <= 0) {
                    stopGame()
                    elapsed = 0; invincible = 0; spawnTimer = 0
                    hearts.value = 3
                    progress.value = 0
                    rocks.value = []
                    seaY.value = 0
                    playerOpacity.value = 1
                    playerX.value = (GAME_W - PLAYER_W) / 2
                    gameWon.value = false
                    waiting.value = true
                    return
                }
                invincible = 1.5
                break
            }
        }
    }

    if (progress.peek() >= 100) finishGame()
}

// Вызывается из room.ts после нажатия Play
export const startCatSea = () => {
    catSeaShown.value = true
    stopGame()
    gameWon.value = false
    waiting.value = true
}

const abs = (w: number, h: number) => ({ position: "absolute" as const, width: w, height: h })

const RockView = (r: Rock) =>
    (r.large ? UIImage("TheHollowOnes/public/images/bigrock.png") : UIImage("TheHollowOnes/public/images/smallrock.png")).style({
        ...abs(r.w, r.h), left: r.x, top: () => r.y.value, objectFit: "contain",
    })

const Heart = (i: number) =>
    UIImage(assetIcon("tabler:heart-filled")).style({
        width: 30, height: 30, tintColor: "#ff4d6d",
        display: () => (hearts.value > i ? "flex" : "none"),
    })

export const makeCatSea = () =>
    UIWidget(
        UIImage("TheHollowOnes/public/images/seagame.png").style({ ...abs(GAME_W, GAME_H), left: 0, top: () => seaY.value - GAME_H, objectFit: "cover" }),
        UIImage("TheHollowOnes/public/images/seagame.png").style({ ...abs(GAME_W, GAME_H), left: 0, top: () => seaY.value, objectFit: "cover" }),
        UIColumn(() => rocks.value.map(RockView)).style({ ...abs(GAME_W, GAME_H), left: 0, top: 0 }),
        UIImage("TheHollowOnes/public/images/catd.png").style({
            ...abs(PLAYER_W, PLAYER_H), top: PLAYER_Y, left: () => playerX.value,
            objectFit: "contain", opacity: () => playerOpacity.value,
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
        UIColumn(
            UIText(() => (gameWon.value ? "Well done! You've reached the island!" : "Help Cat reach the island!")).style({ color: "#2a6f97", fontSize: 22, fontWeight: 700, textAlign: "center" }),
            UIButton(UIText("Start").style({ color: "#1a1028", fontSize: 18, fontWeight: 700 }))
                .named("sea-start")
                .style({ height: 50, borderRadius: 25, bgColor: "#c9a7ff", $pressed: { opacity: 0.8 } })
                .onClick(() => startGame()),
        ).style({
            position: "absolute", left: 30, right: 30, top: 300, p: 20, gap: 16, borderRadius: 20, bgColor: "#ffffff",
            display: () => (waiting.value ? "flex" : "none"),
        }),
    ).style({
        top: 0, left: 0, right: 0, bottom: 0, bgColor: "#2a6f97",
        display: () => (catSeaShown.value ? "flex" : "none"),
    })
