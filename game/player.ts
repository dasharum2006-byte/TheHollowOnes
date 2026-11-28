import { PLAYER_SPEED } from "./config"

// Игрок: идёт к точке, куда нажали
export class Player extends Aspect<"player", Node2D> {
    target: Vec2 | null = null

    update(dt: number) {
        if (!this.target) return
        const pos = this.node.position
        const dx = this.target.x - pos.x
        const dy = this.target.y - pos.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        const step = PLAYER_SPEED * dt
        if (dist <= step) {
            this.node.position = [this.target.x, this.target.y]
            this.target = null
            return
        }
        this.node.position = [pos.x + (dx / dist) * step, pos.y + (dy / dist) * step]
    }
}
