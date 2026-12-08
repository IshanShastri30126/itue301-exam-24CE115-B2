import { useEffect, useState } from 'react';

/**
 * Smooth typewriter text animation with blinking cursor.
 * Supports cycling through phrases or typing a single phrase cleanly.
 */
export default function TypingText({
  text = 'SwiftParcel',
  texts,
  typingSpeed = 85,
  deletingSpeed = 45,
  pauseMs = 2000,
  loop = false,
  className = '',
  style = {},
  showCursor = true,
}) {
  const phrases = Array.isArray(texts) && texts.length > 0 ? texts : [text];
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayed, setDisplayed] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = phrases[phraseIndex] || '';

    if (!loop && phrases.length === 1 && displayed === current) {
      return undefined;
    }

    let timeout;
    if (!isDeleting && displayed.length < current.length) {
      timeout = setTimeout(() => {
        setDisplayed(current.slice(0, displayed.length + 1));
      }, typingSpeed);
    } else if (!isDeleting && displayed.length === current.length) {
      if (loop || phrases.length > 1) {
        timeout = setTimeout(() => setIsDeleting(true), pauseMs);
      }
    } else if (isDeleting && displayed.length > 0) {
      timeout = setTimeout(() => {
        setDisplayed(current.slice(0, displayed.length - 1));
      }, deletingSpeed);
    } else if (isDeleting && displayed.length === 0) {
      setIsDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % phrases.length);
    }

    return () => clearTimeout(timeout);
  }, [displayed, isDeleting, phraseIndex, phrases, typingSpeed, deletingSpeed, pauseMs, loop]);

  return (
    <span className={`typing-text ${className}`.trim()} style={style}>
      <span>{displayed}</span>
      {showCursor && <span className="typing-cursor" aria-hidden="true">|</span>}
    </span>
  );
}
