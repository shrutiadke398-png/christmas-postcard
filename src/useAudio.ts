import { useCallback, useEffect, useRef, useState } from 'react'
import musicUrl from './assets/christmas-music.mp3'
import chimeUrl from './assets/gift-chime.mp3'
import clickUrl from './assets/switch-click.mp3'

const VOLUME = 0.5
const MUSIC_DELAY = 2600 // the tree is most of the way lit

export function useAudio() {
  const audio = useRef<{ music: HTMLAudioElement; click: HTMLAudioElement; chime: HTMLAudioElement } | null>(null)
  const timers = useRef<number[]>([])
  const started = useRef(false)
  const [muted, setMuted] = useState(false)

  useEffect(() => {
    const music = new Audio(musicUrl)
    const click = new Audio(clickUrl)
    const chime = new Audio(chimeUrl)
    chime.preload = 'auto'
    chime.volume = 0.6
    music.loop = true
    music.preload = click.preload = 'auto'
    audio.current = { music, click, chime }
    const onVisibility = () => {
      if (!started.current) return
      if (document.hidden) music.pause()
      else music.play().catch(() => {})
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      timers.current.forEach(clearInterval)
      music.pause()
    }
  }, [])

  const clear = () => {
    timers.current.forEach(clearInterval) // also clears timeouts
    timers.current = []
  }

  // Some browsers only allow sound once the finger lifts, so a refused play is retried then.
  const play = (el: HTMLAudioElement, wanted = () => true) =>
    void el.play().catch(() => {
      const retry = () => {
        window.removeEventListener('pointerup', retry)
        window.removeEventListener('keyup', retry)
        if (wanted()) el.play().catch(() => {})
      }
      window.addEventListener('pointerup', retry)
      window.addEventListener('keyup', retry)
    })

  const click = () => {
    const el = audio.current!.click
    el.currentTime = 0
    play(el)
  }

  /** Lights on: the switch clicks, and the music comes in from the beginning as the tree fills with light. */
  const start = useCallback(() => {
    if (!audio.current) return
    const { music } = audio.current
    clear()
    click()
    started.current = true
    // The music has to be started inside the gesture: start it silent, then bring it in with the lights.
    music.currentTime = 0
    music.volume = 0
    const canFade = music.volume === 0 // iOS ignores volume; there it simply plays straight away
    play(music, () => started.current)
    if (!canFade) return
    timers.current.push(
      window.setTimeout(() => {
        music.currentTime = 0
        const fade = window.setInterval(() => {
          music.volume = Math.min(VOLUME, music.volume + VOLUME / 24)
          if (music.volume >= VOLUME) clearInterval(fade)
        }, 50)
        timers.current.push(fade)
      }, MUSIC_DELAY),
    )
  }, [])

  /** Lights off: the switch clicks and the music fades away with them. */
  const stop = useCallback(() => {
    if (!audio.current) return
    const { music } = audio.current
    clear()
    click()
    started.current = false
    const from = music.volume
    let left = 18
    const fade = window.setInterval(() => {
      left -= 1
      music.volume = Math.max(0, (from * left) / 18)
      if (left <= 0 || music.volume === from) {
        clearInterval(fade)
        music.pause()
      }
    }, 50)
    timers.current.push(fade)
  }, [])

  const toggle = useCallback(() => {
    if (!audio.current) return
    const next = !audio.current.music.muted
    audio.current.music.muted = next
    audio.current.chime.muted = next
    if (!next && started.current && audio.current.music.paused) audio.current.music.play().catch(() => {})
    setMuted(next)
  }, [])

  const chime = useCallback(() => {
    const el = audio.current?.chime
    if (!el) return
    el.currentTime = 0
    el.play().catch(() => {})
  }, [])

  return { start, stop, chime, muted, toggle }
}
