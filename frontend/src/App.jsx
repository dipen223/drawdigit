import { useRef, useState } from 'react'
import DrawPad from './DrawPad.jsx'
import Results from './Results.jsx'

const EMPTY = { probs: null, pixels: null }

export default function App() {
  const [result, setResult] = useState(EMPTY)
  const [error, setError] = useState('')
  const busy = useRef(false)
  const waiting = useRef(false)

  // Send the drawing to Python and store the guess.
  // Only one request runs at a time. If you keep drawing meanwhile,
  // we ask once more at the end with the newest drawing.
  async function predict(canvas) {
    if (busy.current) {
      waiting.current = true
      return
    }
    busy.current = true

    try {
      do {
        waiting.current = false
        const image = await new Promise((done) => canvas.toBlob(done, 'image/png'))
        const res = await fetch('/predict', { method: 'POST', body: image })
        if (!res.ok) throw new Error('Server error')
        setResult(await res.json())
        setError('')
      } while (waiting.current)
    } catch {
      setError("Can't get a guess. Is the Python server running?")
    }

    busy.current = false
  }

  return (
    <main>
      <DrawPad onChange={predict} />
      <Results {...result} error={error} />
    </main>
  )
}
