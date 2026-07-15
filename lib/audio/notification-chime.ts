// Sintetizado con Web Audio API (dos tonos ascendentes) en vez de un archivo
// de audio — evita cargar un asset solo para un "ding" de dos notas.
//
// Los navegadores suspenden AudioContext hasta la primera interacción real
// del usuario con la página (política de autoplay). Se mantiene un único
// contexto a nivel de módulo y se intenta "despertarlo" (resume) en el
// primer click/tecla que ocurra en toda la app — así, para cuando llegue
// la primera notificación real, el contexto ya está corriendo en vez de
// crearse (y quedar bloqueado) recién en ese momento.
let sharedContext: AudioContext | null = null
let unlocked = false

function getAudioContextClass(): typeof AudioContext | null {
  if (typeof window === "undefined") return null
  return (
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext ??
    null
  )
}

function getSharedContext(): AudioContext | null {
  if (sharedContext) return sharedContext
  const AudioContextClass = getAudioContextClass()
  if (!AudioContextClass) return null
  sharedContext = new AudioContextClass()
  return sharedContext
}

export function unlockNotificationAudio() {
  if (unlocked) return
  const ctx = getSharedContext()
  if (!ctx) return
  if (ctx.state === "suspended") ctx.resume().catch(() => {})
  unlocked = true
}

export function playNotificationChime() {
  try {
    const ctx = getSharedContext()
    if (!ctx) return
    if (ctx.state === "suspended") ctx.resume().catch(() => {})

    const now = ctx.currentTime
    ;[880, 1320].forEach((freq, i) => {
      const start = now + i * 0.12
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "sine"
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.2, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.3)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.3)
    })
  } catch {
    // Web Audio no soportado/bloqueado — el badge visual sigue funcionando.
  }
}
