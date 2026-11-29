import { started } from "./hud"
import { audioMode, pendingAudio, playPendingAudio } from "./audioGate"
import { cityShown } from "./City"

export const makeAudioButton = () =>
    UIWidget(
        UIButton(
            UIImage(assetIcon("tabler:volume")).style({ width: 26, height: 26, tintColor: "#2b2b33" }),
        )
            .named("audio-unlock")
            .style({
                position: "absolute", right: 16, bottom: 32,
                width: 52, height: 52, borderRadius: 26,
                bgColor: () => (pendingAudio.value ? "#c7d3ff" : "#dfe3e8"), justifyContent: "center", alignItems: "center",
                zIndex: 600, $pressed: { opacity: 0.7 },
            })
            .onClick(() => playPendingAudio()),
    ).style({
        top: 0, left: 0, right: 0, bottom: 0,
        display: () => (started.value && audioMode.value === "manual" && !cityShown.value ? "flex" : "none"),
    })
