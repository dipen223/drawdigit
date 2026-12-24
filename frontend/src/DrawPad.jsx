import { useEffect, useRef } from 'react'

const SIZE = 320
const BRUSH = 26 // thick, like the digits the model trained on

export default function DrawPad({ onChange }) {
  const canvasRef = useRef(null)
  const lastPoint = useRef(null) // null means the pen is up

  function fillBlack() {
    const ctx = canvasRef.current.getContext('2d')
    ctx.fillStyle = 'black'
    ctx.fillRect(0, 0, SIZE, SIZE)
  }

  useEffect(fillBlack, []) // once, when the page loads

  function getPoint(e) {
    const box = canvasRef.current.getBoundingClientRect()
    return { x: e.clientX - box.left, y: e.clientY - box.top }
  }

  function drawTo(point) {
    const ctx = canvasRef.current.getContext('2d')
    ctx.strokeStyle = 'white'
    ctx.lineWidth = BRUSH
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(lastPoint.current.x, lastPoint.current.y)
    ctx.lineTo(point.x, point.y)
    ctx.stroke()
    lastPoint.current = point
    onChange(canvasRef.current)
  }

  function penDown(e) {
    e.currentTarget.setPointerCapture(e.pointerId) // keep drawing if the pen slips outside
    lastPoint.current = getPoint(e)
    drawTo(lastPoint.current) // so a single tap leaves a dot
  }

  function penMove(e) {
    if (lastPoint.current) drawTo(getPoint(e))
  }

  function penUp() {
    lastPoint.current = null
  }

  function clear() {
    fillBlack()
    onChange(canvasRef.current)
  }

  return (
    <section>
      <h1>Draw a digit, 0 to 9</h1>
      <canvas
        ref={canvasRef}
        className="pad"
        width={SIZE}
        height={SIZE}
        aria-label="Drawing area"
        onPointerDown={penDown}
        onPointerMove={penMove}
        onPointerUp={penUp}
        onPointerCancel={penUp}
      />
      <button onClick={clear}>Clear</button>
    </section>
  )
}
