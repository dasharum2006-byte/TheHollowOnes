// StrangeBook.ts — книга Legends and Myths из рюкзака.
// 8 страниц: 4 текста + 4 иллюстрации.
// На каждом тексте спрятаны 4 слова: их вставляют из банка слов
// (тап по слову → тап по пропуску, либо перетащить пальцем).
// Верно — пропуск и слово загораются зелёным; неверно — красным, слово возвращается в банк.
// Тап по слову в тексте показывает перевод над словом (словарик под каждый текст).
import { LazyAudio } from "./voice"

export const strangeBookShown = signal(false)
const gardenBookMode = signal(false)
let onGardenSpellComplete: (() => void) | null = null
// const IMG = "TheHollowOnes/public/images/"

type WordDict = Record<string, string>

// ============================ СЛОВАРИКИ ============================

const DICT_GODDESS: WordDict = {
    long: "давно",
    ago: "назад",
    world: "мир",
    young: "юный",
    goddess: "богиня",
    moon: "луна",
    watched: "наблюдала",
    over: "над",
    night: "ночь",
    protected: "защищала",
    people: "людей",
    dark: "тёмных",
    creatures: "существ",
    guided: "вела",
    lost: "заблудившихся",
    travelers: "путников",
    silver: "серебряный",
    light: "свет",
    magic: "магия",
    hidden: "спрятана",
    ancient: "древней",
    book: "книга",
    only: "только",
    person: "человек",
    brave: "храбрый",
    heart: "сердце",
    could: "мог",
    unlock: "раскрыть",
    power: "сила",
    day: "день",
    disappeared: "исчезла",
    was: "была",
}

const DICT_SUPERSPEED: WordDict = {
    faster: "быстрее",
    than: "чем",
    fairies: "фей",
    witches: "ведьм",
    bridges: "мосты",
    houses: "дома",
    hedges: "изгороди",
    ditches: "канавы",
    charging: "несущийся",
    along: "вдоль",
    like: "словно",
    troops: "войска",
    battle: "битва",
    meadows: "луга",
    horses: "кони",
    cattle: "скот",
    sights: "виды",
    hill: "холм",
    plain: "равнина",
    fly: "летят",
    thick: "густо",
    driving: "проливной",
    rain: "дождь",
    wink: "мгновение",
    eye: "глаз",
    painted: "раскрашенные",
    stations: "станции",
    whistle: "свистят",
    by: "мимо",
}

const DICT_CURE: WordDict = {
    wandered: "бродил",
    lonely: "одинокий",
    cloud: "облако",
    floats: "плывёт",
    high: "вышина",
    vales: "долины",
    hills: "холмы",
    saw: "увидел",
    crowd: "толпа",
    host: "множество",
    golden: "золотых",
    daffodils: "нарциссов",
    beside: "возле",
    lake: "озеро",
    beneath: "под",
    trees: "деревьями",
    fluttering: "трепеща",
    dancing: "танцуя",
    breeze: "ветерок",
}

const DICT_STRENGTH: WordDict = {
    whenever: "когда бы ни",
    moon: "луна",
    stars: "звёзды",
    set: "зашли",
    wind: "ветер",
    high: "сильный",
    night: "ночь",
    long: "долго",
    dark: "темнота",
    wet: "сырость",
    man: "человек",
    goes: "едет",
    riding: "верхом",
    late: "поздно",
    fires: "костры",
    out: "погасли",
    why: "почему",
    gallop: "скачет",
    about: "вокруг",
}

// ============================ ТЕКСТЫ ============================

const GODDESS_TEXT = [
    "Long ago, when the world was young, the Goddess of the Moon watched over the night.",
    "She protected people from dark creatures and guided lost travelers with her silver light.",
    "Her magic was hidden in an ancient book. Only a person with a brave heart could unlock its power.",
    "One day, the goddess disappeared, and the book was lost.",
]
const SUPerspeed_TEXT = [
    "Faster than fairies, faster than witches,",
    "Bridges and houses, hedges and ditches;",
    "And charging along like troops in a battle,",
    "All through the meadows the horses and cattle:",
    "All of the sights of the hill and the plain",
    "Fly as thick as driving rain;",
    "And ever again, in the wink of an eye,",
    "Painted stations whistle by.",
]
const CURE_TEXT = [
    "I wandered lonely as a cloud",
    "That floats on high o'er vales and hills,",
    "When all at once I saw a crowd,",
    "A host, of golden daffodils;",
    "Beside the lake, beneath the trees,",
    "Fluttering and dancing in the breeze.",
]
const STRENGTH_TEXT = [
    "Whenever the moon and stars are set,",
    "Whenever the wind is high,",
    "All night long in the dark and wet,",
    "A man goes riding by.",
    "Late in the night when the fires are out,",
    "Why does he gallop and gallop about?",
]

