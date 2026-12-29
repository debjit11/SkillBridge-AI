import { useRef, useEffect, useState } from 'react'
import { Volume2, Pause, Mic, Square, RotateCcw } from 'lucide-react'
import { languageNames, type Lang } from './types'
import { useAction, useUI } from './shared'
import { api, client } from './api'

// Decode the browser's native recording locally, then mix and resample for Saaras.
export async function wav(blob: Blob): Promise<Blob> {
  const decoder = new AudioContext()
  let native: AudioBuffer
  try {
    native = await decoder.decodeAudioData(await blob.arrayBuffer())
  } finally {
    await decoder.close()
  }
  const count = Math.min(480000, Math.ceil(16000 * native.duration))
  const ctx = new OfflineAudioContext(1, count, 16000)
  const input = ctx.createBufferSource()
  input.buffer = native
  input.connect(ctx.destination)
  input.start()
  const samples = (await ctx.startRendering()).getChannelData(0)
  const data = new ArrayBuffer(44 + samples.length * 2)
  const view = new DataView(data)
  const str = (i: number, s: string) =>
    [...s].forEach((c, n) => view.setUint8(i + n, c.charCodeAt(0)))
  const int = (offset: number, v: number) => view.setUint32(offset, v, true)
  str(0, 'RIFF')
  int(4, data.byteLength - 8)
  str(8, 'WAVEfmt ')
  int(16, 16)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  int(24, 16000)
  int(28, 32000)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  str(36, 'data')
  int(40, data.byteLength - 44)
  samples.forEach((v, i) =>
    view.setInt16(44 + 2 * i, Math.max(-1, Math.min(1, v)) * 32767, true),
  )
  return new Blob([data], { type: 'audio/wav' })
}
export async function translateEnglish(text: string, language: Lang) {
  if (text.length > 1000)
    throw Error('Translation needs 1,000 characters or fewer.')
  const result = await api<{ text: string }>('translate', {
    text,
    language,
  }).finally(() => client.invalidateQueries({ queryKey: ['health'] }))
  return result.text
}

let currentPlayer: HTMLAudioElement | null = null

