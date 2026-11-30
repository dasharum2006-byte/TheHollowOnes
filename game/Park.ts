// Park.ts — парк, кот-подсказка, два монстра, лес с порталом и заклинание с пропущенными словами.
//
// Что тут происходит:
//  1) Ева ходит влево/вправо (зажми стрелку). Фон едет медленнее, как в городе.
//  2) Кот: через секунду появляется на 1 сек (идёт вправо) и пропадает. Если игрок не пошёл вправо,
//     появляется ещё раз на 1 сек, пробегает вправо и убегает за край экрана.
//  3) Вплотную к левому краю появляется кнопка "Into the street".
//  4) В парке появляются только ДВА монстра (один раз, без бесконечных повторов).
//  5) Дальше вправо табличка "Forest →" (заглушка), потом лес и портал (картинка портала подключается константой).
//  6) Рядом с порталом экран темнеет, звучит голос (заглушка аудио) с субтитрами,
//     потом светло-серый экран с заклинанием: слова вставляются тапом или перетаскиванием, верное = зелёное.
// Словарь для субтитров и заклинания: PORTAL_DICTIONARY (можно перенести в config.ts).
 
import { LazyAudio } from "./voice"

const growl = new LazyAudio(asset("/audio/monster_growl.wav"))
growl.volume = 0.6
growl.ungated = true                // рык монстров — фоновый звук, не ждёт кнопку звука
let growlTimer: ReturnType<typeof setInterval> | null = null

const SCREEN_W = 390
const SCREEN_H = 844
const IMG = "TheHollowOnes/public/images/"
 
// ---------- КАРТИНКИ (подставь свои) ----------
const PARK_BG = IMG + "ParkSunset.png"          // фон парка, как был (1688 в ширину)
const FOREST_BG = IMG + "ParkTwilight.png"      // ЗАГЛУШКА для леса: поставь настоящий фон леса
const PORTAL_IMAGE = IMG + "portal.png"
const CAT_SRC = IMG + "animationcat/cat_8.png"
const BG_W = 1688
const SIGN_W = 1266                              // указатель 1536x1024, масштаб по высоте экрана
 
// ---------- ТЕКСТЫ ----------
// Что говорит голос (английский) и что показываем в субтитрах
const PORTAL_SUBTITLE = "The sun and moon share an ancient light.\nEven in darkness, a brave soul can find its way.\nLet the gates between worlds open tonight."
// Перевод для себя: «Ева, вставь в заклинание нужные слова, и портал откроется.»
 
// Заклинание-заглушка: в конце каждой строки пропущено одно слово (answer).
// Хочешь другой текст, меняй before и answer, строк должно остаться 4.
const SPELL_LINES = [
    { before: "Ancient gate, I hear your", answer: "voice" },
    { before: "Open wide and show the", answer: "way" },
    { before: "Book of magic, be my", answer: "key" },
    { before: "Take me to another", answer: "world" },
]
// Порядок плиток под текстом (перемешан). Должны быть те же слова, что в answer. Можно добавить лишние слова-ловушки.
const TILE_ORDER = ["world", "key", "voice", "way"]
const SPELL_TITLE = "Complete the spell"
const SPELL_HINT = "Tap a word, then tap a blank. Or drag it."
const OPENED_TEXT = "The portal is open!"
 
// ---------- СЛОВАРЬ (английский -> русский). Работает как MOM_DICTIONARY: слова подчёркнуты, по тапу перевод ----------
const SPELL_DICTIONARY: Record<string, string> = {
    // голос и субтитры
    "put the right words": "вставь нужные слова",
    "will open": "откроется",
    "put": "вставь, положи",
    "right": "нужный, правильный",
    "words": "слова",
    "word": "слово",
    "spell": "заклинание",
    "portal": "портал",
    "open": "открыть, открыться",
    // экран заклинания
    "complete": "закончи, дополни",
    "choose": "выбери",
    "tap": "нажми",
    "drag": "перетащи",
    "blank": "пропуск",
    // строки заклинания
    "ancient": "древние",
    "gate": "врата",
    "hear": "слышать",
    "your": "твой",
    "voice": "голос",
    "wide": "широко",
    "show": "показать",
    "way": "путь",
    "magic": "магия",
    "key": "ключ",
    "take": "возьми, отвези",
    "another": "другой",
    "world": "мир",
}

