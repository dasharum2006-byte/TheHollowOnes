import { GAME_TITLE } from "./config"

export const started = signal(false)
export const introVoice = new AudioPlayer(asset("/audio/i12.mp3"))

// Главное меню: название и сиреневая кнопка Play
export const makeHud = () =>
    UIWidget(
        UIText(GAME_TITLE).style({ color: "#f1eaff", fontSize: 30, fontWeight: 700, textAlign: "center" }),
        UIButton(UIText("Play").style({ color: "#1a1028", fontSize: 20, fontWeight: 700 }))
            .named("play")
            .style({ width: 200, height: 56, borderRadius: 28, bgColor: "#c9a7ff", $pressed: { opacity: 0.8 } })
            .onClick(() => {
                started.value = true
                introVoice.play()
            }),
    ).style({
        top: 0, left: 0, right: 0, bottom: 0,
        alignItems: "center", justifyContent: "center", gap: 32,
        display: () => (started.value ? "none" : "flex"),
    })
