// StrangeBook.ts — книга Legends and Myths из рюкзака: 8 страниц (текст + иллюстрации).
export const strangeBookShown = signal(false)

// Словарик к книге: тап по подчёркнутому слову/фразе показывает перевод.
export const GODDESS_DICTIONARY: Record<string, string> = {
    "long ago": "давным-давно",
    "goddess": "богиня",
    "watched over": "оберегала",
    "protected": "защищала",
    "dark creatures": "тёмные существа",
    "guided": "указывала путь",
    "lost travelers": "заблудившиеся путешественники",
    "silver light": "серебряный свет",
    "was hidden": "была скрыта",
    "ancient": "древний",
    "brave heart": "храброе сердце",
    "unlock": "раскрыть",
    "power": "сила",
    "one day": "однажды",
    "disappeared": "исчезла",
    "was lost": "была потеряна",
    "legend": "легенда",
    "darkness": "тьма",
    "returns": "возвращается",
    "choose": "выбирать",
    "guardian": "хранитель",
    "perhaps": "возможно",
}

const IMG = "TheHollowOnes/public/images/"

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

type BookPage = {
    image: string
    title?: string
    text?: string[]
    author?: string
    fs?: number
    center?: boolean
}

// Страницы идут парами: текст на чистом листе, затем иллюстрация.
const PAGES: BookPage[] = [
    { image: IMG + "book_page.png", title: "The Goddess of the Moon", text: GODDESS_TEXT, fs: 15 },
    { image: IMG + "book_goddess_of_night.png" },
    { image: IMG + "book_page.png", title: "Superspeed", text: SUPerspeed_TEXT, author: "written by Robert Louis Stevenson", fs: 14, center: true },
    { image: IMG + "book_railway_twilight.png" },
    { image: IMG + "book_page.png", title: "Cure", text: CURE_TEXT, author: "written by William Wordsworth", fs: 14, center: true },
    { image: IMG + "book_daffodils.png" },
    { image: IMG + "book_page.png", title: "Strength", text: STRENGTH_TEXT, author: "written by Robert Louis Stevenson", fs: 14, center: true },
    { image: IMG + "book_moonlit_rider.png" },
]

const page = signal(0)
const tip = signal("")
const tipText = signal("")

PAGES.forEach((p) => { preloadImage(p.image, { width: 390, height: 844 }).catch(() => {}) })

const setTip = (id: string, translation: string) => {
    if (tip.value === id) { tip.value = ""; tipText.value = ""; return }
    tip.value = id
    tipText.value = translation
    setTimeout(() => { if (tip.value === id) { tip.value = ""; tipText.value = "" } }, 2600)
}

const goPage = (delta: number) => {
    tip.value = ""
    tipText.value = ""
    page.value = Math.max(0, Math.min(PAGES.length - 1, page.value + delta))
}

// ---- словарь: подсветка фраз прямо в тексте ----
const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
const phraseRe = new RegExp("(" + Object.keys(GODDESS_DICTIONARY).sort((a, b) => b.length - a.length).map(escRe).join("|") + ")", "gi")
const lookup = (s: string) => {
    const k = Object.keys(GODDESS_DICTIONARY).find((x) => x.toLowerCase() === s.toLowerCase())
    return k ? GODDESS_DICTIONARY[k] : ""
}

const BookLine = (text: string, pi: number, li: number, fs: number, center: boolean) => {
    const L = Math.round(fs * 1.55)
    const parts: (string | UIText)[] = []
    text.split(phraseRe).forEach((part, i) => {
        if (!part) return
        if (i % 2 === 1) {
            const id = `p${pi}-l${li}-${i}`
            parts.push(
                UIText(part).style({
                    fontSize: fs, lineHeight: L, textDecoration: "underline",
                    color: () => (tip.value === id ? "#8a4fff" : "#4a3320"),
                }).onClick(() => setTip(id, lookup(part))),
            )
        } else {
            parts.push(part)
        }
    })
    return UIText(parts).style({
        fontSize: fs, lineHeight: L, color: "#4a3320", width: "100%",
        textAlign: center ? "center" : "left", textWrap: "pretty",
    })
}

const PageView = (p: BookPage, i: number) => {
    const base = UIImage(p.image).style({
        position: "absolute", top: 0, left: 0, width: 390, height: 844, objectFit: "fill",
    })
    if (!p.text) {
        return UIColumn(base).style({
            position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
            display: () => (page.value === i ? "flex" : "none"),
        })
    }
    const fs = p.fs ?? 15
    const children: UINode[] = [
        UIText(p.title ?? "").style({
            textAlign: "center", color: "#3f2412", fontSize: 25, fontWeight: 800, lineHeight: 30,
            width: "100%",
        }),
        UIColumn().style({ height: 16 }),
    ]
    ;(p.text ?? []).forEach((line, li) => {
        children.push(BookLine(line, i, li, fs, !!p.center))
        // воздух между абзацами прозы
        if (!p.center) children.push(UIColumn().style({ height: 7 }))
    })
    if (p.author) {
        children.push(UIColumn().style({ height: 16 }))
        children.push(UIText(p.author).style({
            textAlign: "center", color: "#7a5c3e", fontSize: 12.5, lineHeight: 17, fontStyle: "italic",
            width: "100%",
        }))
    }
    return UIColumn(
        base,
        UIColumn(...children).style({
            position: "absolute", top: 104, left: 44, right: 44,
            gap: p.center ? 3 : 0, alignItems: "stretch",
        }),
    ).style({
        position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
        display: () => (page.value === i ? "flex" : "none"),
    })
}

const ArrowIcon = (direction: -1 | 1) =>
    direction < 0
        ? UIImage(assetIcon("tabler:arrow-left")).style({ width: 28, height: 28, tintColor: "#3a2a20" })
        : UIImage(assetIcon("tabler:arrow-right")).style({ width: 28, height: 28, tintColor: "#3a2a20" })

const ArrowButton = (direction: -1 | 1) =>
    UIButton(ArrowIcon(direction))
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
                UIImage(assetIcon("tabler:arrow-left")).style({ width: 24, height: 24, tintColor: "#ffffff" }),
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
            position: "absolute", bottom: 64, left: 30, right: 30, textAlign: "center",
            color: "#8a4fff", fontSize: 15, fontWeight: 700, bgColor: "#fff7e6f2",
            borderRadius: 12, py: 7, px: 10, zIndex: 9,
            display: () => (tipText.value ? "flex" : "none"),
        }).onClick(() => { tip.value = ""; tipText.value = "" }),
        UIText(() => `${page.value + 1} / ${PAGES.length}`).style({
            position: "absolute", bottom: 96, left: 0, right: 0, textAlign: "center",
            color: "#6a4a2a", fontSize: 14, fontWeight: 700, zIndex: 6,
        }),
        ArrowButton(-1),
        ArrowButton(1),
    ).style({
        top: 0, left: 0, right: 0, bottom: 0, bgColor: "#241528", zIndex: 300,
        display: () => (strangeBookShown.value ? "flex" : "none"),
    })
