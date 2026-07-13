import { useRef, useState } from 'react'
import { PERSONAS } from '../data/personas'
import { drawPoster } from '../domain/poster'
import type { QuizResult } from '../domain/types'

export function ShareActions({ result }: { result: QuizResult }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const clipboard = useRef(typeof navigator !== 'undefined' ? navigator.clipboard : undefined)
  const [message, setMessage] = useState('')
  const [showFallback, setShowFallback] = useState(false)
  const persona = PERSONAS.find((item) => item.id === result.personaId)
  const shareText = persona?.shareText ?? '我的心动人格结果已生成。'

  async function downloadPoster() {
    try {
      const canvas = canvasRef.current
      if (!canvas) throw new Error('canvas-unavailable')
      await drawPoster(canvas, result)
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
      if (!blob) throw new Error('canvas-unavailable')

      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = '心动人格研究所-结果.png'
      document.body.append(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 0)
    } catch {
      setMessage('海报生成失败，你仍可以复制分享文案')
    }
  }

  async function copyShareText() {
    if (!clipboard.current?.writeText) {
      setShowFallback(true)
      return
    }
    try {
      await clipboard.current.writeText(shareText)
      setMessage('分享文案已复制')
    } catch {
      setShowFallback(true)
    }
  }

  return (
    <div className="share-actions">
      <canvas ref={canvasRef} hidden />
      <button className="primary-button" onClick={downloadPoster}>生成结果海报</button>
      <button className="back-button" onClick={copyShareText}>复制分享文案</button>
      {message && <p role="status">{message}</p>}
      {showFallback && (
        <div className="copy-fallback">
          <textarea aria-label="分享文案" readOnly value={shareText} onFocus={(event) => event.currentTarget.select()} />
          <p>长按或按 Ctrl+C 复制</p>
        </div>
      )}
    </div>
  )
}
