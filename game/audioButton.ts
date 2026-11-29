import { started } from "./hud"
import { audioMode, audioUnlocked, unlockAudio } from "./audioGate"

export const makeAudioButton = () =>
    UIWidget(
        UIButton(
            UIImage(assetIcon("tabler:volume")).style({ width: 28, height: 28, tintColor: "#2b2b33" }),
        )
            .named("audio-unlock")
            .style({
                position: "absolute", right: 16, bottom: 24,
                width: 56, height: 56, borderRadius: 28,
                bgColor: "#dfe3e8", justifyContent: "center", alignItems: "center",
                zIndex: 600, $pressed: { opacity: 0.7 },
            })
            .onClick(() => unlockAudio()),
    ).style({
        top: 0, left: 0, right: 0, bottom: 0,
        display: () => (started.value && audioMode.value === "manual" ? "flex" : "none"),
    })