export const PORTAL_DICTIONARY: Record<string, string> = {
    ...SPELL_DICTIONARY,
    "sun": "солнце",
    "moon": "луна",
    "share": "разделяют",
    "ancient light": "древний свет",
    "light": "свет",
    "even": "даже",
    "darkness": "тьма",
    "in darkness": "во тьме",
    "brave": "храбрый",
    "soul": "душа",
    "brave soul": "храбрая душа",
    "find": "найти",
    "find its way": "найти свой путь",
    "let": "пусть",
    "gates": "врата",
    "between": "между",
    "worlds": "миры",
    "between worlds": "между мирами",
    "tonight": "этой ночью",
}


 
// ---------- ГОЛОС (ЗАГЛУШКА ПОД АУДИО) ----------
const PORTAL_AUDIO = new AudioPlayer(asset("/audio/portal_open.wav"))
PORTAL_AUDIO.volume = 0.7
const endingMusic = new AudioPlayer(asset("/audio/Chapter1.mp3"))
endingMusic.volume = 0.5
// import { LazyAudio as AudioPlayer } from "./voice"            // раскомментируй вместе с кодом ниже
// const portalVoice = new AudioPlayer(asset("/audio/portal.mp3"))  // "Eva, put the right words into the spell..."
const PORTAL_VOICE_MS = 4500         // сколько ждать до экрана с заклинанием. Поставь длину аудио + 500
const playPortalVoice = () => {
    // TODO: когда будет аудио
    // portalVoice.time = 0
    // portalVoice.play()
}
const stopPortalVoice = () => {
    // portalVoice.stop()
}
 
// ---------- МИР ----------
const GROUND_Y = 724                 // линия ног Евы (как было: bottom 120 при высоте 220)
const EVA_SX = 150                   // где Ева стоит на экране (центр)
const START_POS = 400
const EDGE_NEAR = 70                 // ближе этого к левому краю появляется кнопка "Into the street"
const SPEED = 6                      // px за тик (тик = 40 мс)
const MONSTER_AT = 1000              // где в парке появляются монстры
const FOREST_START = 1500            // отсюда начинается лес (заглушка: табличка перед ним)
const SIGN_X = FOREST_START - 170
const PORTAL_X = FOREST_START + 750
const PORTAL_NEAR = 130              // насколько близко к порталу срабатывает сцена
const WORLD_END = PORTAL_X + 160
 
const pos = signal(START_POS)
const evaDir = signal<1 | -1>(1)
const evaFrame = signal(0)
type Phase = "walk" | "dark" | "puzzle" | "done"
const phase = signal<Phase>("walk")
const darkA = signal(0)
export const parkShown = signal(false)
export const portalOpen = signal(false)
 
type ParkOptions = { onStreet?: () => void; onPortalOpened?: () => void }
let handlers: ParkOptions = {}
 
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const sx = (worldX: number) => worldX - pos.value + EVA_SX      // мир -> экран
 
// ---------- ЕВА ----------
const EVA_R = Array.from({ length: 8 }, (_, i) => `${IMG}eva_walk/right_${i + 1}.png`)
const EVA_L = Array.from({ length: 8 }, (_, i) => `${IMG}eva_walk/left_${i + 1}.png`)
const evaImage = UIImage(EVA_R[0]).style({ width: 120, height: 220, objectFit: "contain" })
;[...EVA_R, ...EVA_L].forEach((src) => { preloadImage(src, { width: 120, height: 220 }).catch(() => {}) })
effect(() => {
    const frames = evaDir.value >= 0 ? EVA_R : EVA_L
    evaImage.src = frames[evaFrame.value % 8] ?? frames[0]
})
 
// ---------- КОТ ----------
const CAT_X0 = 230
const catVisible = signal(false)
const catX = signal(CAT_X0)
const catAlpha = signal(1)
const catBob = signal(0)
let catAnim: ReturnType<typeof setInterval> | null = null
let catTimeouts: ReturnType<typeof setTimeout>[] = []
 
const stopCatAnim = () => {
    if (catAnim !== null) { clearInterval(catAnim); catAnim = null }
    catVisible.value = false
    catAlpha.value = 1
    catBob.value = 0
}
 
// runOff = false: первый раз, кот неспешно идёт вправо и растворяется (1 сек)
// runOff = true : второй раз, пробегает вправо и скрывается за краем экрана
const showCat = (runOff: boolean) => {
    stopCatAnim()
    catVisible.value = true
    catX.value = CAT_X0
    let t = 0
    catAnim = setInterval(() => {
        t += 50
        catX.value += runOff ? 9 : 3
        catBob.value = (Math.floor(t / 100) % 2) * -4
        if (!runOff && t > 750) catAlpha.value = Math.max(0, 1 - (t - 750) / 250)
        if (t >= 1000 || catX.value > SCREEN_W + 10) stopCatAnim()
    }, 50)
}
 
