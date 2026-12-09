import { useEffect, useState } from 'react'
import './SplitFlapText.css'

export default function SplitFlapText({
  words = [],
  flipDuration = 0.12,
  stagger = 0.06,
  cycleDelay = 2400,
  textColor = '#f8fafc',
  tileColor = '#111827',
  tileRadius = 8,
  gap = 6,
  fontSize = 52,
  loop = true,
  padTo = 0,
  delay = 0,
}) {
  const [wordIndex, setWordIndex] = useState(0)
  const activeIndex = Math.min(
    wordIndex,
    Math.max(words.length - 1, 0)
  )
  const currentWord = words[activeIndex] || ''
  const paddedWord = currentWord.padEnd(padTo, ' ')

  useEffect(() => {
    if (!loop || words.length < 2) return undefined

    const timer = window.setInterval(() => {
      setWordIndex((current) => (current + 1) % words.length)
    }, cycleDelay)

    return () => window.clearInterval(timer)
  }, [cycleDelay, loop, words.length])

  return (
    <span
      className="split-flap-text"
      aria-live="polite"
      style={{
        '--flip-duration': `${flipDuration}s`,
        '--stagger': `${stagger}s`,
        '--tile-color': tileColor,
        '--text-color': textColor,
        '--tile-radius': `${tileRadius}px`,
        '--tile-gap': `${gap}px`,
        '--font-size': `${fontSize}px`,
        '--line-delay': `${delay}s`,
      }}
    >
      {paddedWord.split('').map((character, index) => (
        <span
          className="split-flap-tile"
          key={`${wordIndex}-${index}`}
          style={{
            '--tile-index': index,
            '--tile-delay': `calc(var(--line-delay) + ${index} * var(--stagger))`,
          }}
        >
          {character === ' ' ? '\u00a0' : character}
        </span>
      ))}
    </span>
  )
}
