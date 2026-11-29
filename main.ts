import "./game/boot"                 // первым: постер меню грузится раньше остальных картинок
import { BACKGROUND, SCREEN_W, SCREEN_H } from "./game/config"
import { createBackdrop } from "./world/Backdrop"
import { makeHud, started } from "./game/hud"
import { installAudioGate } from "./game/audioGate"
import { makeAudioButton } from "./game/audioButton"
import { makeRoom, makeSea } from "./game/room"
import { makeCatSea } from "./game/CatSea"
import { makeCity, camX, cityShown } from "./game/City"
import { makeMist } from "./game/Mist"
import { makeBookshopDoor, makeBookStore, makeBookReminder } from "./game/BookStore"
import { makeStrangeBook } from "./game/StrangeBook"
import { makePark } from "./game/Park"
import { makeIsland, makeIslandIntro, makePlayground } from "./game/Island"

installAudioGate()

const scene = new Scene2D({ background: BACKGROUND })

const backdrop = new Sprite({ texture: createBackdrop(SCREEN_W, SCREEN_H), size: [SCREEN_W, SCREEN_H] })
backdrop.z = -1
scene.add(backdrop)

effect(() => { backdrop.visible = !started.value })

scene.widgets(makeRoom(), makeSea(), makeCatSea(), makeIslandIntro(), makeIsland(), makePlayground(), makeCity(), makeMist(() => camX.value, () => cityShown.value), makeBookshopDoor(), makeBookStore(), makePark(), makeBookReminder(), makeAudioButton(), makeStrangeBook(), makeHud())
scene.open()