const startCatSequence = () => {
    catTimeouts.forEach(clearTimeout)
    catTimeouts = []
    catTimeouts.push(setTimeout(() => showCat(false), 800))
    // через ~3,5 сек после первого появления: если игрок так и не пошёл вправо, кот показывает дорогу
    catTimeouts.push(setTimeout(() => {
        if (phase.peek() === "walk" && !battleOn.peek() && pos.peek() < START_POS + 60) showCat(true)
    }, 800 + 1000 + 3500))
}
 
// ---------- ДВА МОНСТРА (один раз) ----------
type ParkMonster = { id: number; hp: number; x: number; left: boolean }
const battleOn = signal(false)
const battleOver = signal(false)        // Ева проиграла
const heroHp = signal(100)
const battleMonsters = signal<ParkMonster[]>([])
const monsterAlpha = signal(0)
let monstersDone = false
let nextMonsterId = 0
let battleTimer: ReturnType<typeof setInterval> | null = null
let monsterFade: ReturnType<typeof setInterval> | null = null
 
const spawnTwo = (): ParkMonster[] => [
    { id: nextMonsterId++, hp: 100, x: 20, left: false },
    { id: nextMonsterId++, hp: 100, x: 200, left: true },
]
 
const stopBattleTimers = () => {
    if (battleTimer !== null) { clearInterval(battleTimer); battleTimer = null }
    if (monsterFade !== null) { clearInterval(monsterFade); monsterFade = null }
}
 
const monsterAttack = () => {
    if (!battleOn.peek() || battleOver.peek()) return
    const alive = battleMonsters.peek().filter((m) => m.hp > 0).length
    if (alive === 0) return
    heroHp.value = Math.max(0, heroHp.peek() - alive * 4)
    if (heroHp.peek() <= 0) {
        battleOver.value = true
        stopBattleTimers()
    }
}
 
const startBattle = () => {
    stopBattleTimers()
    heroHp.value = 100
    battleOver.value = false
    battleMonsters.value = spawnTwo()
    battleOn.value = true
    monsterAlpha.value = 0
    monsterFade = setInterval(() => {            // монстры проявляются за ~0,6 сек
        monsterAlpha.value = Math.min(1, monsterAlpha.peek() + 0.07)
        if (monsterAlpha.peek() >= 1 && monsterFade !== null) { clearInterval(monsterFade); monsterFade = null }
    }, 40)
    battleTimer = setInterval(monsterAttack, 2000)
}
 
const winBattle = () => {
    stopBattleTimers()
    battleOn.value = false
    battleMonsters.value = []
    monstersDone = true          // больше монстры в парке не появляются
}
 
const hitMonster = (amount: number) => {
    if (!battleOn.peek() || battleOver.peek()) return
    const list = battleMonsters.peek().map((m) => ({ ...m }))
    const target = list.find((m) => m.hp > 0)
    if (!target) return
    target.hp = Math.max(0, target.hp - amount)
    const alive = list.filter((m) => m.hp > 0)
    battleMonsters.value = alive
    if (alive.length === 0) winBattle()
}
 
// ---------- СЛОВАРЬ: подчёркнутые слова с переводом по тапу ----------
const tip = signal("")
const tipText = signal("")
const dictEsc = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
const dictRe = new RegExp(
    "\\b(" + Object.keys(PORTAL_DICTIONARY).sort((a, b) => b.length - a.length).map(dictEsc).join("|") + ")\\b",
    "gi",
)
const dictLookup = (s: string) => {
    const k = Object.keys(PORTAL_DICTIONARY).find((x) => x.toLowerCase() === s.toLowerCase())
    return k ? PORTAL_DICTIONARY[k] : ""
}
const clearTip = () => { tip.value = ""; tipText.value = "" }
 
const DictText = (text: string, idPrefix: string, color: string, fontSize: number) => {
    const parts: UITextPart[] = []
    text.split(dictRe).forEach((part, i) => {
        if (!part) return
        if (i % 2 === 1) {
            const id = `${idPrefix}-${i}`
            parts.push(
                UIText(part)
                    .style({ textDecoration: "underline", color: () => (tip.value === id ? "#8a4fff" : color) })
                    .onClick(() => {
                        if (tip.value === id) { clearTip(); return }
                        tip.value = id
                        tipText.value = dictLookup(part)
                        setTimeout(() => { if (tip.value === id) clearTip() }, 2500)
                    }),
            )
        } else {
            parts.push(part)
        }
    })
    return UIText(parts).style({ fontSize, lineHeight: fontSize + 6, color, textWrap: "pretty" })
}
 
