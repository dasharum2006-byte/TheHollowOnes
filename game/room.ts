 import { ROOM_HEADING, ROOM_BODY, SCENE1_DICTIONARY, SCENE2_DICTIONARY, CAT_HEADING, CAT_BODY,                 
 SCENE3_DICTIONARY, PARENTS_HEADING, PARENTS_BODY, SCENE4_DICTIONARY, FATHER_HEADING, FATHER_BODY, CHAT_BODY,     
 SCENE5_DICTIONARY, SCENE6_DICTIONARY, MOM_HEADING, MOM_BODY, SCENE7_DICTIONARY, BIRTHDAY_SIGN, BIRTHDAY_WISH,    
 BIRTHDAY_SIGNATURE, PLAYGROUND_BODY, PLAYGROUND_DICTIONARY, PLANE_BODY, PLANE_DICTIONARY, CRASH_BODY,            
 CRASH_DICTIONARY, SEA_BODY, SEA_DICTIONARY } from "./config"                                                     
   import { introVoice, started } from "./hud"                                                                    
   import { DOLPHIN_GAME_BODY, DOLPHIN_GAME_DICTIONARY } from "./config"                                          
   import { startCatSea } from "./CatSea"                                                                         
   import { startIslandIntro } from "./Island"
import { DevSkipButton } from "./devSkip"
import { LazyAudio } from "./voice"                                                                           
                                                                                                                  
   const happy = signal(false)                                                                                    
   const nextShown = signal(false)                                                                                
   const tip = signal("")                                                                                         
   const tipText = signal("")                                                                                     
   const tipX = signal(0)                                                                                         
   const tipY = signal(0)                                                                                         
                                                                                                                  
   const NEXT_DELAY = 2000                                                                                        
   let nextTimer: ReturnType<typeof setTimeout> | null = null                                                     
                                                                                                                  
   const clearTip = () => {                                                                                       
       tip.value = ""                                                                                             
       tipText.value = ""                                                                                         
   }                                                                                                              
                                                                                                                  
   const clearNext = () => {                                                                                      
       if (nextTimer !== null) {                                                                                  
           clearTimeout(nextTimer)                                                                                
           nextTimer = null                                                                                       
       }                                                                                                          
       nextShown.value = false                                                                                    
   }                                                                                                              
                                                                                                                  
   const showNextAfter = (delay: number = NEXT_DELAY) => {                                                        
       clearNext()                                                                                                
       nextTimer = setTimeout(() => {                                                                             
           nextTimer = null                                                                                       
           nextShown.value = true                                                                                 
       }, delay)                                                                                                  
   }                                                                                                              
                                                                                                                  
   // Флаги: speaking поднимается при старте аудио и опускается по его окончанию                                  
   // Аудио временно отключено: файл нужно загрузить без апострофа в имени (например I_am_12.mp3)                 
   const VOICE_FALLBACK_MS = 30000                                                                                
   let gen = 0                                                                                                    
   introVoice.addEventListener("completed", () => { if (gen === 0) happy.value = false })                         
                                                                                                                  
   let began = false                                                                                              
   effect(() => {                                                                                                 
       if (!started.value || began) return                                                                        
       began = true                                                                                               
       happy.value = true                                                                                         
       setTimeout(() => { if (gen === 0) happy.value = false }, VOICE_FALLBACK_MS)                                
       showNextAfter()                                                                                            
   })                                                                                                             
                                                                                                                  
   const page = signal(0)                                                                                         
   const catX = signal(-240)                                                                                      
   const catFrame = signal(0)                                                                                     
   const CAT_FRAMES = [                                                                                           
       "TheHollowOnes/public/images/animationcat/cat_1.png",                                                      
       "TheHollowOnes/public/images/animationcat/cat_2.png",                                                      
       "TheHollowOnes/public/images/animationcat/cat_3.png",                                                      
       "TheHollowOnes/public/images/animationcat/cat_4.png",                                                      
       "TheHollowOnes/public/images/animationcat/cat_5.png",                                                      
       "TheHollowOnes/public/images/animationcat/cat_6.png",                                                      
       "TheHollowOnes/public/images/animationcat/cat_7.png",                                                      
       "TheHollowOnes/public/images/animationcat/cat_8.png",                                                      
   ]                                                                                                              
   const CAT_W = 220                                                                                              
   const CAT_TARGET = (390 - CAT_W) / 2                                                                           
   const catImage = UIImage(CAT_FRAMES[0]).style({ width: CAT_W, height: CAT_W, objectFit: "contain" })
CAT_FRAMES.forEach((src) => { preloadImage(src, { width: CAT_W, height: CAT_W }).catch(() => {}) })
effect(() => { catImage.src = CAT_FRAMES[catFrame.value] ?? CAT_FRAMES[0] })

