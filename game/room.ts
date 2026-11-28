import { ROOM_HEADING, ROOM_BODY, SCENE1_DICTIONARY, SCENE2_DICTIONARY, CAT_HEADING, CAT_BODY, SCENE3_DICTIONARY, PARENTS_HEADING, PARENTS_BODY, SCENE4_DICTIONARY, FATHER_HEADING, FATHER_BODY, CHAT_BODY, SCENE5_DICTIONARY, SCENE6_DICTIONARY, MOM_HEADING, MOM_BODY, SCENE7_DICTIONARY, BIRTHDAY_SIGN, BIRTHDAY_WISH, BIRTHDAY_SIGNATURE, PLAYGROUND_BODY, PLAYGROUND_DICTIONARY, PLANE_BODY, PLANE_DICTIONARY, CRASH_BODY, SEA_BODY, SEA_DICTIONARY } from "./config"
import { started } from "./hud"
import { DOLPHIN_GAME_BODY, DOLPHIN_GAME_DICTIONARY } from "./config"
import { startCatSea } from "./CatSea"
import { IslandTap } from "./Island"

const happy = signal(false)
const nextShown = signal(false)
const tip = signal("")

// Флаги: speaking поднимается при старте аудио и опускается по его окончанию
// Аудио временно отключено: файл нужно загрузить без апострофа в имени (например I_am_12.mp3)
const VOICE_FALLBACK_MS = 30000
let gen = 0
const voice = new AudioPlayer(asset("/audio/i12.mp3"))
voice.addEventListener("completed", () => { if (gen === 0) happy.value = false })

let began = false
effect(() => {
    if (!started.value || began) return
    began = true
    setTimeout(() => {
        if (gen !== 0) return
        happy.value = true
        voice.time = 0
        voice.play()
        setTimeout(() => { if (gen === 0) happy.value = false }, VOICE_FALLBACK_MS)
    }, 500)
    setTimeout(() => { nextShown.value = true }, 2000)
})

const page = signal(0)
const catX = signal(-240)
const catFrame = signal(0)
const CAT_FRAMES = [
    "TheHollowOnes/public/images/animationcat/cat_1.png",
    "TheHollowOnes/public/images/animationcat/cat_2.png",
    "TheHollowOnes/public/images/animationcat/cat_3.png",
    "TheHollowOnes/public/images/animationcat/cat_4.png",
    "TheHollowOnes/public/images/animationcat/cat_5.png",
    "TheHollowOnes/public/images/animationcat/cat_6.png",
    "TheHollowOnes/public/images/animationcat/cat_7.png",
    "TheHollowOnes/public/images/animationcat/cat_8.png",
]
const CAT_W = 220
const CAT_TARGET = (390 - CAT_W) / 2

const voice2 = new AudioPlayer(asset("/audio/this.mp3"))
voice2.addEventListener("completed", () => { happy.value = false })
let catPlayed = false
const voice3 = new AudioPlayer(asset("/audio/and.mp3"))
const voice4 = new AudioPlayer(asset("/audio/mydad.mp3"))
const voice5 = new AudioPlayer(asset("/audio/wheniwaslittle.mp3"))

const voice6 = new AudioPlayer(asset("/audio/mymom.mp3"))
const voice7 = new AudioPlayer(asset("/audio/happyeva.mp3"))
const voice8 = new AudioPlayer(asset("/audio/wheniwasseven.mp3"))