// ---------- ЗАКЛИНАНИЕ (пропущенные слова) ----------
const ANSWERS = SPELL_LINES.map((l) => l.answer)
const slots = signal<string[]>(ANSWERS.map(() => ""))          // что стоит в пропуске
const status = signal<("" | "ok" | "bad")[]>(ANSWERS.map(() => ""))
const selected = signal("")                                   // выбранная плитка (тап)
const drag = signal<{ word: string; x: number; y: number } | null>(null)
let badTimeouts: ReturnType<typeof setTimeout>[] = []
 
// геометрия экрана с заклинанием (нужна для перетаскивания)
const CARD_TOP = 120
const ROW0 = CARD_TOP + 14
const ROW_H = 64
const BLANK_W = 130
const BLANK_H = 44
const SIDE = 30
const TILES_TOP = CARD_TOP + 14 + ROW_H * 4 + 90
const TILE_W = 160
const TILE_H = 54
 
const resetPuzzle = () => {
    badTimeouts.forEach(clearTimeout)
    badTimeouts = []
    slots.value = ANSWERS.map(() => "")
    status.value = ANSWERS.map(() => "")
    selected.value = ""
    drag.value = null
}
 
const setSlot = (i: number, word: string, st: "" | "ok" | "bad") => {
    const s = slots.peek().slice(); s[i] = word; slots.value = s
    const t = status.peek().slice(); t[i] = st; status.value = t
}
 
const solved = () => {
    phase.value = "done"
    PORTAL_AUDIO.play()
    portalOpen.value = true
    stopPortalVoice()
    setTimeout(() => {
        if (handlers.onPortalOpened) handlers.onPortalOpened()
    }, 2200)
}
 
const placeWord = (i: number, word: string) => {
    if (status.peek()[i] === "ok") return
    // слово не может стоять в двух пропусках сразу
    slots.peek().forEach((w, k) => { if (w === word && status.peek()[k] !== "ok") setSlot(k, "", "") })
    selected.value = ""
    if (word === ANSWERS[i]) {
        setSlot(i, word, "ok")                   // верно: загорается зелёным
        if (status.peek().every((s) => s === "ok")) solved()
    } else {
        setSlot(i, word, "bad")                  // неверно: красным и слово возвращается
        badTimeouts.push(setTimeout(() => {
            if (slots.peek()[i] === word && status.peek()[i] === "bad") setSlot(i, "", "")
        }, 900))
    }
}
 
const slotTap = (i: number) => {
    if (status.peek()[i] === "ok") return
    if (selected.peek()) { placeWord(i, selected.peek()); return }
    if (slots.peek()[i]) setSlot(i, "", "")      // тап по вставленному слову убирает его обратно
}
 
// в какой пропуск попал палец при отпускании (по высоте строки)
const slotAt = (x: number, y: number) => {
    if (x < SCREEN_W * 0.3) return -1
    for (let i = 0; i < ANSWERS.length; i++) {
        const top = ROW0 + i * ROW_H
        if (y >= top - 6 && y <= top + ROW_H + 6) return i
    }
    return -1
}
 
const GREEN = "#3ddc84"
 
const Blank = (i: number) =>
    UIButton(
        UIText(() => slots.value[i] || "").style({ color: "#1f1f22", fontSize: 18, fontWeight: 700, textAlign: "center" }),
    )
        .named(`blank-${i}`)
        .style({
            width: BLANK_W, height: BLANK_H, borderRadius: 12, justifyContent: "center", alignItems: "center",
            bgColor: () => {
                const st = status.value[i]
                if (st === "ok") return GREEN
                if (st === "bad") return "#ffb3b3"
                return selected.value ? "#cfd3ff" : "#dfe1e8"
            },
            $pressed: { opacity: 0.8 },
        })
        .onClick(() => slotTap(i))
 
const SpellRow = (i: number) =>
    UIRow(
        UIColumn(DictText(SPELL_LINES[i].before, `spell-${i}`, "#1f1f22", 17)).style({ flex: 1 }),
        Blank(i),
    ).style({
        position: "absolute", left: SIDE, right: SIDE, top: ROW0 + i * ROW_H, height: ROW_H,
        alignItems: "center", gap: 8,
    })
 
const wordUsed = (w: string) => slots.value.includes(w)
 
