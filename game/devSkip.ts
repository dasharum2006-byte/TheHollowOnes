import { resetProgress } from "./state"

// Кнопка для разработчика: пропускает текущую страницу/сцену.
export const DevSkipButton = (onSkip: () => void) =>
    UIRow(
        UIButton(UIText("Reset").style({ color: "#ffffff", fontSize: 13, fontWeight: 700 }))
            .named("dev-reset")
            .style({
                height: 32, px: 12, borderRadius: 16, bgColor: "#a31e3499",
                $pressed: { opacity: 0.7 },
            })
            .onClick(() => {
                if (window.confirm("Reset all progress and reload the game?")) {
                    resetProgress()
                }
            }),
        UIButton(UIText("Skip").style({ color: "#ffffff", fontSize: 13, fontWeight: 700, textAlign: "center" }))
            .named("dev-skip")
            .style({
                width: 54, height: 32, borderRadius: 16,
                bgColor: "#000000aa", border: "1px solid #ffffff77",
                justifyContent: "center", alignItems: "center",
                $pressed: { opacity: 0.65 },
            })
            .onClick(onSkip),
    ).style({
        position: "absolute", top: 12, right: 12, zIndex: 500,
        gap: 8, alignItems: "center",
    })
