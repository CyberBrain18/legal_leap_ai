import { useState, useEffect } from 'react'

const THINKING_PHRASES = [
  'Thinking',
  'Analyzing your query',
  'Searching legal provisions',
  'Generating response',
]

interface ThinkingIndicatorProps {
  /** Optional label override */
  label?: string
}

export default function ThinkingIndicator({ label }: ThinkingIndicatorProps) {
  const [phraseIdx, setPhraseIdx] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIdx((i) => (i + 1) % THINKING_PHRASES.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  const text = label || THINKING_PHRASES[phraseIdx]

  return (
    <div className="thinking-indicator">
      <div className="thinking-dots">
        <span className="thinking-dot" style={{ animationDelay: '0ms' }} />
        <span className="thinking-dot" style={{ animationDelay: '160ms' }} />
        <span className="thinking-dot" style={{ animationDelay: '320ms' }} />
      </div>
      <span className="thinking-text">{text}…</span>
    </div>
  )
}