const Tile = (word: string) =>
    UIButton(UIText(word).style({ color: "#ffffff", fontSize: 18, fontWeight: 700, textAlign: "center" }))
        .named(`tile-${word}`)
        .style({
            width: TILE_W, height: TILE_H, borderRadius: 14, justifyContent: "center", alignItems: "center",
            bgColor: () => (selected.value === word ? "#4a2fd0" : "#7c5cff"),
            opacity: () => (wordUsed(word) ? 0.25 : drag.value && drag.value.word === word ? 0.4 : 1),
            $pressed: { opacity: 0.8 },
        })
        .onTouchStart((ev) => {
            if (wordUsed(word)) return
            const startX = ev.clientX
            const startY = ev.clientY
            let moved = false
            ev.track({
                onMove: (p) => {
                    if (!moved && Math.hypot(p.clientX - startX, p.clientY - startY) > 10) { moved = true; selected.value = word }
                    if (moved) drag.value = { word, x: p.clientX, y: p.clientY }
                },
                onEnd: () => {
                    const d = drag.peek()
                    if (moved && d) {
                        const idx = slotAt(d.x, d.y)
                        drag.value = null
                        if (idx >= 0) placeWord(idx, word)
                        else selected.value = ""
                    } else {
                        selected.value = selected.peek() === word ? "" : word    // обычный тап: выбрать / снять выбор
                    }
                },
                onCancel: () => { drag.value = null },
            })
        })
 
const makePuzzle = () =>
    UIColumn(
        UIButton().style({ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }),
        UIText(SPELL_TITLE).style({
            position: "absolute", left: 0, right: 0, top: 56, textAlign: "center",
            color: "#2b2b33", fontSize: 22, fontWeight: 700,
        }),
        UIColumn().style({
            position: "absolute", left: 16, right: 16, top: CARD_TOP, height: ROW_H * 4 + 28,
            bgColor: "#ffffff", borderRadius: 20,
        }),
        ...SPELL_LINES.map((_, i) => SpellRow(i)),
        UIText(SPELL_HINT).style({
            position: "absolute", left: 24, right: 24, top: TILES_TOP - 44, textAlign: "center",
            color: "#5b5d66", fontSize: 14,
        }),
        UIColumn(
            UIRow(...TILE_ORDER.slice(0, 2).map(Tile)).style({ gap: 14, justifyContent: "center" }),
            UIRow(...TILE_ORDER.slice(2, 4).map(Tile)).style({ gap: 14, justifyContent: "center" }),
        ).style({ position: "absolute", left: 0, right: 0, top: TILES_TOP, gap: 14 }),
        // перетаскиваемая плитка следует за пальцем
        UIColumn(UIText(() => drag.value?.word ?? "").style({ color: "#ffffff", fontSize: 18, fontWeight: 700, textAlign: "center" })).style({
            position: "absolute", width: TILE_W, height: TILE_H, borderRadius: 14, bgColor: "#7c5cffe6",
            justifyContent: "center", alignItems: "center", zIndex: 5,
            left: () => (drag.value ? drag.value.x - TILE_W / 2 : -999),
            top: () => (drag.value ? drag.value.y - TILE_H / 2 - 40 : -999),
            display: () => (drag.value ? "flex" : "none"),
        }),
    ).style({
        position: "absolute", top: 0, left: 0, right: 0, bottom: 0, bgColor: "#e5e6ea", zIndex: 70,
        display: () => (phase.value === "puzzle" ? "flex" : "none"),
    })
 
// ---------- ПОРТАЛ И СЦЕНА У ПОРТАЛА ----------
const PORTAL_W = 228
const PORTAL_H = 372
 
let portalTimeouts: ReturnType<typeof setTimeout>[] = []
let fadeTimer: ReturnType<typeof setInterval> | null = null
 
const fadeDark = (to: number, ms: number) => {
    if (fadeTimer !== null) clearInterval(fadeTimer)
    const from = darkA.peek()
    const t0 = Date.now()
    fadeTimer = setInterval(() => {
        const p = Math.min(1, (Date.now() - t0) / ms)
        darkA.value = from + (to - from) * p
        if (p >= 1 && fadeTimer !== null) { clearInterval(fadeTimer); fadeTimer = null }
    }, 40)
}
 
const startPortalScene = () => {
    if (phase.peek() !== "walk") return
    phase.value = "dark"
    clearTip()
    resetPuzzle()
    fadeDark(0.93, 700)                    // экран темнеет
    playPortalVoice()
    portalTimeouts.push(setTimeout(() => {
        stopPortalVoice()
        clearTip()
        phase.value = "puzzle"             // светло-серый экран с заклинанием
    }, PORTAL_VOICE_MS))
}
 