const PURR_FRAMES = [
    "TheHollowOnes/public/images/cat_purr/purr_1.png",
    "TheHollowOnes/public/images/cat_purr/purr_3.png",
    "TheHollowOnes/public/images/cat_purr/purr_4.png",
    "TheHollowOnes/public/images/cat_purr/purr_5.png",
    "TheHollowOnes/public/images/cat_purr/purr_6.png",
    "TheHollowOnes/public/images/cat_purr/purr_7.png",
    "TheHollowOnes/public/images/cat_purr/purr_8.png",
]
const PURR_W = CAT_W
const PURR_H = 260
const catSat = signal(false)
const purrActive = signal(false)
const purrFrame = signal(0)
const purrImage = UIImage(PURR_FRAMES[0]).style({ width: PURR_W, height: PURR_H, objectFit: "contain" })
PURR_FRAMES.forEach((src) => { preloadImage(src, { width: PURR_W, height: PURR_H }).catch(() => {}) })
effect(() => { purrImage.src = PURR_FRAMES[purrFrame.value] ?? PURR_FRAMES[0] })
let purrTimer: ReturnType<typeof setInterval> | null = null
let purrStopTimer: ReturnType<typeof setTimeout> | null = null
let purrHold = false
let catDragged = false
const purrSound = new LazyAudio(asset("/audio/cat_purr.wav"))
purrSound.ungated = true            // мурчание — фоновый звук, круглой кнопкой не блокируется

const sceneFrame = signal(0)
let sceneTimeout: ReturnType<typeof setTimeout> | null = null

const DAD_SEQUENCE = [
    "TheHollowOnes/public/images/albomparents/Father and Daughter at the Desk.png",
    "TheHollowOnes/public/images/albomparents/Warm Family Work Chat Moment.png",
    "TheHollowOnes/public/images/albomparents/dadlaptop.png",
]
const PLANE_SEQUENCE = [
    "TheHollowOnes/public/images/albomparents/airport.png",
    "TheHollowOnes/public/images/albomparents/Sunset Cockpit_ Pilots at Controls(1).png",
    "TheHollowOnes/public/images/albomparents/Aviation and Programming Bookshelf Display.png",
]

export const pageImage = () => {
    const p = page.value
    if (p === 4) return DAD_SEQUENCE[sceneFrame.value] ?? DAD_SEQUENCE[0]
    if (p === 6) return PLANE_SEQUENCE[sceneFrame.value] ?? PLANE_SEQUENCE[0]
    return "TheHollowOnes/public/images/roomgirl.png"
}

export const startSceneAnimation = () => {
    if (sceneTimeout) clearTimeout(sceneTimeout)
    sceneFrame.value = 0
    const p = page.peek()
    const sequence = p === 4 ? DAD_SEQUENCE : p === 6 ? PLANE_SEQUENCE : null
    if (!sequence) return

    const nextFrame = (frame: number) => {
        if (frame >= sequence.length || page.peek() !== p) return
        sceneFrame.value = frame
        sceneTimeout = setTimeout(() => nextFrame(frame + 1), 1000)
    }
    nextFrame(0)
}

const stopPurr = () => {
    purrSound.stop()
    if (purrTimer !== null) { clearInterval(purrTimer); purrTimer = null }
    if (purrStopTimer !== null) { clearTimeout(purrStopTimer); purrStopTimer = null }
    purrHold = false
    purrActive.value = false
    purrFrame.value = 0
}
const startPurr = (hold: boolean) => {
    if (!catSat.peek()) return
    purrHold = hold
    if (purrStopTimer !== null) { clearTimeout(purrStopTimer); purrStopTimer = null }
    if (purrTimer !== null) return
    purrActive.value = true
    purrFrame.value = 0
    purrSound.play()
    purrTimer = setInterval(() => {
        const next = purrFrame.value + 1
        if (next < PURR_FRAMES.length) {
            purrFrame.value = next
            return
        }
        if (purrHold) {
            purrFrame.value = 0
            return
        }
        if (purrTimer !== null) { clearInterval(purrTimer); purrTimer = null }
        purrStopTimer = setTimeout(stopPurr, 180)
    }, 110)
}