export function Listen({
  text,
  language,
  englishSource = false,
}: {
  text: string
  language?: Lang
  englishSource?: boolean
}) {
  const { health, lang, t } = useUI(),
    { run, busy } = useAction()
  const [speed, setSpeed] = useState(1)
  const [playing, setPlaying] = useState(false),
    [ended, setEnded] = useState(false)
  const audio = useRef<HTMLAudioElement | null>(null)
  const code = language || lang
  const generation = useRef(0)
  useEffect(() => {
    setEnded(false)
    setPlaying(false)
    return () => {
      generation.current++
      if (currentPlayer === audio.current) currentPlayer = null
      audio.current?.pause()
      if (audio.current) URL.revokeObjectURL(audio.current.src)
      audio.current = null
    }
  }, [text, code, englishSource])
  if (!health.live || (health.used >= health.limit && !audio.current))
    return null
  function toggle() {
    run(async () => {
      if (playing) {
        audio.current?.pause()
        setPlaying(false)
        return
      }
      if (!audio.current) {
        const version = generation.current
        const spoken =
          englishSource && code !== 'en'
            ? await translateEnglish(text, code)
            : text
        if (version !== generation.current) return
        const blob = await api<Blob>('speech/speak', {
          text: spoken.slice(0, 2000),
          language: code,
        }).finally(() => {
          void client.invalidateQueries({ queryKey: ['health'] })
        })
        if (version !== generation.current) return
        audio.current = new Audio(URL.createObjectURL(blob))
        audio.current.onended = () => {
          setPlaying(false)
          setEnded(true)
        }
      }
      const player = audio.current
      if (currentPlayer !== player) currentPlayer?.pause()
      currentPlayer = player
      player.onpause = () => setPlaying(false)
      player.playbackRate = speed
      await player.play()
      setPlaying(!player.paused)
    })
  }
  return (
    <span className="row playback">
      <button
        type="button"
        className="btn outline small"
        disabled={busy}
        onClick={toggle}
      >
        {playing ? <Pause /> : ended ? <RotateCcw /> : <Volume2 />}
        {busy
          ? t('Preparing audio…', 'অডিও তৈরি হচ্ছে…', 'ऑडियो तैयार हो रहा है…')
          : playing
            ? t('Pause', 'থামান', 'रोकें')
            : ended
              ? t('Replay', 'আবার শুনুন', 'दोबारा सुनें')
              : t('Listen', 'শুনুন', 'सुनें')}
      </button>
      {(playing || audio.current) && (
        <select
          aria-label={t('Playback speed', 'শোনার গতি', 'प्लेबैक की गति')}
          value={speed}
          onChange={(e) => {
            const rate = Number(e.target.value)
            setSpeed(rate)
            if (audio.current) audio.current.playbackRate = rate
          }}
        >
          {[0.75, 1, 1.25, 1.5].map((rate) => (
            <option key={rate} value={rate}>
              {rate}×
            </option>
          ))}
        </select>
      )}
      {playing && (
        <button
          type="button"
          className="text"
          onClick={() => {
            audio.current?.pause()
            if (audio.current) audio.current.currentTime = 0
            setEnded(true)
          }}
        >
          {t('Stop audio', 'অডিও বন্ধ করুন', 'ऑडियो बंद करें')}
        </button>
      )}
    </span>
  )
}
export function VoiceInput({
  value,
  change,
  language,
  placeholder,
}: {
  value: string
  change: (s: string) => void
  language?: Lang
  placeholder?: string
}) {
  const { health, lang, t, notify } = useUI(),
    { run, busy } = useAction()
  const [fromEnglish, setFromEnglish] = useState(false)
  const [dictate, setDictate] = useState(false)
  const [seconds, setSeconds] = useState(-1)
  const recorder = useRef<MediaRecorder | null>(null)
  const timer = useRef<number>(0),
    active = useRef(true)
  const target = language || lang
  const translate = target !== 'en' && fromEnglish
  const langCode = translate ? 'en' : target
  const session = useRef(0)
  useEffect(() => {
    active.current = true
    setSeconds(-1)
    return () => {
      session.current++
      active.current = false
      clearInterval(timer.current)
      const r = recorder.current
      if (r) {
        r.onstop = null
        r.stream.getTracks().forEach((a) => a.stop())
      }
    }
  }, [target])
  function stop() {
    if (recorder.current?.state === 'recording') recorder.current.stop()
    clearInterval(timer.current)
    setSeconds(-1)
  }
  function start() {
    run(async () => {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
        throw Error('Recording unavailable. Use the text field.')
      currentPlayer?.pause()
      const id = session.current
      const stream = await navigator.mediaDevices
        .getUserMedia({ audio: true })
        .catch(() => {
          throw Error(
            t(
              'Microphone unavailable. Check browser permissions or type your answer.',
              'মাইক্রোফোন চালু হয়নি। অনুমতি দেখুন বা উত্তর লিখুন।',
              'माइक्रोफ़ोन उपलब्ध नहीं है। अनुमति जाँचें या उत्तर लिखें।',
            ),
          )
        })
      const release = () => stream.getTracks().forEach((a) => a.stop())
      if (!active.current || id !== session.current) {
        release()
        return
      }
      try {
        const r = (recorder.current = new MediaRecorder(stream)),
          parts: Blob[] = []
        r.ondataavailable = (e) => parts.push(e.data)
        r.onerror = () => {
          release()
          stop()
          notify('Recording stopped. Type your answer instead.', true)
        }
        r.onstop = () => {
          clearInterval(timer.current)
          setSeconds(-1)
          release()
          if (!active.current || id !== session.current) return
          run(async () => {
            const form = new FormData()
            form.append(
              'file',
              await wav(new Blob(parts, { type: r.mimeType })),
              'answer.wav',
            )
            const { transcript } = await api<{ transcript: string }>(
              'speech/transcribe?language=' +
                langCode +
                (dictate ? '&dictate=true' : ''),
              form,
            ).finally(() => {
              void client.invalidateQueries({ queryKey: ['health'] })
            })
            if (!active.current || id !== session.current) return
            const append = (words: string) =>
              change((value + ' ' + words).trim().slice(0, 2000))
            if (!translate) return append(transcript)
            try {
              const translated = await translateEnglish(transcript, target)
              if (active.current && id === session.current) append(translated)
            } catch (error) {
              if (active.current && id === session.current) append(transcript)
              throw error
            }
          })
        }
        r.start()
        setSeconds(0)
        let s = 0
        timer.current = window.setInterval(() => {
          if (++s >= 29) stop()
          else setSeconds(s)
        }, 1000)
      } catch (e) {
        release()
        throw e
      }
    })
  }
  return (
    <div className="stack tight">
      <textarea
        maxLength={2000}
        aria-label={t('Your answer', 'আপনার উত্তর', 'आपका उत्तर')}
        placeholder={
          placeholder || t('Type your answer…', 'উত্তর লিখুন…', 'उत्तर लिखें…')
        }
        value={value}
        disabled={seconds >= 0 || busy}
        onChange={(e) => change(e.target.value)}
      />
      {health.live && (health.used < health.limit || seconds >= 0) ? (
        <div className="row">
          <button
            type="button"
            className={'btn small ' + (seconds >= 0 ? 'danger' : 'outline')}
            onClick={seconds >= 0 ? stop : start}
            disabled={busy}
          >
            {seconds >= 0 ? (
              <>
                <Square />
                {t('Recording', 'রেকর্ড হচ্ছে', 'रिकॉर्डिंग')} {seconds}s ·{' '}
                {t('Stop', 'থামান', 'रोकें')}
              </>
            ) : busy ? (
              t(
                'Processing voice…',
                'অডিও প্রক্রিয়া চলছে…',
                'ऑडियो संसाधित हो रहा है…',
              )
            ) : (
              <>
                <Mic />
                {t('Record answer', 'রেকর্ড করুন', 'रिकॉर्ड करें')}
              </>
            )}
          </button>
          {seconds >= 0 && (
            <button
              type="button"
              className="text"
              onClick={() => {
                const r = recorder.current
                if (r) {
                  r.onstop = null
                  stop()
                  r.stream.getTracks().forEach((track) => track.stop())
                }
              }}
            >
              Cancel recording
            </button>
          )}
          <small>Speak · {languageNames[langCode]}</small>
          {target !== 'en' && (
            <label>
              <input
                type="checkbox"
                disabled={busy || seconds >= 0}
                checked={fromEnglish}
                onChange={(e) => setFromEnglish(e.target.checked)}
              />
              Translate English speech → {languageNames[target]} (2 requests)
            </label>
          )}
          <label>
            <input
              type="checkbox"
              checked={dictate}
              disabled={busy || seconds >= 0}
              onChange={(e) => setDictate(e.target.checked)}
            />{' '}
            Dictate · clean up spoken text
          </label>
          <small>
            {t(
              'Up to 29s sent to Sarvam. Edit before submitting.',
              '২৯ সেকেন্ড পর্যন্ত Sarvam-এ যাবে। পাঠানোর আগে বদলান।',
              '29 सेकंड तक Sarvam को भेजे जाएँगे। भेजने से पहले सुधारें।',
            )}
          </small>
        </div>
      ) : health.live ? (
        <small>
          {t(
            'Voice limit reached until midnight IST. You can type instead.',
            'ভারতীয় সময় রাত ১২টা পর্যন্ত কণ্ঠের সীমা শেষ। টাইপ করতে পারেন।',
            'भारतीय समय रात 12 बजे तक आवाज़ की सीमा पूरी है। आप टाइप कर सकते हैं।',
          )}
        </small>
      ) : (
        <small>
          {t(
            'Text mode · Voice needs a live Sarvam connection.',
            'টেক্সট মোড · কণ্ঠের জন্য লাইভ Sarvam দরকার।',
            'टेक्स्ट मोड · आवाज़ के लिए लाइव Sarvam चाहिए।',
          )}
        </small>
      )}
    </div>
  )
}