const PortalView = () => {
    const placeholder = UIColumn(
        UIText("PORTAL").style({ color: "#d9ffe8", fontSize: 24, fontWeight: 700, textAlign: "center" }),
    ).style({
        position: "absolute", width: PORTAL_W, height: PORTAL_H,
        border: "8px solid #8fffd0", borderRadius: PORTAL_W / 2, bgColor: "#0b2d22cc",
        alignItems: "center", justifyContent: "center",
        boxShadow: "0 0 50px #6dffc4aa",
        left: () => sx(PORTAL_X) - PORTAL_W / 2, top: GROUND_Y + 10 - PORTAL_H,
        opacity: () => (portalOpen.value ? 1 : 0.7),
    })
    if (!PORTAL_IMAGE) return placeholder
    return UIImage(PORTAL_IMAGE).style({
        position: "absolute", width: PORTAL_W, height: PORTAL_H, objectFit: "contain",
        left: () => sx(PORTAL_X) - PORTAL_W / 2, top: GROUND_Y + 10 - PORTAL_H,
        opacity: () => (portalOpen.value ? 1 : 0.8),
        boxShadow: () => (portalOpen.value ? "0 0 60px 20px #8fffd0" : "none"),
        transition: "box-shadow 1s",
    })
}
 
// Табличка-заглушка перед лесом: "Forest →"
const ForestSign = () =>
    UIColumn(
        UIColumn(UIText("Forest →").style({ color: "#ffffff", fontSize: 18, fontWeight: 700, textAlign: "center" }))
            .style({ width: 130, height: 44, borderRadius: 8, bgColor: "#8a5a2b", justifyContent: "center", alignItems: "center" }),
        UIColumn().style({ width: 12, height: 70, bgColor: "#6b4423", alignSelf: "center" }),
    ).style({
        position: "absolute", width: 130, height: 114, alignItems: "center",
        left: () => sx(SIGN_X) - 65, top: GROUND_Y - 114,
    })
 
// ---------- ЦИКЛ ----------
let walkDir = 0
let loop: ReturnType<typeof setInterval> | null = null
let tickN = 0
 
const canWalk = () => phase.peek() === "walk" && !battleOn.peek()
 
const tick = () => {
    if (walkDir !== 0 && canWalk()) {
        pos.value = clamp(pos.peek() + walkDir * SPEED, 0, WORLD_END)
        evaDir.value = walkDir > 0 ? 1 : -1
        tickN++
        if (tickN % 3 === 0) evaFrame.value = (evaFrame.peek() + 1) % 8
    } else {
        evaFrame.value = 0
    }
    if (!canWalk()) return
    if (!monstersDone && pos.peek() >= MONSTER_AT) startBattle()          // монстры: один раз
    else if (Math.abs(PORTAL_X - pos.peek()) < PORTAL_NEAR) startPortalScene()
}
 
const stopTimers = () => {
    if (loop !== null) { clearInterval(loop); loop = null }
    if (fadeTimer !== null) { clearInterval(fadeTimer); fadeTimer = null }
    stopCatAnim()
    catTimeouts.forEach(clearTimeout); catTimeouts = []
    portalTimeouts.forEach(clearTimeout); portalTimeouts = []
    badTimeouts.forEach(clearTimeout); badTimeouts = []
    stopBattleTimers()
    stopPortalVoice()
    if (growlTimer !== null) { clearInterval(growlTimer); growlTimer = null }
    growl.stop()
}
 
const resetPark = () => {
    stopTimers()
    pos.value = START_POS
    evaDir.value = 1
    evaFrame.value = 0
    phase.value = "walk"
    darkA.value = 0
    portalOpen.value = false
    battleOn.value = false
    battleOver.value = false
    battleMonsters.value = []
    monstersDone = false
    walkDir = 0
    clearTip()
    resetPuzzle()
}
 
export const startPark = (opts: ParkOptions = {}) => {
    handlers = opts
    resetPark()
    parkShown.value = true
    loop = setInterval(tick, 40)
    if (growlTimer !== null) clearInterval(growlTimer)
    growlTimer = setInterval(() => {
        if (battleOn.peek() && !battleOver.peek()) growl.play()
    }, 2000)
    startCatSequence()
}
 
const leavePark = () => {
    parkShown.value = false
    stopTimers()
}
 
// ---------- ВИДЫ ----------
const HoldButton = (name: string, dir: 1 | -1, _icon: string, side: "left" | "right") =>
    UIButton(
        (dir < 0 ? UIImage(assetIcon("tabler:arrow-left")) : UIImage(assetIcon("tabler:arrow-right")))
            .style({ width: 30, height: 30, tintColor: "#2b2b33" }),
    )
        .named(name)
        .style({
            position: "absolute", ...(side === "left" ? { left: 16 } : { right: 16 }), bottom: 32, width: 56, height: 56, borderRadius: 28,
            bgColor: "#ffffffd9", justifyContent: "center", alignItems: "center", zIndex: 20,
            display: () => (canWalkSignal() ? "flex" : "none"),
        })
        .onTouchStart((ev) => {
            walkDir = dir
            ev.track({ onEnd: () => { walkDir = 0 }, onCancel: () => { walkDir = 0 } })
        })
 
