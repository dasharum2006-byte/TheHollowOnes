// Аудио-гейта больше нет: озвучка и звуки играют сами.
// playUngated остаётся для ленивых плееров (LazyAudio.ungated) — просто вызывает play().
export const playUngated = (fn: () => void) => { fn() }
