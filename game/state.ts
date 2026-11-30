// Эта функция сбрасывает весь сохраненный прогресс до начального состояния.
export const resetProgress = () => {
    console.log("Resetting all progress...")
    // Напрямую удаляем все сохраненные данные из localStorage
    localStorage.removeItem("hollow-owned-books")
    localStorage.removeItem("hollow-phone-seen")
    localStorage.removeItem("hollow-fairy-bought")
    localStorage.removeItem("hollow-sound")
    // Перезагружаем страницу, чтобы все изменения применились
    window.location.reload()
}