// canWalk читает сигналы, поэтому подходит для display
const canWalkSignal = () => phase.value === "walk" && !battleOn.value
 
const BackButton = () =>
    UIButton(
        UIRow(
            UIImage(assetIcon("tabler:arrow-left")).style({ width: 24, height: 24, tintColor: "#ffffff" }),
            UIText("Назад").style({ color: "#ffffff", fontSize: 16, fontWeight: 700 }),
        ).style({ gap: 6, alignItems: "center" }),
    )
        .named("park-back")
        .style({
            position: "absolute", top: 50, left: 16, height: 40, px: 14,
            borderRadius: 20, bgColor: "#00000088", zIndex: 30, $pressed: { opacity: 0.7 },
        })
        .onClick(leavePark)
 
const IntoStreetButton = () =>
    UIButton(
        UIRow(
            UIImage(assetIcon("tabler:arrow-left")).style({ width: 22, height: 22, tintColor: "#2b2b33" }),
            UIText("Into the street").style({ color: "#1f1f22", fontSize: 16, fontWeight: 700 }),
        ).style({ gap: 6, alignItems: "center" }),
    )
        .named("park-street")
        .style({
            position: "absolute", left: 16, bottom: 104, height: 46, px: 16, borderRadius: 23,
            bgColor: "#ffffffee", zIndex: 22, $pressed: { opacity: 0.7 },
            display: () => (pos.value <= EDGE_NEAR && canWalkSignal() ? "flex" : "none"),
        })
        .onClick(() => {
            leavePark()
            if (handlers.onStreet) handlers.onStreet()
        })
 
const BattleMonsterView = (m: ParkMonster) =>
    UIColumn(
        UIText(() => `HP ${m.hp}%`).style({ color: "#ffffff", fontSize: 13, fontWeight: 700, textAlign: "center" }),
        UIColumn(
            UIColumn().style({ height: 8, borderRadius: 4, bgColor: "#ff5c7a", width: `${m.hp}%` }),
        ).style({ width: 130, height: 8, borderRadius: 4, bgColor: "#00000088" }),
        UIImage(m.left
            ? "TheHollowOnes/public/images/monster_left_sprites/walk_left_1.png"
            : "TheHollowOnes/public/images/monster_sprites/walk_1.png"
        ).style({ width: 170, height: 210, objectFit: "contain" }),
    ).style({
        position: "absolute", left: m.x, top: 300, width: 180, gap: 4, alignItems: "center", zIndex: 26,
        opacity: () => monsterAlpha.value,
    })
 
