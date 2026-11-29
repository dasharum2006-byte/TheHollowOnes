// Кнопка для разработчика: пропускает текущую страницу/сцену.
export const DevSkipButton = (onSkip: () => void) =>
    UIButton(UIText("+").style({ color: "#ffffff", fontSize: 30, fontWeight: 700, textAlign: "center", lineHeight: 30 }))
        .named("dev-skip")
        .style({
            position: "absolute", top: 96, right: 12,
            width: 44, height: 44, borderRadius: 22,
            bgColor: "#000000aa", border: "2px solid #ffffff77",
            justifyContent: "center", alignItems: "center",
            zIndex: 500, $pressed: { opacity: 0.65 },
        })
        .onClick(onSkip)
