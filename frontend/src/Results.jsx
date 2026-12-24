import { useEffect, useRef } from 'react'

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

export default function Results({ probs, pixels, error }) {
  const best = probs ? probs.indexOf(Math.max(...probs)) : null

  return (
    <section className="results">
      <div className="top">
        <div className="guess" aria-live="polite">{best ?? '?'}</div>
        <ModelView pixels={pixels} />
      </div>

      {DIGITS.map((digit) => (
        <Bar key={digit} digit={digit} value={probs ? probs[digit] : 0} isBest={digit === best} />
      ))}

      <p className="error" role="status">{error}</p>
    </section>
  )
}

function Bar({ digit, value, isBest }) {
  return (
    <div className={isBest ? 'row best' : 'row'}>
      <span>{digit}</span>
      <div className="track">
        <div className="bar" style={{ transform: `scaleX(${value})` }} />
      </div>
      <span className="percent">{(value * 100).toFixed(1)}%</span>
    </div>
  )
}

// The 28x28 picture the model actually gets
function ModelView({ pixels }) {
  const ref = useRef(null)

  useEffect(() => {
    const ctx = ref.current.getContext('2d')
    const image = ctx.createImageData(28, 28)
    for (let i = 0; i < 28 * 28; i++) {
      const gray = pixels ? pixels[i] : 0
      image.data.set([gray, gray, gray, 255], i * 4) // red, green, blue, opacity
    }
    ctx.putImageData(image, 0, 0)
  }, [pixels])

  return (
    <figure>
      <canvas ref={ref} className="seen" width={28} height={28} />
      <figcaption>What the model sees</figcaption>
    </figure>
  )
}