const GIRL_FRAMES = {                                                                                          
       neutral: "TheHollowOnes/public/images/girlroom2.png",                                                      
       happy: "TheHollowOnes/public/images/girlroom1.png",                                                        
   }                                                                                                              
   const girlImage = UIImage(GIRL_FRAMES.neutral).style({ width: 322, height: 560, objectFit: "contain" })        
   preloadImage(GIRL_FRAMES.neutral, { width: 322, height: 560 }).catch(() => {})                                 
   preloadImage(GIRL_FRAMES.happy, { width: 322, height: 560 }).catch(() => {})                                   
   effect(() => { girlImage.src = happy.value ? GIRL_FRAMES.happy : GIRL_FRAMES.neutral })                        
                                                                                                                  
   const voice2 = new AudioPlayer(asset("/audio/this.mp3"))                                                       
   voice2.addEventListener("completed", () => { happy.value = false })                                            
   let catPlayed = false                                                                                          
   const voice3 = new AudioPlayer(asset("/audio/and.mp3"))                                                        
   const voice4 = new AudioPlayer(asset("/audio/mydad.mp3"))                                                      
   const voice5 = new AudioPlayer(asset("/audio/wheniwaslittle.mp3"))                                             
                                                                                                                  
   const voice6 = new AudioPlayer(asset("/audio/mymom.mp3"))                                                      
   const voice7 = new AudioPlayer(asset("/audio/happyeva.mp3"))                                                   
   const voice8 = new AudioPlayer(asset("/audio/wheniwasseven.mp3"))                                              
                                                                                                                  
   const planeVoices = [                                                                                          
       new AudioPlayer(asset("/audio/plane1.mp3")),                                                               
       new AudioPlayer(asset("/audio/plane2.mp3")),                                                               
       new AudioPlayer(asset("/audio/plane3.mp3")),                                                               
       new AudioPlayer(asset("/audio/plane4.mp3")),                                                               
       new AudioPlayer(asset("/audio/plane5.mp3")),                                                               
   ]                                                                                                              
   let planeIdx = -1                                                                                              
   const choicesShown = signal(false)                                                                             
   let choiceTimer: ReturnType<typeof setTimeout> | null = null                                                   
                                                                                                                  
   const enterPage = (n: number) => {                                                                             
       page.value = n
       startSceneAnimation()                                                                                             
       clearTip()                                                                                                 
       clearNext()                                                                                                
       choicesShown.value = false                                                                                 
       if (choiceTimer !== null) {                                                                                
           clearTimeout(choiceTimer)                                                                              
           choiceTimer = null                                                                                     
       }                                                                                                          
       if (n === 9) {                                                                                             
           choiceTimer = setTimeout(() => {                                                                       
               choiceTimer = null                                                                                 
               choicesShown.value = true                                                                          
           }, NEXT_DELAY)                                                                                         
           return                                                                                                 
       }                                                                                                          
       showNextAfter()                                                                                            
   }                                                                                                              
                                                                                                                  
   const shakeX = signal(0)                                                                                       
   const shakeY = signal(0)                                                                                       
   const darkness = signal(0)                                                                                     
   let effectsTimer: ReturnType<typeof setInterval> | null = null                                                 
   const startPlaneEffects = () => {                                                                              
       if (effectsTimer !== null) return                                                                          
       let tick = 0                                                                                               
       effectsTimer = setInterval(() => {                                                                         
           tick++                                                                                                 
           shakeX.value = Math.random() * 6 - 3                                                                   
           shakeY.value = Math.random() * 4 - 2                                                                   
           darkness.value = (Math.sin(tick * 0.15) + 1) * 0.12                                                    
       }, 50)                                                                                                     
   }                                                                                                              
   const stopPlaneEffects = () => {                                                                               
       if (effectsTimer !== null) {                                                                               
           clearInterval(effectsTimer)                                                                            
           effectsTimer = null                                                                                    
       }                                                                                                          
       shakeX.value = 0                                                                                           
       shakeY.value = 0                                                                                           
       darkness.value = 0                                                                                         
   }                                                                                                              
   const crashVoices = [                                                                                          
       new AudioPlayer(asset("/audio/crash1.mp3")),                                                               
       new AudioPlayer(asset("/audio/crash2.mp3")),                                                               
       new AudioPlayer(asset("/audio/crash3.mp3")),                                                               
   ]                                                                                                              
   let crashIdx = -1                                                                                              
   const playCrash = (i: number) => {                                                                             
       if (page.value !== 9) return                                                                               
       if (i >= crashVoices.length) { crashIdx = -1; stopPlaneEffects(); return }                                 
       crashIdx = i                                                                                               
       crashVoices[i].time = 0                                                                                    
       crashVoices[i].play()                                                                                      
   }                                                                                                              
   crashVoices.forEach((v, i) => {                                                                                
       v.addEventListener("completed", () => { if (page.value === 9 && crashIdx === i) playCrash(i + 1) })        
   })                                                                                                             
   const playPlane = (i: number) => {                                                                             
       if (page.value !== 8 || i >= planeVoices.length) {                                                         
           if (page.value === 8 && i >= planeVoices.length) { planeIdx = -1 }                                     
           return                                                                                                 
       }                                                                                                          
       planeIdx = i                                                                                               
       planeVoices[i].time = 0                                                                                    
       planeVoices[i].play()                                                                                      
   }                                                                                                              
   planeVoices.forEach((v, i) => {                                                                                
       v.addEventListener("completed", () => { if (page.value === 8 && planeIdx === i) playPlane(i + 1) })        
   })                                                                                                             
   const stopPlane = () => {                                                                                      
       planeIdx = -1                                                                                              
       planeVoices.forEach((v) => v.stop())                                                                       
   }                                                                                                              
                                                                                                                  
   const startCat = () => {                                                                                       
       if (catPlayed) return                                                                                      
       catPlayed = true
    catSat.value = false
    stopPurr()                                                                                           
       happy.value = true                                                                                         
       voice2.time = 0                                                                                            
       voice2.play()                                                                                              
                                                                                                                  
       setTimeout(() => {                                                                                         
           happy.value = false                                                                                    
       }, VOICE_FALLBACK_MS)                                                                                      
                                                                                                                  
       const duration = 2000                                                                                      
       const interval = 40                                                                                        
       const totalTicks = duration / interval                                                                     
       const startX = -240                                                                                        
                                                                                                                  
       let tick = 0                                                                                               
                                                                                                                  
       const timer = setInterval(() => {                                                                          
           tick++                                                                                                 
                                                                                                                  
           const progress = Math.min(tick / totalTicks, 1)                                                        
                                                                                                                  
           // Перемещение кота                                                                                    
           catX.value = startX + (CAT_TARGET - startX) * progress                                                 
                                                                                                                  
           // Анимация без повторений                                                                             
           catFrame.value = Math.min(                                                                             
               Math.floor(progress * CAT_FRAMES.length),                                                          
               CAT_FRAMES.length - 1                                                                              
           )                                                                                                      
                                                                                                                  
           // Остановка кота                                                                                      
           if (progress >= 1) {                                                                                   
               catX.value = CAT_TARGET                                                                            
               catFrame.value = CAT_FRAMES.length - 1                                                             
               catSat.value = true
            clearInterval(timer)                                                                               
           }                                                                                                      
       }, interval)                                                                                               
   }                                                                                                              
                                                                                                                  
   const goNext = () => {                                                                                         
       clearTip()                                                                                                 
       clearNext()                                                                                                
                                                                                                                  
       if (page.value === 0) {                                                                                    
           gen++                                                                                                  
           introVoice.stop()                                                                                      
           happy.value = false                                                                                    
           enterPage(1)                                                                                           
           startCat()                                                                                             
           return                                                                                                 
       }                                                                                                          
                                                                                                                  
       if (page.value === 1) {                                                                                    
           stopPurr()
        catSat.value = false
        voice2.stop()                                                                                          
           happy.value = false                                                                                    
           enterPage(2)                                                                                           
           voice3.time = 0                                                                                        
           voice3.play()                                                                                          
           return                                                                                                 
       }                                                                                                          
                                                                                                                  
       if (page.value === 2) {                                                                                    
           voice3.stop()                                                                                          
           enterPage(3)                                                                                           
           voice4.time = 0                                                                                        
           voice4.play()                                                                                          
           return                                                                                                 
       }                                                                                                          
                                                                                                                  
       if (page.value === 3) {                                                                                    
           voice4.stop()                                                                                          
           enterPage(4)                                                                                           
           voice5.time = 0                                                                                        
           voice5.play()                                                                                          
           return                                                                                                 
       }                                                                                                          
                                                                                                                  
       if (page.value === 4) {
           voice5.stop()
           enterPage(6)
           voice6.time = 0
           voice6.play()
           return
       }                                                                                                          
                                                                                                                  
       if (page.value === 5) {                                                                                    
           voice7.stop()                                                                                          
           enterPage(6)                                                                                           
           voice6.time = 0                                                                                        
           voice6.play()                                                                                          
           return                                                                                                 
       }                                                                                                          
                                                                                                                  
       if (page.value === 6) {                                                                                    
           voice6.stop()                                                                                          
           enterPage(7)                                                                                           
           voice8.time = 0                                                                                        
           voice8.play()                                                                                          
           return                                                                                                 
       }                                                                                                          
                                                                                                                  
       if (page.value === 7) {                                                                                    
           voice8.stop()                                                                                          
           enterPage(8)                                                                                           
           playPlane(0)                                                                                           
           return                                                                                                 
       }                                                                                                          
                                                                                                                  
       if (page.value === 8) {                                                                                    
           stopPlane()                                                                                            
           enterPage(9)                                                                                           
           crashIdx = -1                                                                                          
           startPlaneEffects()                                                                                    
           playCrash(0)                                                                                           
       }                                                                                                          
   }                                                                                                              
                                                                                                                  
   const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")                                       
   const matchers = new Map<Record<string, string>, RegExp>()                                                     
   const reFor = (dict: Record<string, string>) => {                                                              
       let re = matchers.get(dict)                                                                                
       if (!re) {                                                                                                 
           const phrases = Object.keys(dict).sort((a, b) => b.length - a.length)                                  
           re = new RegExp("\\b(" + phrases.map(escapeRe).join("|") + ")\\b", "gi")                               
           matchers.set(dict, re)                                                                                 
       }                                                                                                          
       return re                                                                                                  
   }                                                                                                              
   const lookupIn = (dict: Record<string, string>, s: string) => {                                                
       const k = Object.keys(dict).find((x) => x.toLowerCase() === s.toLowerCase())                               
       return k ? dict[k] : ""                                                                                    
   }                                                                                                              
                                                                                                                  
   const Paragraph = (                                                                                            
       text: string,                                                                                              
       pi: number,                                                                                                
       dict: Record<string, string>,                                                                              
       fs: number = 17,                                                                                           
       align: "left" | "center" = "left",                                                                         
       bold: boolean = false,                                                                                     
   ) => {                                                                                            
       const line = fs + 5                                                                                        
       const speakerMatch = text.match(/^([A-Z][A-Za-z]+):\s*/)                                                   
       const speaker = speakerMatch?.[1]                                                                          
       const body = speaker && speakerMatch ? text.slice(speakerMatch[0].length) : text                           
       const parts = Object.keys(dict).length === 0 ? [body] : body.split(reFor(dict))                            
       const runs: UITextPart[] = []                                                                              
                                                                                                                  
       if (speaker) {                                                                                             
           runs.push(UIText(`${speaker}: `).style({ fontWeight: 700, color: "#111111" }))                         
       }                                                                                                          
                                                                                                                  
       parts.forEach((part, i) => {                                                                               
           if (!part) return                                                                                      
           if (i % 2 === 1) {                                                                                     
               const tr = lookupIn(dict, part)                                                                    
               const id = `${page.peek()}-${pi}-${i}`                                                             
               runs.push(                                                                                         
                   UIText(part)                                                                                   
                       .style({                                                                                   
                           textDecoration: "underline",                                                           
                           color: () => (tip.value === id ? "#8a4fff" : "#333333"),                               
                       })                                                                                         
                       .onClick((ev) => {                                                                         
                           if (tip.value === id) {                                                                
                               clearTip()                                                                         
                               return                                                                             
                           }                                                                                      
                           const rect = ev.target.getBoundingClientRect()                                         
                           if (rect) {                                                                            
                               tipX.value = rect.left + rect.width / 2                                            
                               tipY.value = rect.top - 4                                                          
                           } else {                                                                               
                               tipX.value = ev.clientX                                                            
                               tipY.value = ev.clientY - 18                                                       
                           }                                                                                      
                           tip.value = id                                                                         
                           tipText.value = tr                                                                     
                           setTimeout(() => {                                                                     
                               if (tip.value === id) clearTip()                                                   
                           }, 2500)                                                                               
                       }),                                                                                        
               )                                                                                                  
           } else {                                                                                               
               runs.push(part)                                                                                    
           }                                                                                                      
       })                                                                                                         
                                                                                                                  
       return UIText(runs).style({                                                                                
           fontSize: fs,                                                                                          
           lineHeight: line,                                                                                      
           color: "#000000",                                                                                      
           textAlign: align,                                                                                      
           width: "100%",                                                                                         
           textWrap: "pretty",  
           fontWeight: bold ? 700 : "normal"                                                                                  
       })                                                                                                         
   }
   
    const RoomImage = () => UIImage(() => pageImage()).style({
        position: "absolute", top: 0, left: 0, right: 0, bottom: 0, objectFit: "cover"
    })
                                                                                                                  
   const seaShown = signal(false)                                                                                 
   const seaDone = signal(false)                                                                                  

