import { BACKGROUND, SCREEN_W, SCREEN_H } from "./game/config"
import { createBackdrop } from "./world/Backdrop"
import { makeHud, started } from "./game/hud"
import { makeRoom, makeSea } from "./game/room"
import { makeCatSea } from "./game/CatSea"
import { makeIsland } from "./game/Island"

const scene = new Scene2D({ background: BACKGROUND })

const backdrop = new Sprite({ texture: createBackdrop(SCREEN_W, SCREEN_H), size: [SCREEN_W, SCREEN_H] })
backdrop.z = -1
scene.add(backdrop)

effect(() => { backdrop.visible = !started.value })

scene.widgets(makeRoom(), makeSea(), makeCatSea(), makeIsland(), makeHud())
scene.open()
