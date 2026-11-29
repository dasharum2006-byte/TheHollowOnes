// StrangeBook.ts — отдельная страница. Содержимое добавим позже.
export const strangeBookShown = signal(false)

export const makeStrangeBook = () =>
    UIWidget(
        UIColumn().style({
            position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
            bgColor: "#e6e6e6",
        }),
    ).style({
        top: 0, left: 0, right: 0, bottom: 0,
        display: () => (strangeBookShown.value ? "flex" : "none"),
    })
