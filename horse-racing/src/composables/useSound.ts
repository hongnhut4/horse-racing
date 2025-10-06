


export function useSound() {
  const playSound = (sound: string) => {
    const audio = new Audio(`/sounds/${sound}.mp3`)
    audio.volume = 0.3
    audio.play().catch(() => {})
  }

  return {
    playStart: () => playSound('race-start'),
    playFinish: () => playSound('race-finish'),
    playWin: () => playSound('victory')
  }
}
