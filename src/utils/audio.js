export function resolveMediaUrl(url) {
  if (!url || typeof url !== 'string') return ''
  const trimmed = url.trim()
  if (!trimmed) return ''
  if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed
  const base = (import.meta.env.VITE_STATIC_BASE || '').trim().replace(/\/+$/, '')
  const path = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return `${base}${path}`
}

export function stopAudioPlayback(audioRef, utteranceRef) {
  if (audioRef?.current) {
    const audio = audioRef.current
    audioRef.current = null
    audio.onended = null
    audio.onerror = null
    try {
      audio.pause()
      audio.currentTime = 0
    } catch {
      // Ignore pause errors on uninitialized elements
    }
  }

  if (utteranceRef?.current) {
    utteranceRef.current.onend = null
    utteranceRef.current.onerror = null
    utteranceRef.current = null
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel()
    } catch {
      // Ignore speechSynthesis cancel errors
    }
  }
}

export function speakEnglishText(text, { rate = 1, utteranceRef, onEnd } = {}) {
  if (
    !text ||
    typeof window === 'undefined' ||
    !('speechSynthesis' in window) ||
    typeof SpeechSynthesisUtterance === 'undefined'
  ) {
    onEnd?.()
    return false
  }

  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    utterance.rate = rate

    const voices = window.speechSynthesis.getVoices?.() || []
    const enVoice =
      voices.find(v => /^en[-_]?US$/i.test(v.lang)) ||
      voices.find(v => /^en/i.test(v.lang))
    if (enVoice) {
      utterance.voice = enVoice
    }

    if (utteranceRef) {
      utteranceRef.current = utterance
    }

    const finish = () => {
      if (!utteranceRef || utteranceRef.current === utterance) {
        if (utteranceRef) utteranceRef.current = null
        onEnd?.()
      }
    }

    utterance.onend = finish
    utterance.onerror = finish
    window.speechSynthesis.speak(utterance)
    return true
  } catch {
    if (utteranceRef) utteranceRef.current = null
    onEnd?.()
    return false
  }
}

export function playAudioOrSpeech({
  url,
  fallbackText,
  rate = 1,
  audioRef,
  utteranceRef,
  onStart,
  onEnd,
}) {
  stopAudioPlayback(audioRef, utteranceRef)

  const resolvedUrl = resolveMediaUrl(url)
  if (!resolvedUrl) {
    if (!fallbackText) {
      onEnd?.()
      return
    }
    onStart?.()
    speakEnglishText(fallbackText, { rate, utteranceRef, onEnd })
    return
  }

  const audio = new Audio(resolvedUrl)
  audio.playbackRate = rate
  if (audioRef) {
    audioRef.current = audio
  }

  onStart?.()

  let settled = false
  const fallback = () => {
    if (settled) return
    settled = true
    if (audioRef && audioRef.current !== audio) return
    if (audioRef) audioRef.current = null
    if (fallbackText) {
      speakEnglishText(fallbackText, { rate, utteranceRef, onEnd })
    } else {
      onEnd?.()
    }
  }

  audio.onended = () => {
    if (settled) return
    settled = true
    if (!audioRef || audioRef.current === audio) {
      if (audioRef) audioRef.current = null
      onEnd?.()
    }
  }

  audio.onerror = fallback

  try {
    const playPromise = audio.play()
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(fallback)
    }
  } catch {
    fallback()
  }
}
