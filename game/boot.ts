// boot.ts — то, что грузится самым первым.
// Постер главного меню тянем до всех остальных картинок: их в проекте сотни,
// и если он стоит в общей очереди последним, меню несколько минут висит пустым.
export const POSTER_SRC = "TheHollowOnes/public/images/Poster2.png"
export const posterReady = signal(false)

preloadImage(POSTER_SRC, { width: 390, height: 844 })
    .then(() => { posterReady.value = true })
    .catch(() => { posterReady.value = true })
