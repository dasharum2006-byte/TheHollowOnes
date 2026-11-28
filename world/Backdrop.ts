const TAU = Math.PI * 2

function mulberry32(seed: number): () => number {
    let a = seed >>> 0
    return () => {
        a = (a + 0x6d2b79f5) >>> 0
        let t = a
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

function tree(c: Canvas, x: number, y: number, radius: number, random: () => number, rr: (a: number, b: number) => number): void {
    const gradient = c.createRadialGradient(x, y, radius * 0.15, x, y, radius)
    gradient.addColorStop(0, "rgba(45, 33, 59, 0.98)")
    gradient.addColorStop(0.62, "rgba(29, 21, 40, 0.96)")
    gradient.addColorStop(1, "rgba(10, 7, 15, 0)")
    c.fillStyle = gradient
    c.beginPath()
    c.arc(x, y, radius, 0, TAU)
    c.fill()

    c.strokeStyle = "rgba(14, 10, 20, 0.85)"
    c.lineWidth = Math.max(2, radius * 0.025)
    for (let i = 0; i < 7; i += 1) {
        const angle = random() * TAU
        const length = radius * rr(0.28, 0.88)
        c.beginPath()
        c.moveTo(x, y)
        c.quadraticCurveTo(
            x + Math.cos(angle + 0.4) * length * 0.55,
            y + Math.sin(angle + 0.4) * length * 0.55,
            x + Math.cos(angle) * length,
            y + Math.sin(angle) * length,
        )
        c.stroke()
    }
}

function root(c: Canvas, x: number, y: number, length: number, angle: number, random: () => number, rr: (a: number, b: number) => number): void {
    c.beginPath()
    c.moveTo(x, y)
    let px = x
    let py = y
    let a = angle
    const segments = 3 + Math.floor(random() * 4)
    for (let i = 1; i <= segments; i += 1) {
        a += rr(-0.45, 0.45)
        const step = length / segments
        const nx = x + Math.cos(a) * step * i
        const ny = y + Math.sin(a) * step * i
        c.quadraticCurveTo(px + rr(-10, 10), py + rr(-10, 10), nx, ny)
        px = nx
        py = ny
    }
    c.stroke()
}

// Рисует фон тёмной рощи на Canvas. Используй: new Sprite({ texture: createBackdrop(390, 844) })
export function createBackdrop(width: number, height: number): Canvas {
    const c = new Canvas(width, height)
    const random = mulberry32(0x51a7c0de)
    const rr = (a: number, b: number) => a + random() * (b - a)

    const base = c.createRadialGradient(width * 0.52, height * 0.46, 20, width * 0.5, height * 0.5, height * 0.86)
    base.addColorStop(0, "#342a44")
    base.addColorStop(0.48, "#241c32")
    base.addColorStop(0.8, "#161020")
    base.addColorStop(1, "#09070e")
    c.fillStyle = base
    c.fillRect(0, 0, width, height)

    // Faint ritual clearing
    c.save()
    c.translate(width / 2, height / 2)
    c.strokeStyle = "rgba(204, 176, 255, 0.12)"
    c.lineWidth = 1.5
    for (const radius of [120, 235, 360, 505]) {
        c.beginPath()
        c.ellipse(0, 0, radius, radius * 0.62, -0.08, 0, TAU)
        c.stroke()
    }
    c.restore()

    // Soil, moss and stone
    for (let i = 0; i < 1700; i += 1) {
        const x = random() * width
        const y = random() * height
        const size = rr(0.4, 2.4)
        c.fillStyle = random() > 0.64
            ? `rgba(167, 137, 209, ${rr(0.02, 0.09)})`
            : `rgba(181, 167, 204, ${rr(0.015, 0.055)})`
        c.fillRect(x, y, size, size)
    }

    for (let i = 0; i < 40; i += 1) {
        const x = rr(70, width - 70)
        const y = rr(70, height - 70)
        c.fillStyle = `rgba(138, 111, 174, ${rr(0.035, 0.11)})`
        c.beginPath()
        c.ellipse(x, y, rr(10, 54), rr(5, 22), random() * TAU, 0, TAU)
        c.fill()
    }

    c.lineCap = "round"
    for (let i = 0; i < 30; i += 1) {
        c.strokeStyle = `rgba(84, 65, 103, ${rr(0.12, 0.3)})`
        c.lineWidth = rr(1, 4.2)
        root(c, rr(0, width), rr(0, height), rr(35, 145), random() * TAU, random, rr)
    }

    for (let i = 0; i < 70; i += 1) {
        const x = rr(18, width - 18)
        const y = rr(18, height - 18)
        const size = rr(2, 9)
        c.fillStyle = `rgba(202, 188, 219, ${rr(0.05, 0.15)})`
        c.beginPath()
        c.ellipse(x, y, size, size * 0.55, random() * TAU, 0, TAU)
        c.fill()
        c.strokeStyle = "rgba(14, 10, 20, 0.4)"
        c.lineWidth = 1
        c.stroke()
    }

    // Dead grass
    for (let i = 0; i < 260; i += 1) {
        const x = rr(30, width - 30)
        const y = rr(30, height - 30)
        const h = rr(4, 20)
        c.strokeStyle = `rgba(171, 151, 196, ${rr(0.035, 0.12)})`
        c.lineWidth = 1
        c.beginPath()
        c.moveTo(x, y)
        c.quadraticCurveTo(x + rr(-4, 4), y - h * 0.5, x + rr(-7, 7), y - h)
        c.stroke()
    }

    // Tree canopies around the clearing (scaled for a phone-sized canvas)
    const k = Math.min(width, height) / 720
    for (let i = 0; i < 26; i += 1) {
        const side = i % 4
        const x = side === 0 ? rr(-40, 80) : side === 1 ? rr(width - 80, width + 40) : rr(0, width)
        const y = side === 2 ? rr(-40, 75) : side === 3 ? rr(height - 75, height + 40) : rr(0, height)
        tree(c, x, y, rr(80, 195) * Math.max(0.6, k * 1.5), random, rr)
    }

    // Vignette
    const vignette = c.createRadialGradient(width / 2, height / 2, height * 0.22, width / 2, height / 2, height * 0.7)
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)")
    vignette.addColorStop(0.66, "rgba(0, 0, 0, 0.2)")
    vignette.addColorStop(1, "rgba(0, 0, 0, 0.62)")
    c.fillStyle = vignette
    c.fillRect(0, 0, width, height)

    return c
}