const planeVoices = [
    new AudioPlayer(asset("/audio/plane1.mp3")),
    new AudioPlayer(asset("/audio/plane2.mp3")),
    new AudioPlayer(asset("/audio/plane3.mp3")),
    new AudioPlayer(asset("/audio/plane4.mp3")),
    new AudioPlayer(asset("/audio/plane5.mp3")),
]
let planeIdx = -1
const choicesShown = signal(false)
const shakeX = signal(0)
const shakeY = signal(0)
const darkness = signal(0)
let effectsTimer: ReturnType<typeof setInterval> | null = null
const startPlaneEffects = () => {
    if (effectsTimer !== null) return
    let tick = 0
    effectsTimer = setInterval(() => {
        tick++
        shakeX.value = Math.random() * 6 - 3
        shakeY.value = Math.random() * 4 - 2
        darkness.value = (Math.sin(tick * 0.15) + 1) * 0.12
    }, 50)
}
const stopPlaneEffects = () => {
    if (effectsTimer !== null) {
        clearInterval(effectsTimer)
        effectsTimer = null
    }
    shakeX.value = 0
    shakeY.value = 0
    darkness.value = 0
}
const crashVoices = [
    new AudioPlayer(asset("/audio/crash1.mp3")),
    new AudioPlayer(asset("/audio/crash2.mp3")),
    new AudioPlayer(asset("/audio/crash3.mp3")),
]
let crashIdx = -1
const playCrash = (i: number) => {
    if (page.value !== 9) return
    if (i >= crashVoices.length) { crashIdx = -1; choicesShown.value = true; stopPlaneEffects(); return }
    crashIdx = i
    crashVoices[i].time = 0
    crashVoices[i].play()
}
crashVoices.forEach((v, i) => {
    v.addEventListener("completed", () => { if (page.value === 9 && crashIdx === i) playCrash(i + 1) })
})
const playPlane = (i: number) => {
    if (page.value !== 8 || i >= planeVoices.length) {
        if (page.value === 8 && i >= planeVoices.length) { planeIdx = -1; nextShown.value = true }
        return
    }
    planeIdx = i
    planeVoices[i].time = 0
    planeVoices[i].play()
}
planeVoices.forEach((v, i) => {
    v.addEventListener("completed", () => { if (page.value === 8 && planeIdx === i) playPlane(i + 1) })
})
const stopPlane = () => {
    planeIdx = -1
    planeVoices.forEach((v) => v.stop())
}