const SEA_LANDING = [
    "TheHollowOnes/public/images/airplanesea/landing_1.png",
    "TheHollowOnes/public/images/airplanesea/landing_2.png",
    "TheHollowOnes/public/images/airplanesea/landing_3.png",
    "TheHollowOnes/public/images/airplanesea/landing_4.png",
]
const SEA_STORY = [
    "TheHollowOnes/public/images/airplanesea/mermaid.png",
    "TheHollowOnes/public/images/airplanesea/evacuation.png",
    "TheHollowOnes/public/images/airplanesea/dolphin_eva.png",
    "TheHollowOnes/public/images/airplanesea/dolphin_girl.png",
    "TheHollowOnes/public/images/airplanesea/dolphin_riders.png",
]
const seaSceneSrc = signal(SEA_LANDING[0])
const seaSceneImage = UIImage(SEA_LANDING[0]).style({
    position: "absolute", top: 160, left: 12, right: 12, height: 260, objectFit: "contain",
})
;[...SEA_LANDING, ...SEA_STORY].forEach((src) => { preloadImage(src, { width: 366, height: 260 }).catch(() => {}) })
effect(() => { seaSceneImage.src = seaSceneSrc.value })
let seaSceneTimer: ReturnType<typeof setTimeout> | null = null
const stopSeaScene = () => {
    if (seaSceneTimer !== null) { clearTimeout(seaSceneTimer); seaSceneTimer = null }
    seaSceneSrc.value = SEA_LANDING[0]
}
const startSeaScene = () => {
    stopSeaScene()
    let i = 0
    const story = () => {
        if (!seaShown.peek()) return
        seaSceneSrc.value = SEA_STORY[i]
        i += 1
        if (i < SEA_STORY.length) {
            seaSceneTimer = setTimeout(story, 2600)
        } else {
            seaSceneTimer = null
        }
    }
    const landing = () => {
        if (!seaShown.peek()) return
        seaSceneSrc.value = SEA_LANDING[i]
        i += 1
        if (i < SEA_LANDING.length) {
            seaSceneTimer = setTimeout(landing, 220)
        } else {
            i = 0
            seaSceneTimer = setTimeout(story, 600)
        }
    }
    landing()
}
   const seaNextShown = signal(false)                                                                             
   let seaNextTimer: ReturnType<typeof setTimeout> | null = null                                                  
                                                                                                                  
   const clearSeaNext = () => {                                                                                   
       if (seaNextTimer !== null) {                                                                               
           clearTimeout(seaNextTimer)                                                                             
           seaNextTimer = null                                                                                    
       }                                                                                                          
       seaNextShown.value = false                                                                                 
   }                                                                                                              
                                                                                                                  
   const showSeaNextAfter = () => {                                                                               
       clearSeaNext()                                                                                             
       seaNextTimer = setTimeout(() => {                                                                          
           seaNextTimer = null                                                                                    
           if (seaShown.value && !seaDone.value) seaNextShown.value = true                                        
       }, 2000)                                                                                                   
   }                                                                                                              
                                                                                                                  
   const seaPlayBtn = UIButton(UIText("Play").style({ color: "#1f1f22", fontSize: 20, fontWeight: 700 }))         
       .named("seaPlay")                                                                                          
       .style({ width: 200, height: 52, borderRadius: 26, bgColor: "#a9adb3", mt: 8, $pressed: { opacity: 0.7 }   
 })                                                                                                               
       .onClick(() => {                                                                                           
           seaIdx = -1                                                                                            
           seaVoices.forEach((v) => v.stop())                                                                     
           clearTip()                                                                                             
           seaShown.value = false                                                                                 
           stopSeaScene()
           startCatSea()                                                                                          
       })                                                                                                         
   const seaVoices = [                                                                                            
       new AudioPlayer(asset("/audio/sea1.mp3")),                                                                 
       new AudioPlayer(asset("/audio/sea2.mp3")),                                                                 
       new AudioPlayer(asset("/audio/sea3.mp3")),                                                                 
       new AudioPlayer(asset("/audio/sea4.mp3")),                                                                 
       new AudioPlayer(asset("/audio/sea5.mp3")),                                                                 
       new AudioPlayer(asset("/audio/sea6.mp3")),                                                                 
       new AudioPlayer(asset("/audio/sea7.mp3")),                                                                 
   ]                                                                                                              
   let seaIdx = -1                                                                                                
   const playSea = (i: number) => {                                                                               
       if (!seaShown.value) { seaIdx = -1; return }                                                               
       if (i >= seaVoices.length) { seaIdx = -1; clearTip(); return }                                             
       seaIdx = i                                                                                                 
       seaVoices[i].time = 0                                                                                      
       seaVoices[i].play()                                                                                        
   }                                                                                                              
   seaVoices.forEach((v, i) => {                                                                                  
       v.addEventListener("completed", () => { if (seaShown.value && seaIdx === i) playSea(i + 1) })              
   })                                                                                                             
   const stopRoomAudio = () => {
    introVoice.stop()
    voice2.stop()
    voice3.stop()
    voice4.stop()
    voice5.stop()
    voice6.stop()
    voice7.stop()
    voice8.stop()
    planeVoices.forEach((v) => v.stop())
    crashVoices.forEach((v) => v.stop())
    seaVoices.forEach((v) => v.stop())
    planeIdx = -1
    crashIdx = -1
    seaIdx = -1
    stopPlaneEffects()
}