// ============================ СОСТОЯНИЕ ============================

type SlotStatus = "" | "ok" | "bad"

type Puzzle = {
    words: string[]                 // спрятанные слова (они же ответы)
    slots: Signal<string>[]         // что сейчас вставлено в пропуск
    status: Signal<SlotStatus>[]    // пусто / верно / неверно
}

const page = signal(0)
const tip = signal("")
const tipText = signal("")
const tipX = signal(0)
const tipY = signal(0)
const selected = signal("")        // выбранное слово из банка (тап)
const drag = signal<{ word: string; x: number; y: number } | null>(null)
const blankEls = new Map<string, UIButton>()
let tipSeq = 0

const norm = (s: string) => s.toLowerCase().replace(/[^a-z']/g, "")
const blankW = (w: string) => Math.max(44, Math.min(120, w.length * 8 + 16))

type BookPage = {
    image: string
    title?: string
    text?: string[]
    author?: string
    fs?: number
    center?: boolean
    dir?: WordDict
    blanks?: string[]
    puzzle?: Puzzle
}

const makePuzzle = (words: string[]): Puzzle => ({
    words,
    slots: words.map(() => signal("")),
    status: words.map(() => signal<SlotStatus>("")),
})

// Страницы идут парами: текст на чистом листе, затем иллюстрация.
const PAGES: BookPage[] = [
    { image: "TheHollowOnes/public/images/8.png", title: "The Goddess of the Moon", text: GODDESS_TEXT, fs: 17, dir: DICT_GODDESS, blanks: ["goddess", "protected", "ancient", "brave"] },
    { image: "TheHollowOnes/public/images/Goddess.png" },
    { image: "TheHollowOnes/public/images/9.png", title: "Superspeed", text: SUPerspeed_TEXT, author: "written by Robert Louis Stevenson", fs: 16, center: true, dir: DICT_SUPERSPEED, blanks: ["fairies", "battle", "meadows", "painted"] },
    { image: "TheHollowOnes/public/images/Railway.png" },
    { image: "TheHollowOnes/public/images/10.png", title: "Cure", text: CURE_TEXT, author: "written by William Wordsworth", fs: 16, center: true, dir: DICT_CURE, blanks: ["lonely", "crowd", "daffodils", "breeze"] },
    { image: "TheHollowOnes/public/images/Enchanted.png" },
    { image: "TheHollowOnes/public/images/11.png", title: "Strength", text: STRENGTH_TEXT, author: "written by Robert Louis Stevenson", fs: 16, center: true, dir: DICT_STRENGTH, blanks: ["moon", "wind", "riding", "gallop"] },
    { image: "TheHollowOnes/public/images/Moonlit.png" },
]

PAGES.forEach((p) => {
    if (p.blanks) p.puzzle = makePuzzle(p.blanks)
    preloadImage(p.image, {
        width: 390,
        height: 844
    }).catch((err) => {
        console.log("Image loading error:", p.image, err)
    })
})
export const openGardenBook = (onComplete: () => void) => {
    gardenBookMode.value = true
    onGardenSpellComplete = onComplete

    page.value = 0
    selected.value = ""
    drag.value = null

    const puzzle = PAGES[0].puzzle

    if (puzzle) {
        puzzle.slots.forEach(s => s.value = "")
        puzzle.status.forEach(s => s.value = "")
    }

    strangeBookShown.value = true
}

// Озвучка текстовых страниц: включается сама при открытии страницы, обрывается при смене страницы или закрытии книги
const voiceGoddess = new LazyAudio(asset("/audio/goddess.mp3"))
const voiceSpeed = new LazyAudio(asset("/audio/superspeed.mp3"))
const voiceCure = new LazyAudio(asset("/audio/cure.mp3"))
const voiceStrength = new LazyAudio(asset("/audio/strength.mp3"))
const pageVoices: Array<LazyAudio | null> = [voiceGoddess, null, voiceSpeed, null, voiceCure, null, voiceStrength, null]
pageVoices.forEach((v) => { if (v) v.ungated = true })

effect(() => {
    const shown = strangeBookShown.value
    const p = page.value
    pageVoices.forEach((v) => { if (v) v.stop() })
    const v = pageVoices[p]
    if (shown && v) { v.time = 0; v.play() }
})

const clearTip = () => { tip.value = ""; tipText.value = "" }

const showTip = (id: string, translation: string, ev: ClickEvent) => {
    if (tip.value === id) { clearTip(); return }
    const r = ev.target.getBoundingClientRect()
    if (r) {
        tipX.value = r.left + r.width / 2
        tipY.value = r.top - 6
    } else {
        tipX.value = ev.clientX
        tipY.value = ev.clientY - 18
    }
    tip.value = id
    tipText.value = translation
    setTimeout(() => { if (tip.value === id) clearTip() }, 2600)
}

const goPage = (delta: number) => {
    if (gardenBookMode.peek()) return

    clearTip()
    selected.value = ""
    drag.value = null

    page.value = Math.max(
        0,
        Math.min(PAGES.length - 1, page.value + delta)
    )
}

// ============================ ЛОГИКА ПРОПУСКОВ ============================

const resetBad = (pz: Puzzle, i: number, word: string) =>
    setTimeout(() => {
        if (pz.slots[i].value === word && pz.status[i].value === "bad") {
            pz.slots[i].value = ""
            pz.status[i].value = ""
        }
    }, 900)

const placeWord = (pz: Puzzle, i: number, word: string) => {
    if (pz.status[i].value === "ok") return
    selected.value = ""
    // одно слово не может стоять в двух пропусках сразу — возвращаем его из других
    pz.slots.forEach((s, k) => {
        if (k !== i && s.value === word && pz.status[k].value !== "ok") {
            s.value = ""
            pz.status[k].value = ""
        }
    })
    if (norm(word) === norm(pz.words[i])) {
    pz.slots[i].value = word
    pz.status[i].value = "ok"

    if (
        gardenBookMode.peek() &&
        pz === PAGES[0].puzzle &&
        pz.status.every(s => s.value === "ok")
    ) {
        gardenBookMode.value = false

        const callback = onGardenSpellComplete
        onGardenSpellComplete = null

        setTimeout(() => {
            strangeBookShown.value = false

            if (callback) callback()
        }, 800)
    }
} else {
        pz.slots[i].value = word           // неверно — красным и слово возвращается в банк
        pz.status[i].value = "bad"
        resetBad(pz, i, word)
    }
}

const dropAt = (pi: number, pz: Puzzle, x: number, y: number, word: string) => {
    for (let i = 0; i < pz.words.length; i++) {
        const r = blankEls.get(`${pi}-${i}`)?.getBoundingClientRect()
        if (!r || r.width <= 0) continue
        if (x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 14 && y <= r.bottom + 14) {
            placeWord(pz, i, word)
            return
        }
    }
    selected.value = ""
}

// ============================ ВИДЖЕТЫ ============================

const WordRun = (token: string, dict: WordDict | undefined, fs: number) => {
    const tr = dict?.[norm(token)]
    if (!tr) {
        return UIText(token).style({ fontSize: fs, lineHeight: Math.round(fs * 1.45), color: "#4a3320" })
    }
    const id = `w${tipSeq++}`
    return UIText(token)
        .style({
            fontSize: fs, lineHeight: Math.round(fs * 1.45),
            textDecoration: "underline", color: () => (tip.value === id ? "#8a4fff" : "#4a3320"),
        })
        .onClick((ev) => showTip(id, tr, ev))
}

const BlankBox = (pz: Puzzle, i: number, pi: number) =>
    UIButton(
        UIText(() => pz.slots[i].value).style({ color: "#ffffff", fontSize: 14, fontWeight: 700, textAlign: "center" }),
    )
        .named(`book-blank-${pi}-${i}`)
        .style({
            height: 24, minWidth: blankW(pz.words[i]), borderRadius: 7, px: 5,
            justifyContent: "center", alignItems: "center",
            bgColor: () => {
                const st = pz.status[i].value
                if (st === "ok") return "#3f9a55"
                if (st === "bad") return "#c0392b"
                return selected.value ? "#d9caa8" : "#dfd3b6"
            },
            border: () => (pz.status[i].value === "" ? "1px dashed #b8a684" : "1px solid transparent"),
            $pressed: { opacity: 0.75 },
        })
        .onClick(() => {
            if (pz.status[i].value === "ok") return
            if (selected.value) { placeWord(pz, i, selected.value); return }
            if (pz.slots[i].value) { pz.slots[i].value = ""; pz.status[i].value = "" }
        })

const TextLine = (line: string, pz: Puzzle, pi: number, dict: WordDict | undefined, fs: number, center: boolean) => {
    const used = new Set<string>()
    const nodes: UINode[] = []
    line.split(/\s+/).forEach((token) => {
        const key = norm(token)
        const bi = pz.words.findIndex((w) => norm(w) === key)
        if (bi >= 0 && !used.has(key)) {
            used.add(key)
            const node = BlankBox(pz, bi, pi)
            blankEls.set(`${pi}-${bi}`, node)
            nodes.push(node)
        } else {
            nodes.push(WordRun(token, dict, fs))
        }
    })
    return UIRow(nodes).style({ 
        width: "100%", gap: 3, flexWrap: "wrap", alignItems: "center",
        justifyContent: center ? "center" : "flex-start",
        marginBottom: center ? 3 : 6,
    })
}

const Chip = (pz: Puzzle, word: string, pi: number) => {
    const i = pz.words.indexOf(word)
    return UIButton(UIText(word).style({ color: "#ffffff", fontSize: 14.5, fontWeight: 700 }))
        .named(`book-chip-${pi}-${i}`)
        .style({
            height: 32, px: 10, borderRadius: 9,
            justifyContent: "center", alignItems: "center",
            bgColor: () => {
                if (pz.status[i].value === "ok") return "#3f9a55"
                if (selected.value === word) return "#2b2b2b"
                return "#4a4a4a"
            },
            border: () => (selected.value === word ? "2px solid #f0c060" : "2px solid transparent"),
            opacity: () => (pz.status[i].value === "ok" ? 1 : drag.value && drag.value.word === word ? 0.4 : 1),
            $pressed: { opacity: 0.8 },
        })
        .onTouchStart((ev) => {
            if (pz.status[i].value === "ok") return
            const sx = ev.clientX
            const sy = ev.clientY
            let moved = false
            ev.track({
                onMove: (m) => {
                    if (!moved && Math.hypot(m.clientX - sx, m.clientY - sy) > 10) {
                        moved = true
                        selected.value = word
                    }
                    if (moved) drag.value = { word, x: m.clientX, y: m.clientY }
                },
                onEnd: () => {
                    const d = drag.peek()
                    if (moved && d) {
                        drag.value = null
                        dropAt(pi, pz, d.x, d.y, word)
                    } else {
                        selected.value = selected.peek() === word ? "" : word
                    }
                },
                onCancel: () => { drag.value = null },
            })
        })
}

const PageView = (p: BookPage, i: number) => {
    const base = UIImage(p.image).style({
        position: "absolute",
        top: 0,
        left: 0,
        width: 390,
        height: 844,
        objectFit: "fill",
    })
    const visible = () => (page.value === i ? "flex" : "none")
    if (!p.text || !p.puzzle) {
        return UIColumn(base).style({
            position: "absolute", top: 0, left: 0, right: 0, bottom: 0, display: visible,
        })
    }
    const pz = p.puzzle
    const fs = p.fs ?? 15
    const children: UINode[] = [
        UIText(p.title ?? "").style({
            textAlign: "center", color: "#3f2412", fontSize: 25, fontWeight: 800, lineHeight: 30,
            width: "100%",
        }),
        UIColumn().style({ height: 14 }),
    ]
    ;(p.text ?? []).forEach((line) => children.push(TextLine(line, pz, i, p.dir, fs, !!p.center)))
    if (p.author) {
        children.push(UIColumn().style({ height: 14 }))
        children.push(UIText(p.author).style({
            textAlign: "center", color: "#7a5c3e", fontSize: 12.5, lineHeight: 17, fontStyle: "italic",
            width: "100%",
        }))
    }
    // банк слов
    children.push(UIColumn().style({ height: 18 }))
    children.push(
        UIRow(...pz.words.map((w) => Chip(pz, w, i))).style({
            width: "100%", gap: 7, flexWrap: "wrap", justifyContent: "center",
        }),
    )
    children.push(
        UIText(() => (pz.status.every((s) => s.value === "ok") ? "✓ Все слова на месте" : "")).style({
            textAlign: "center", color: "#3f9a55", fontSize: 13, fontWeight: 700, width: "100%", mt: 10,
            display: () => (pz.status.every((s) => s.value === "ok") ? "flex" : "none"),
        }),
    )
    return UIColumn(
        base,
        UIColumn(...children).style({
            position: "absolute", top: 140, left: 34, right: 34,
            alignItems: "stretch",
        }),
    ).style({
        position: "absolute", top: 0, left: 0, right: 0, bottom: 0, display: visible,
    })
}

// Иконки стрелок — инлайновым SVG (assetIcon в headless-сборке не инлайнится).
const ARROW_LEFT = SvgSource('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M5 12l6 6m-6-6l6-6"/></svg>')
const ARROW_RIGHT = SvgSource('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14m-6 6l6-6m-6-6l6 6"/></svg>')

const ArrowImage = (direction: -1 | 1, size: number, tint: string) =>
    UIImage(direction < 0 ? ARROW_LEFT : ARROW_RIGHT).style({ width: size, height: size, tintColor: tint })

const ArrowButton = (direction: -1 | 1) =>
    UIButton(ArrowImage(direction, 28, "#3a2a20"))
        .named(direction < 0 ? "strange-prev" : "strange-next")
        .style({
            position: "absolute", bottom: 32,
            left: direction < 0 ? 16 : undefined,
            right: direction > 0 ? 16 : undefined,
            width: 56, height: 56, borderRadius: 28,
            bgColor: "#ffffffe0", justifyContent: "center", alignItems: "center",
            zIndex: 5, $pressed: { opacity: 0.7 },
            display: () => (direction < 0
                ? (page.value > 0 ? "flex" : "none")
                : (page.value < PAGES.length - 1 ? "flex" : "none")),
        })
        .onClick(() => goPage(direction))

export const makeStrangeBook = () =>
    UIWidget(
        ...PAGES.map(PageView),
        UIButton(
            UIRow(
                ArrowImage(-1, 24, "#ffffff"),
                UIText("Назад").style({ color: "#ffffff", fontSize: 16, fontWeight: 700 }),
            ).style({ gap: 6, alignItems: "center" }),
        )
            .named("strange-back")
            .style({
                position: "absolute", top: 50, left: 16, height: 40, px: 14,
                borderRadius: 20, bgColor: "#00000088", zIndex: 8,
                $pressed: { opacity: 0.7 },
            })
            .onClick(() => { strangeBookShown.value = false }),
        // перевод слова, по которому тапнули
        UIText(() => tipText.value).style({
            position: "absolute",
            left: () => tipX.value, top: () => tipY.value,
            transform: "translate(-50%, -100%)",
            maxWidth: 260, textAlign: "center",
            color: "#4a3320", fontSize: 13.5, fontWeight: 700, bgColor: "#fff7e6f2",
            borderRadius: 9, py: 5, px: 9, zIndex: 21, pointerEvents: "none",
            display: () => (tipText.value ? "flex" : "none"),
        }),
        // слово, которое тащат пальцем
        UIColumn(
            UIText(() => drag.value?.word ?? "").style({ color: "#ffffff", fontSize: 14.5, fontWeight: 700, textAlign: "center" }),
        ).style({
            position: "absolute", width: 120, height: 32, borderRadius: 9, bgColor: "#4a4a4ae6",
            justifyContent: "center", alignItems: "center", zIndex: 20, pointerEvents: "none",
            left: () => (drag.value ? drag.value.x - 60 : -999),
            top: () => (drag.value ? drag.value.y - 46 : -999),
            display: () => (drag.value ? "flex" : "none"),
        }),
        UIText(() => `${page.value + 1} / ${PAGES.length}`).style({
            position: "absolute", bottom: 96, left: 0, right: 0, textAlign: "center",
            color: "#6a4a2a", fontSize: 14, fontWeight: 700, zIndex: 6,
        }),
        ArrowButton(-1),
        ArrowButton(1),
    ).style({
        top: 0, left: 0, right: 0, bottom: 0, bgColor: "#f4e5c7", zIndex: 300,
        display: () => (strangeBookShown.value ? "flex" : "none"),
    })