const startCat = () => {
    if (catPlayed) return
    catPlayed = true
    happy.value = true
    voice2.time = 0
    voice2.play()

    setTimeout(() => {
        happy.value = false
    }, VOICE_FALLBACK_MS)

    const duration = 2000
    const interval = 40
    const totalTicks = duration / interval
    const startX = -240

    let tick = 0

    const timer = setInterval(() => {
        tick++

        const progress = Math.min(tick / totalTicks, 1)

        // Перемещение кота
        catX.value = startX + (CAT_TARGET - startX) * progress

        // Анимация без повторений
        catFrame.value = Math.min(
            Math.floor(progress * CAT_FRAMES.length),
            CAT_FRAMES.length - 1
        )

        // Остановка кота
        if (progress >= 1) {
            catX.value = CAT_TARGET
            catFrame.value = CAT_FRAMES.length - 1
            clearInterval(timer)
            nextShown.value = true
        }
    }, interval)
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
const matchers = new Map<Record<string, string>, RegExp>()
const reFor = (dict: Record<string, string>) => {
    let re = matchers.get(dict)
    if (!re) {
        const phrases = Object.keys(dict).sort((a, b) => b.length - a.length)
        re = new RegExp("(" + phrases.map(escapeRe).join("|") + ")", "gi")
        matchers.set(dict, re)
    }
    return re
}
const lookupIn = (dict: Record<string, string>, s: string) => {
    const k = Object.keys(dict).find((x) => x.toLowerCase() === s.toLowerCase())
    return k ? dict[k] : ""
}

const LINE = 22
const plain = (t: string, fs: number = 17) => UIText(t).style({ color: "#000000", fontSize: fs, lineHeight: fs + 5, height: fs + 5 })

const Paragraph = (text: string, pi: number, dict: Record<string, string>, fs: number = 17) => {
    const LINE = fs + 5
    const parts = Object.keys(dict).length === 0 ? [text] : text.split(reFor(dict))
    const items: any[] = []
    parts.forEach((part, i) => {
        if (!part) return
        if (i % 2 === 1) {
            const tr = lookupIn(dict, part)
            const id = `${page.peek()}-${pi}-${i}`
            items.push(
                UIColumn(
                    UIButton(UIText(part).style({ fontSize: fs, lineHeight: LINE, height: LINE, textDecoration: "underline", color: () => (tip.value === id ? "#8a4fff" : "#333333") }))
                        .style({ height: LINE, $pressed: { opacity: 0.6 } })
                        .onClick(() => {
                            if (tip.value === id) { tip.value = ""; return }
                            tip.value = id
                            setTimeout(() => { if (tip.value === id) tip.value = "" }, 2000)
                        }),
                    UIRow(
                        UIText(tr).style({
                            flexShrink: 0,
                            color: "#8a4fff", fontSize: fs, fontWeight: 700, textAlign: "center",
                            bgColor: "#ffffffe3", borderRadius: 10, px: 6, py: 4,
                        }),
                    ).style({
                        position: "absolute", left: -140, right: -140, bottom: LINE + 4,
                        justifyContent: "center", alignItems: "center", overflow: "visible",
                        display: () => (tip.value === id ? "flex" : "none"),
                    }),
                ).style({ overflow: "visible" }),
            )
        } else {
            part.split(/(\s+)/).forEach((w) => { if (w.trim()) items.push(plain(w.trim(), fs)) })
        }
    })
    return UIRow(items).style({ flexWrap: "wrap", alignItems: "flex-start", overflow: "visible", gap: 4, justifyContent: "center" })
}

const seaShown = signal(false)
const seaDone = signal(false)
const seaPlayBtn = UIButton(UIText("Play").style({ color: "#1a1028", fontSize: 20, fontWeight: 700 }))
    .named("seaPlay")
    .style({ height: 52, borderRadius: 26, bgColor: "#c9a7ff", mt: 8, $pressed: { opacity: 0.8 } })
    .onClick(() => {
        seaIdx = -1
        seaVoices.forEach((v) => v.stop())
        tip.value = ""
        seaShown.value = false
        startCatSea()
    })
const seaVoices = [
    new AudioPlayer(asset("/audio/sea1.mp3")),
    new AudioPlayer(asset("/audio/sea2.mp3")),
    new AudioPlayer(asset("/audio/sea3.mp3")),
    new AudioPlayer(asset("/audio/sea4.mp3")),
    new AudioPlayer(asset("/audio/sea5.mp3")),
    new AudioPlayer(asset("/audio/sea6.mp3")),
    new AudioPlayer(asset("/audio/sea7.mp3")),
]
let seaIdx = -1
const playSea = (i: number) => {
    if (!seaShown.value) { seaIdx = -1; return }
    if (i >= seaVoices.length) { seaIdx = -1; tip.value = ""; seaDone.value = true; return }
    seaIdx = i
    seaVoices[i].time = 0
    seaVoices[i].play()
}
seaVoices.forEach((v, i) => {
    v.addEventListener("completed", () => { if (seaShown.value && seaIdx === i) playSea(i + 1) })
})
const goSea = () => {
    crashVoices.forEach((v) => v.stop())
    crashIdx = -1
    stopPlaneEffects()
    tip.value = ""
    seaShown.value = true
    setTimeout(() => playSea(0), 500)
}

export const makeSea = () =>
    UIWidget(
        UIImage("TheHollowOnes/public/images/Dolphin.png").style({
            position: "absolute", top: 0, left: 12, right: 12, height: 400, objectFit: "contain",
        }),
        UIScrollable(
            UIColumn(() => seaDone.value
                ? [...DOLPHIN_GAME_BODY.map((t, i) => Paragraph(t, i, DOLPHIN_GAME_DICTIONARY, 16)), seaPlayBtn]
                : SEA_BODY.map((t, i) => Paragraph(t, i, SEA_DICTIONARY, 14)),
            ).style({ gap: 8, overflow: "visible" }),
        ).style({
            position: "absolute", top: 410, left: 12, right: 12, bottom: 20,
            bgColor: "#ffffffee", borderRadius: 16, p: 12,
        }),
    ).style({
        top: 0, left: 0, right: 0, bottom: 0, bgColor: "#c9a7ff",
        display: () => (seaShown.value ? "flex" : "none"),
    })

export const makeRoom = () =>
    UIWidget(
        UIImage("TheHollowOnes/public/images/roomgirl.png").style({
            position: "absolute", top: 0, left: 0, right: 20, bottom: 0, objectFit: "cover",
        }),
        UIColumn(() => [
            UIImage(
                happy.value
                    ? "TheHollowOnes/public/images/girlroom1.png"
                    : "TheHollowOnes/public/images/girlroom2.png",
            ).style({ width: 322, height: 560, objectFit: "contain" }),
        ]).style({ position: "absolute", left: -40, bottom: 90 }),
        UIColumn(() => [
            UIImage(CAT_FRAMES[catFrame.value]).style({ width: CAT_W, height: CAT_W, objectFit: "contain" }),
        ]).style({
            position: "absolute", left: () => catX.value, bottom: 90,
            display: () => (page.value === 1 ? "flex" : "none"),
        }),
        UIColumn(() => [
            UIImage(
                page.value === 9
                    ? "TheHollowOnes/public/images/cat.png"
                    : page.value === 8
                    ? "TheHollowOnes/public/images/Adventurous.png"
                    : page.value === 7
                    ? "TheHollowOnes/public/images/girlplane.png"
                    : page.value === 6
                    ? "TheHollowOnes/public/images/albomparents/airport.png"
                    : page.value === 5
                    ? "TheHollowOnes/public/images/albomparents/HB.png"
                    : page.value === 4
                    ? "TheHollowOnes/public/images/albomparents/dadlaptop.png"
                    : page.value === 3
                    ? "TheHollowOnes/public/images/albomparents/albomfather.png"
                    : "TheHollowOnes/public/images/albomparents/albomparents.png",
            ).style({
                width: 366, height: page.value === 5 ? 244 : 440, objectFit: "contain",
                transform: () => `translateX(${shakeX.value}px) translateY(${shakeY.value}px)`,
            }),
        ]).style({
            position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
            bgColor: "#cdb4f0", alignItems: "center", pt: 50,
            display: () => (page.value >= 2 ? "flex" : "none"),
        }),
        UIColumn().style({
            position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
            bgColor: "#000000", opacity: () => darkness.value,
            display: () => (page.value === 9 ? "flex" : "none"),
        }),
        UIButton()
            .named("dismissTip")
            .style({
                position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
                display: () => (tip.value ? "flex" : "none"),
            })
            .onClick(() => { tip.value = "" }),
        UIColumn(
            UIColumn(() => {
                const pg = page.value
                const second = pg === 1
                const dict = pg === 9 ? {} as Record<string, string> : pg === 8 ? PLANE_DICTIONARY : pg === 7 ? PLAYGROUND_DICTIONARY : pg === 6 ? SCENE6_DICTIONARY : pg === 4 ? SCENE5_DICTIONARY : pg === 3 ? SCENE4_DICTIONARY : pg === 2 ? SCENE3_DICTIONARY : second ? SCENE2_DICTIONARY : SCENE1_DICTIONARY
                const fs = pg >= 7 ? 13 : 17
                const body = pg === 9 ? CRASH_BODY : pg === 8 ? PLANE_BODY : pg === 7 ? PLAYGROUND_BODY : pg === 6 ? MOM_BODY : pg === 4 ? CHAT_BODY : pg === 3 ? FATHER_BODY : pg === 2 ? PARENTS_BODY : second ? CAT_BODY : ROOM_BODY
                const heading = pg >= 7 ? "" : pg === 6 ? MOM_HEADING : pg === 4 ? "" : pg === 3 ? FATHER_HEADING : pg === 2 ? PARENTS_HEADING : second ? CAT_HEADING : ROOM_HEADING
                return [
                    heading ? UIText(heading).style({ color: "#000000", fontSize: 18, fontWeight: 700, textAlign: "center" }) : null,
                    ...body.split("\n\n").map((p, i) => Paragraph(p, i, dict, fs)),
                ]
            }).style({ bgColor: "#ffffffd2", borderRadius: 16, p: 12, gap: 8, overflow: "visible" }),
        ).style({ position: "absolute", top: () => (page.value >= 7 ? 330 : page.value >= 2 ? 510 : 64), left: 12, right: 12, overflow: "visible", display: () => (page.value === 5 ? "none" : "flex") }),
        UIColumn(Paragraph(BIRTHDAY_SIGN, 0, SCENE7_DICTIONARY, 12)).style({
            position: "absolute", top: 160, left: 96, width: 132, overflow: "visible",
            display: () => (page.value === 5 ? "flex" : "none"),
        }),
        UIColumn(...BIRTHDAY_WISH.split("\n").map((l, i) => Paragraph(l, i + 1, SCENE7_DICTIONARY, 10))).style({
            position: "absolute", top: 70, left: 236, width: 100, gap: 4, overflow: "visible",
            display: () => (page.value === 5 ? "flex" : "none"),
        }),
        UIColumn(...BIRTHDAY_SIGNATURE.split("\n").map((l, i) => Paragraph(l, i + 5, SCENE7_DICTIONARY, 17))).style({
            position: "absolute", top: 320, left: 60, right: 60, bgColor: "#ffffffd2", borderRadius: 16, p: 12, overflow: "visible",
            display: () => (page.value === 5 ? "flex" : "none"),
        }),
        UIButton(UIText("Далее").style({ color: "#1a1028", fontSize: 18, fontWeight: 700 }))
            .named("next")
            .style({
                position: "absolute", bottom: 32, left: 95, width: 200, height: 52, borderRadius: 26,
                bgColor: "#c9a7ff", $pressed: { opacity: 0.8 },
                display: () => (nextShown.value ? "flex" : "none"),
            })
            .onClick(() => {
                tip.value = ""
                nextShown.value = false
                if (page.value === 0) {
                    gen++
                    voice.stop()
                    happy.value = false
                    page.value = 1
                    startCat()
                } else if (page.value === 1) {
                    voice2.stop()
                    happy.value = false
                    page.value = 2
                    setTimeout(() => {
                        if (page.value !== 2) return
                        voice3.time = 0
                        voice3.play()
                    }, 500)
                    setTimeout(() => { if (page.value === 2) nextShown.value = true }, 2000)
                } else if (page.value === 2) {
                    voice3.stop()
                    page.value = 3
                    setTimeout(() => {
                        if (page.value !== 3) return
                        voice4.time = 0
                        voice4.play()
                    }, 500)
                    setTimeout(() => { if (page.value === 3) nextShown.value = true }, 2000)
                } else if (page.value === 3) {
                    voice4.stop()
                    page.value = 4
                    setTimeout(() => {
                        if (page.value !== 4) return
                        voice5.time = 0
                        voice5.play()
                    }, 500)
                    setTimeout(() => { if (page.value === 4) nextShown.value = true }, 2000)
                } else if (page.value === 4) {
                    voice5.stop()
                    page.value = 5
                    setTimeout(() => {
                        if (page.value !== 5) return
                        voice7.time = 0
                        voice7.play()
                    }, 500)
                    setTimeout(() => { if (page.value === 5) nextShown.value = true }, 2000)
                } else if (page.value === 5) {
                    voice7.stop()
                    page.value = 6
                    setTimeout(() => {
                        if (page.value !== 6) return
                        voice6.time = 0
                        voice6.play()
                    }, 500)
                    setTimeout(() => { if (page.value === 6) nextShown.value = true }, 2000)
                } else if (page.value === 6) {
                    voice6.stop()
                    page.value = 7
                    setTimeout(() => {
                        if (page.value !== 7) return
                        voice8.time = 0
                        voice8.play()
                    }, 500)
                    setTimeout(() => { if (page.value === 7) nextShown.value = true }, 2000)
                } else if (page.value === 7) {
                    voice8.stop()
                    page.value = 8
                    setTimeout(() => { playPlane(0) }, 500)
                } else if (page.value === 8) {
                    stopPlane()
                    page.value = 9
                    choicesShown.value = false
                    startPlaneEffects()
                    setTimeout(() => { playCrash(0) }, 500)
                }
            }),
        UIRow(
            UIButton(UIText("In the sea").style({ color: "#1a1028", fontSize: 16, fontWeight: 700 }))
                .named("sea").onClick(() => goSea())
                .style({ flex: 1, height: 52, borderRadius: 26, bgColor: "#c9a7ff", $pressed: { opacity: 0.8 } }),
            UIButton(IslandTap("On an island").style({ color: "#1a1028", fontSize: 16, fontWeight: 700 }))
                .named("island")
                .style({ flex: 1, height: 52, borderRadius: 26, bgColor: "#c9a7ff", $pressed: { opacity: 0.8 } }),
        ).style({
            position: "absolute", bottom: 32, left: 16, right: 16, gap: 12,
            display: () => (choicesShown.value ? "flex" : "none"),
        }),
    ).style({
        top: 0, left: 0, right: 0, bottom: 0,
        display: () => (started.value ? "flex" : "none"),
    })