const PREV_PAGE: Record<number, number> = { 1: 0, 2: 1, 3: 2, 4: 3, 6: 4, 7: 6, 8: 7, 9: 8 }
const goBack = () => {
    const prev = PREV_PAGE[page.value]
    if (prev === undefined) return
    stopRoomAudio()
    clearTip()
    clearNext()
    stopPurr()
    enterPage(prev)
}


const goSea = () => {
    stopRoomAudio()
    clearTip()
    seaShown.value = true
    seaDone.value = false
    startSeaScene()
    playSea(0)
    showSeaNextAfter()
}
export const makeSea = () =>                                                                                   
       UIWidget(                                                                                                  
           seaSceneImage,                                                                                                     
           UIScrollable(                                                                                          
               UIColumn(...SEA_BODY.map((t, i) => Paragraph(t, i, SEA_DICTIONARY, 17)))                           
                   .style({ gap: 10, overflow: "visible", alignItems: "stretch" }),                               
           ).style({                                                                                              
               position: "absolute", top: 430, left: 12, right: 12, bottom: 100,                                  
               bgColor: "#ffffffee", borderRadius: 16, p: 12,                                                     
               display: () => (seaShown.value && !seaDone.value ? "flex" : "none"),                               
           }),                                                                                                    
           UIColumn(                                                                                              
            ...DOLPHIN_GAME_BODY.map((t, i) => Paragraph(t, i, DOLPHIN_GAME_DICTIONARY, 18, "center", i === 0)),    
               seaPlayBtn,                                                                                        
           ).style({                                                                                              
               position: "absolute", top: 430, left: 28, right: 28,                                               
               bgColor: "#ffffffee", borderRadius: 16, p: 16, gap: 12,                                            
               alignItems: "center", overflow: "visible",                                                         
               display: () => (seaShown.value && seaDone.value ? "flex" : "none"),                                
           }),                                                                                                    
           UIButton(UIText("Назад").style({ color: "#1f1f22", fontSize: 14, fontWeight: 700 }))
               .named("seaBack")
               .style({
                   position: "absolute", bottom: 32, left: 12, width: 76, height: 52, borderRadius: 26,
                   bgColor: "#a9adb3", $pressed: { opacity: 0.7 },
                   display: () => (seaShown.value && !seaDone.value && seaNextShown.value ? "flex" : "none"),
               })
               .onClick(() => {
                   clearSeaNext()
                   seaVoices.forEach((v) => v.stop())
                   seaIdx = -1
                   clearTip()
                   stopSeaScene()
                   seaShown.value = false
               }),
           UIButton(UIText("Далее").style({ color: "#1f1f22", fontSize: 18, fontWeight: 700 }))                   
               .named("seaNext")                                                                                  
               .style({                                                                                           
                   position: "absolute", bottom: 32, left: 95, width: 200, height: 52, borderRadius: 26,          
                   bgColor: "#a9adb3", $pressed: { opacity: 0.7 },                                                
                   display: () => (seaShown.value && !seaDone.value && seaNextShown.value ? "flex" : "none"),     
               })                                                                                                 
               .onClick(() => {                                                                                   
                   clearSeaNext()                                                                                 
                   seaVoices.forEach((v) => v.stop())                                                             
                   seaIdx = -1                                                                                    
                   clearTip()                                                                                     
                   seaDone.value = true                                                                           
               }),                                                                                                
               DevSkipButton(() => {
            if (!seaDone.value) {
                clearSeaNext()
                seaVoices.forEach((v) => v.stop())
                seaIdx = -1
                clearTip()
                seaDone.value = true
            } else {
                seaShown.value = false
                stopSeaScene()
                startCatSea()
            }
        }),
       ).style({                                                                                                  
           top: 0, left: 0, right: 0, bottom: 0, bgColor: "#e6e6e6",                                              
           display: () => (seaShown.value ? "flex" : "none"),                                                     
       })                                                                                                         
                                                                                                                  
   export const makeRoom = () =>                                                                                  
       UIWidget(                                                                                                  
           UIImage("TheHollowOnes/public/images/roomgirl.png").style({                                            
               position: "absolute", top: 0, left: 0, right: 20, bottom: 0, objectFit: "cover",                   
           }),                                                                                                    
           UIColumn(girlImage).style({ position: "absolute", left: -40, bottom: 90 }),                            
           UIColumn(catImage).style({
            position: "absolute", left: () => catX.value, bottom: 90,
            display: () => (page.value === 1 && !purrActive.value ? "flex" : "none"),
        }),
        UIColumn(purrImage).style({
            position: "absolute", left: () => catX.value, bottom: 90,
            display: () => (page.value === 1 && purrActive.value ? "flex" : "none"),
        }),
        UIButton()
            .named("cat-pet")
            .style({
                position: "absolute", left: () => catX.value, bottom: 90,
                width: PURR_W, height: PURR_H,
                display: () => (page.value === 1 && catSat.value ? "flex" : "none"),
            })
            .onTouchStart((ev) => {
                catDragged = false
                ev.track({
                    onMove: () => { catDragged = true; startPurr(true) },
                    onEnd: () => { purrHold = false },
                    onCancel: () => { purrHold = false },
                })
            })
            .onClick(() => {
                if (catDragged) { catDragged = false; return }
                startPurr(false)
            }),
        UIColumn(() => [                                                                                       
               UIImage(                                                                                           
                   page.value === 9                                                                               
                       ? "TheHollowOnes/public/images/cat.png"                                                    
                       : page.value === 8                                                                         
                       ? "TheHollowOnes/public/images/Adventurous.png"                                            
                       : page.value === 7                                                                         
                       ? "TheHollowOnes/public/images/girlplane.png"                                              
                       : page.value === 6                                                                         
                       ? "TheHollowOnes/public/images/albomparents/airport.png"                                   
                       : page.value === 5                                                                         
                       ? "TheHollowOnes/public/images/albomparents/HB.png"                                        
                       : page.value === 4                                                                         
                       ? "TheHollowOnes/public/images/albomparents/dadlaptop.png"                                 
                       : page.value === 3                                                                         
                       ? "TheHollowOnes/public/images/albomparents/albomfather.png"                               
                       : "TheHollowOnes/public/images/albomparents/albomparents.png",                             
               ).style({                                                                                          
                   width: 366, height: 260, objectFit: "contain",                        
                   transform: () => `translateX(${shakeX.value}px) translateY(${shakeY.value}px)`,                
               }),                                                                                                
           ]).style({                                                                                             
               position: "absolute", top: 0, left: 0, right: 0, bottom: 0,                                        
               bgColor: "#e6e6e6", alignItems: "center", pt: 160,                  
               display: () => (page.value >= 2 ? "flex" : "none"),                                                
           }),                                                                                                    
           UIColumn().style({                                                                                     
               position: "absolute", top: 0, left: 0, right: 0, bottom: 0,                                        
               bgColor: "#000000", opacity: () => darkness.value,                                                 
               display: () => (page.value === 9 ? "flex" : "none"),                                               
           }),                                                                                                    
           UIButton()                                                                                             
               .named("dismissTip")                                                                               
               .style({                                                                                           
                   position: "absolute", top: 0, left: 0, right: 0, bottom: 0,                                    
                   display: () => (tip.value ? "flex" : "none"),                                                  
               })                                                                                                 
               .onClick(() => { clearTip() }),                                                                    
           UIColumn(                                                                                              
               UIColumn(() => {                                                                                   
                   const pg = page.value                                                                          
                   if (pg === 5) {
                       return [
                           ...BIRTHDAY_WISH.split("\n").map((l, i) => Paragraph(l, i, SCENE7_DICTIONARY, 17, "left")),
                           ...BIRTHDAY_SIGNATURE.split("\n").map((l, i) => Paragraph(l, i + 10, SCENE7_DICTIONARY, 19, "center")),
                       ]
                   }
                   const second = pg === 1                                                                        
                   const dict = pg === 9 ? CRASH_DICTIONARY : pg === 8 ? PLANE_DICTIONARY : pg === 7 ?            
 PLAYGROUND_DICTIONARY : pg === 6 ? SCENE6_DICTIONARY : pg === 4 ? SCENE5_DICTIONARY : pg === 3 ?                 
 SCENE4_DICTIONARY : pg === 2 ? SCENE3_DICTIONARY : second ? SCENE2_DICTIONARY : SCENE1_DICTIONARY                
                   const fs = 17                                                                                  
                   const body = pg === 9 ? CRASH_BODY : pg === 8 ? PLANE_BODY : pg === 7 ? PLAYGROUND_BODY : pg   
 === 6 ? MOM_BODY : pg === 4 ? CHAT_BODY : pg === 3 ? FATHER_BODY : pg === 2 ? PARENTS_BODY : second ? CAT_BODY : 
 ROOM_BODY                                                                                                        
                   const heading = pg >= 7 ? "" : pg === 6 ? MOM_HEADING : pg === 4 ? "" : pg === 3 ?             
 FATHER_HEADING : pg === 2 ? PARENTS_HEADING : second ? CAT_HEADING : ROOM_HEADING                                
                   return [                                                                                       
                       heading ? UIText(heading).style({ color: "#000000", fontSize: 18, fontWeight: 700,         
 textAlign: "center" }) : null,                                                                                   
                       ...body.split("\n\n").map((p, i) => Paragraph(p, i, dict, fs)),                            
                   ]                                                                                              
               }).style({                                                                                         
                   bgColor: "#ffffffd2", borderRadius: 16, p: 12,                                                 
                   gap: 8, overflow: "visible", alignItems: "stretch",                                            
               }),                                                                                                
           ).style({                                                                                                      
       position: "absolute",                                                                                      
       top: () => (page.value >= 2 ? 425 : 64),                                                                   
       left: 12, right: 12,                                                                                       
       overflow: "visible",                                                                                       
       display: "flex",                                                       
   }),                                        
           UIText(() => tipText.value).style({                                                                    
               position: "absolute",                                                                              
               left: () => tipX.value,                                                                            
               top: () => tipY.value,                                                                             
               transform: "translate(-50%, -100%)",                                                               
               textAlign: "center", color: "#8a4fff", fontSize: 16, fontWeight: 700,                              
               bgColor: "#ffffffe8", borderRadius: 6, py: 2, px: 0, maxWidth: 320,                                
               display: () => (tipText.value ? "flex" : "none"), zIndex: 60,                                      
           }).onClick(() => clearTip()),                                                                          
           UIColumn(Paragraph(BIRTHDAY_SIGN, 0, SCENE7_DICTIONARY, 12, "center")).style({                         
               position: "absolute", top: 278, left: 96, width: 132, overflow: "visible",                         
               display: () => (page.value === 5 ? "flex" : "none"),                                               
           }),                                                                                                                                                                                                                                                                                                            
           UIButton(UIText("Назад").style({ color: "#1f1f22", fontSize: 14, fontWeight: 700 }))
               .named("back")
               .style({
                   position: "absolute", bottom: 32, left: 12, width: 76, height: 52, borderRadius: 26,
                   bgColor: "#a9adb3", $pressed: { opacity: 0.7 },
                   display: () => (nextShown.value && page.value > 0 ? "flex" : "none"),
               })
               .onClick(() => goBack()),
           UIButton(UIText("Далее").style({ color: "#1f1f22", fontSize: 18, fontWeight: 700 }))                   
               .named("next")                                                                                     
               .style({                                                                                           
                   position: "absolute", bottom: 32, left: 95, width: 200, height: 52, borderRadius: 26,          
                   bgColor: "#a9adb3", $pressed: { opacity: 0.7 },                                                
                   display: () => (nextShown.value ? "flex" : "none"),                                            
               })                                                                                                 
               .onClick(() => goNext()),                                                                          
           UIRow(                                                                                                 
               UIButton(UIText("In the sea").style({ color: "#1f1f22", fontSize: 16, fontWeight: 700 }))          
                   .named("sea").onClick(() => goSea())                                                           
                   .style({ flex: 1, height: 52, borderRadius: 26, bgColor: "#a9adb3", $pressed: { opacity: 0.7 } 
 }),                                                                                                              
               UIButton(UIText("On an island").style({ color: "#1f1f22", fontSize: 16, fontWeight: 700 }))
                .named("island")
                .style({ flex: 1, height: 52, borderRadius: 26, bgColor: "#a9adb3", $pressed: { opacity: 0.7 } })
                .onClick(() => {
                    stopRoomAudio()
                    startIslandIntro()
                }),
                                                                                                                          
           ).style({                                                                                              
               position: "absolute", bottom: 32, left: 16, right: 84, gap: 12,                                    
               display: () => (choicesShown.value ? "flex" : "none"),                                             
           }),                                                                                                    
               DevSkipButton(() => {
            if (page.value === 9) {
                stopRoomAudio()
                startIslandIntro()
            } else {
                goNext()
            }
        }),
       ).style({                                                                                                  
           top: 0, left: 0, right: 0, bottom: 0,                                                                  
           display: () => (started.value ? "flex" : "none"),                                                      
       })                                         