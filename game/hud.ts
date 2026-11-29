import { audioMode } from "./audioGate"
import { POSTER_SRC, posterReady } from "./boot"

export const started = signal(false)
export const introVoice = new AudioPlayer(asset("/audio/i12.mp3"))

const audioPromptOpen = signal(false)

const chooseAudio = (mode: "auto" | "manual") => {
    audioMode.value = mode
    audioPromptOpen.value = false
    started.value = true
    introVoice.play()
}

// Главное меню: постер и кнопка Play
// Пока постер грузится — тёмный градиент с названием, чтобы не было пустого фона,
// и сразу доступная кнопка Play.
export const makeHud = () =>
    UIWidget(
        UIColumn(
            UIText("The Hollow Ones").style({
                color: "#f1e6ff", fontSize: 30, fontWeight: 800, textAlign: "center",
                opacity: 0.9, letterSpacing: 0.5,
            }),
        ).style({
            position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
            bgGradient: "linear-gradient(180deg, #2b1b45 0%, #171024 55%, #0d0f14 100%)",
            justifyContent: "center", alignItems: "center",
        }),
        UIImage(POSTER_SRC).style({
            position: "absolute", top: 0, left: 0, right: 0, bottom: 0, objectFit: "cover",
            opacity: () => (posterReady.value ? 1 : 0),
        }),
        UIColumn().style({
            position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
            bgColor: "#120a1f66",
        }),
        UIButton(UIText("Play").style({ color: "#ffffff", fontSize: 20, fontWeight: 700 }))
            .named("play")
            .style({ width: 200, height: 56, borderRadius: 28, bgColor: "#1e2a5a", $pressed: { opacity: 0.8 } })
            .onClick(() => { audioPromptOpen.value = true }),
        UIColumn(
            UIButton().style({ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }),
            UIText("Как воспроизводить озвучку?").style({
                color: "#ffffff", fontSize: 22, fontWeight: 700, textAlign: "center",
            }),
            UIButton(UIText("Автовоспроизведение").style({ color: "#ffffff", fontSize: 18, fontWeight: 700 }))
                .named("audio-auto")
                .style({ width: 280, height: 54, borderRadius: 27, bgColor: "#1e2a5a", $pressed: { opacity: 0.8 } })
                .onClick(() => chooseAudio("auto")),
            UIButton(UIText("По кнопке").style({ color: "#1f1f22", fontSize: 18, fontWeight: 700 }))
                .named("audio-manual")
                .style({ width: 280, height: 54, borderRadius: 27, bgColor: "#a9adb3", $pressed: { opacity: 0.8 } })
                .onClick(() => chooseAudio("manual")),
        ).style({
            position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
            bgColor: "#000000b8", alignItems: "center", justifyContent: "center", gap: 16,
            display: () => (audioPromptOpen.value ? "flex" : "none"), zIndex: 1000,
        }),
    ).style({
        top: 0, left: 0, right: 0, bottom: 0,
        alignItems: "center", justifyContent: "flex-end", paddingBottom: 45, gap: 0,
        display: () => (started.value ? "none" : "flex"),
    })