export const makePark = () =>
    UIWidget(
        // фон парка (едет медленнее Евы)
        UIImage(PARK_BG).style({
            position: "absolute", top: 0, width: BG_W, height: SCREEN_H, objectFit: "cover",
            left: () => -(Math.min(pos.value, FOREST_START) / FOREST_START) * (BG_W - SCREEN_W),
        }),
        // указатель в конце парка справа
        UIImage("TheHollowOnes/public/images/ForestArrowSign.png").style({
            position: "absolute", top: 0, width: SIGN_W, height: SCREEN_H, objectFit: "cover",
            left: () => -(Math.min(pos.value, FOREST_START) / FOREST_START) * (SIGN_W - SCREEN_W),
            opacity: () => clamp((pos.value - (FOREST_START - 600)) / 300, 0, 1),
        }),
        // фон леса (заглушка), плавно проявляется у таблички
        UIImage(FOREST_BG).style({
            position: "absolute", top: 0, width: BG_W, height: SCREEN_H, objectFit: "cover",
            left: () => -(clamp(pos.value - FOREST_START, 0, WORLD_END - FOREST_START) / (WORLD_END - FOREST_START)) * (BG_W - SCREEN_W),
            opacity: () => clamp((pos.value - (FOREST_START - 120)) / 200, 0, 1),
        }),
        ForestSign(),
        PortalView(),
        // Ева
        UIColumn(evaImage).style({ position: "absolute", bottom: SCREEN_H - GROUND_Y, left: EVA_SX - 60 }),
        // кот
        UIImage(CAT_SRC).style({
            position: "absolute", width: 100, height: 100, objectFit: "contain",
            left: () => catX.value, opacity: () => catAlpha.value,
            top: () => SCREEN_H - 130 - 100 + catBob.value,
            display: () => (catVisible.value ? "flex" : "none"),
        }),
        BackButton(),
        IntoStreetButton(),
        HoldButton("park-left", -1, "tabler:arrow-left", "left"),
        HoldButton("park-right", 1, "tabler:arrow-right", "right"),
        // бой с двумя монстрами
        UIColumn().style({
            position: "absolute", top: 0, left: 0, right: 0, bottom: 0, bgColor: "#00000055", zIndex: 23,
            display: () => (battleOn.value ? "flex" : "none"),
        }),
        UIColumn(
            UIText("MONSTERS!").style({ color: "#ffffff", fontSize: 30, fontWeight: 800, textAlign: "center" }),
            UIText(() => `Eva HP ${heroHp.value}%`).style({ color: "#ffffff", fontSize: 15, fontWeight: 700, textAlign: "center" }),
            UIColumn(
                UIColumn().style({ height: 10, borderRadius: 5, bgColor: "#6dffc4", width: `${heroHp.value}%` }),
            ).style({ width: 210, height: 10, borderRadius: 5, bgColor: "#00000088" }),
        ).style({
            position: "absolute", left: 0, right: 0, top: 55, alignItems: "center", gap: 6, zIndex: 27,
            display: () => (battleOn.value ? "flex" : "none"),
        }),
        UIColumn(() => battleMonsters.value.map(BattleMonsterView)).style({
            position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 26,
            display: () => (battleOn.value ? "flex" : "none"),
        }),
        UIRow(
            UIButton(UIText("Spell  -10%").style({ color: "#ffffff", fontSize: 16, fontWeight: 700 }))
                .named("battle-spell")
                .style({ flex: 1, height: 52, borderRadius: 26, bgColor: "#7c5cff", $pressed: { opacity: 0.7 } })
                .onClick(() => hitMonster(10)),
            UIButton(UIText("Item  -20%").style({ color: "#1f1f22", fontSize: 16, fontWeight: 700 }))
                .named("battle-item")
                .style({ flex: 1, height: 52, borderRadius: 26, bgColor: "#a9adb3", $pressed: { opacity: 0.7 } })
                .onClick(() => hitMonster(20)),
        ).style({
            position: "absolute", left: 20, right: 20, bottom: 32, gap: 12, zIndex: 30,
            display: () => (battleOn.value && !battleOver.value ? "flex" : "none"),
        }),
        UIColumn(
            UIText("Eva is out of energy...").style({ color: "#ffffff", fontSize: 24, fontWeight: 700, textAlign: "center" }),
            UIButton(UIText("Try again").style({ color: "#1f1f22", fontSize: 18, fontWeight: 700 }))
                .named("battle-restart")
                .style({ width: 200, height: 52, borderRadius: 26, bgColor: "#a9adb3", $pressed: { opacity: 0.7 } })
                .onClick(() => startBattle()),
        ).style({
            position: "absolute", top: 0, left: 0, right: 0, bottom: 0, bgColor: "#000000d9",
            alignItems: "center", justifyContent: "center", gap: 20, zIndex: 50,
            display: () => (battleOn.value && battleOver.value ? "flex" : "none"),
        }),
        // экран темнеет у портала, голос и субтитры
        UIColumn().style({
            position: "absolute", top: 0, left: 0, right: 0, bottom: 0, bgColor: "#000000", zIndex: 60,
            opacity: () => darkA.value,
            display: () => (phase.value === "dark" ? "flex" : "none"),
        }),
        UIColumn(DictText(PORTAL_SUBTITLE, "sub", "#ffffff", 20)).style({
            position: "absolute", left: 24, right: 24, bottom: 180, p: 16, borderRadius: 14, bgColor: "#00000099",
            zIndex: 65, display: () => (phase.value === "dark" ? "flex" : "none"),
        }),
        // светло-серый экран с заклинанием
        makePuzzle(),
        // портал открылся
        UIColumn(
            UIText(OPENED_TEXT).style({ color: "#d9ffe8", fontSize: 28, fontWeight: 800, textAlign: "center" }),
        ).style({
            position: "absolute", left: 0, right: 0, top: 150, alignItems: "center", zIndex: 75,
            display: () => (phase.value === "done" ? "flex" : "none"),
        }),
        // подсказка с переводом слова
        UIText(() => tipText.value).style({
            position: "absolute", left: 24, right: 24, bottom: 96, textAlign: "center",
            color: "#8a4fff", fontSize: 16, fontWeight: 700, bgColor: "#ffffffee", borderRadius: 8, py: 8, px: 10,
            zIndex: 90, display: () => (tipText.value ? "flex" : "none"),
        }).onClick(clearTip),
    ).style({
        top: 0, left: 0, right: 0, bottom: 0, bgColor: "#1a2b18",
        display: () => (parkShown.value ? "flex" : "none"),
    })
 