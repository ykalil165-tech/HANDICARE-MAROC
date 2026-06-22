import React, { useEffect, useRef, useState, useCallback } from 'react';

/**
 * HoverSpeak – built-in text-to-speech widget.
 * Mimics the HoverSpeak Chrome extension using the Web Speech API.
 * Features: hover-to-highlight, Alt+Z to read, auto language detection,
 * adjustable speed, follow-the-mouse highlight.
 */

const LANG_VOICES = {
  fr: 'fr-FR',
  en: 'en-US',
  ar: 'ar-SA',
};

// Simple heuristic to detect Arabic text
function detectLang(text, pageLang) {
  if (!text) return pageLang || 'fr';
  const arabicRe = /[\u0600-\u06FF]/;
  const latinRe = /[a-zA-ZÀ-ÿ]/;
  if (arabicRe.test(text)) return 'ar';
  if (latinRe.test(text)) {
    // Distinguish French vs English by common French words
    const frWords = /\b(le|la|les|un|une|des|de|du|et|est|en|pour|avec|sur|dans|qui|que|ce|cette|pas|sont|aux)\b/i;
    if (frWords.test(text)) return 'fr';
    return pageLang || 'en';
  }
  return pageLang || 'fr';
}

function getTextUnderElement(el) {
  if (!el) return '';
  // Skip inputs, scripts, styles
  const tag = el.tagName?.toLowerCase();
  if (['script', 'style', 'input', 'textarea', 'select', 'svg', 'img'].includes(tag)) return '';
  // Get direct text content
  const text = el.innerText || el.textContent || el.getAttribute('aria-label') || el.title || '';
  return text.trim();
}

export default function HoverSpeak({ language }) {
  const [enabled, setEnabled] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [speed, setSpeed] = useState(() => {
    const saved = localStorage.getItem('hoverspeak_speed');
    return saved ? parseFloat(saved) : 1.0;
  });
  const [showPanel, setShowPanel] = useState(false);
  const highlightRef = useRef(null);
  const hoveredElRef = useRef(null);
  const enabledRef = useRef(enabled);

  useEffect(() => { enabledRef.current = enabled; }, [enabled]);

  // Save speed preference
  useEffect(() => {
    localStorage.setItem('hoverspeak_speed', speed.toString());
  }, [speed]);

  // Create highlight overlay element
  useEffect(() => {
    if (!highlightRef.current) {
      const div = document.createElement('div');
      div.id = 'hoverspeak-highlight';
      div.style.cssText = `
        position: fixed;
        pointer-events: none;
        border: 2px solid #e11d48;
        border-radius: 4px;
        background: rgba(225, 29, 72, 0.06);
        transition: all 0.15s ease;
        z-index: 99998;
        display: none;
      `;
      document.body.appendChild(div);
      highlightRef.current = div;
    }
    return () => {
      if (highlightRef.current) {
        highlightRef.current.remove();
        highlightRef.current = null;
      }
    };
  }, []);

  // Follow mouse — highlight the element under cursor
  const handleMouseMove = useCallback((e) => {
    if (!enabledRef.current || !highlightRef.current) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el || el.id === 'hoverspeak-highlight' || el.closest('#hoverspeak-widget')) {
      highlightRef.current.style.display = 'none';
      hoveredElRef.current = null;
      return;
    }

    // Find the closest readable element
    const target = el.closest('p, h1, h2, h3, h4, h5, h6, li, td, th, span, a, button, label, dd, dt, blockquote, figcaption') || el;
    const text = getTextUnderElement(target);
    if (!text) {
      highlightRef.current.style.display = 'none';
      hoveredElRef.current = null;
      return;
    }

    hoveredElRef.current = target;
    const rect = target.getBoundingClientRect();
    highlightRef.current.style.display = 'block';
    highlightRef.current.style.top = `${rect.top - 2}px`;
    highlightRef.current.style.left = `${rect.left - 2}px`;
    highlightRef.current.style.width = `${rect.width + 4}px`;
    highlightRef.current.style.height = `${rect.height + 4}px`;
  }, []);

  // Keyboard shortcut: Alt+Z to speak, Alt+X to stop
  const handleKeyDown = useCallback((e) => {
    if (!enabledRef.current) return;

    if (e.altKey && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      const el = hoveredElRef.current;
      const text = getTextUnderElement(el);
      if (!text) return;

      speechSynthesis.cancel();
      const detectedLang = detectLang(text, language);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = LANG_VOICES[detectedLang] || LANG_VOICES[language] || 'fr-FR';
      utterance.rate = parseFloat(localStorage.getItem('hoverspeak_speed')) || 1.0;
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      speechSynthesis.speak(utterance);
      setSpeaking(true);
    }

    if (e.altKey && e.key.toLowerCase() === 'x') {
      e.preventDefault();
      speechSynthesis.cancel();
      setSpeaking(false);
    }
  }, [language]);

  // Attach/detach listeners when enabled changes
  useEffect(() => {
    if (enabled) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('keydown', handleKeyDown);
    } else {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('keydown', handleKeyDown);
      if (highlightRef.current) highlightRef.current.style.display = 'none';
      speechSynthesis.cancel();
      setSpeaking(false);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled, handleMouseMove, handleKeyDown]);

  // Cleanup on unmount
  useEffect(() => {
    return () => { speechSynthesis.cancel(); };
  }, []);

  const toggle = () => setEnabled(prev => !prev);

  return (
    <div id="hoverspeak-widget" className="hoverspeak-widget">
      {/* Floating toggle button */}
      <button
        className={`hoverspeak-fab ${enabled ? 'hoverspeak-fab--active' : ''}`}
        onClick={() => setShowPanel(p => !p)}
        aria-label="HoverSpeak text-to-speech"
        title="HoverSpeak – Text to Speech"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          {enabled && <>
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </>}
          {!enabled && <line x1="23" y1="9" x2="17" y2="15" />}
        </svg>
      </button>

      {/* Settings panel */}
      {showPanel && (
        <div className="hoverspeak-panel">
          <div className="hoverspeak-panel-header">
            <strong>HoverSpeak</strong>
            <button className="hoverspeak-close" onClick={() => setShowPanel(false)}>×</button>
          </div>

          <div className="hoverspeak-panel-body">
            {/* Enable/Disable */}
            <label className="hoverspeak-toggle-row">
              <span>{enabled ? '✓ Active' : 'Off'}</span>
              <button
                className={`hoverspeak-toggle ${enabled ? 'hoverspeak-toggle--on' : ''}`}
                onClick={toggle}
                aria-pressed={enabled}
              >
                <span className="hoverspeak-toggle-knob" />
              </button>
            </label>

            {enabled && (
              <>
                <p className="hoverspeak-hint">
                  Hover over text, press <kbd>Alt + Z</kbd> to read.<br />
                  Press <kbd>Alt + X</kbd> to stop.
                </p>

                {/* Speed control */}
                <label className="hoverspeak-speed-label">
                  Speed: {speed.toFixed(1)}x
                  <input
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.1"
                    value={speed}
                    onChange={(e) => setSpeed(parseFloat(e.target.value))}
                    className="hoverspeak-speed-slider"
                  />
                </label>

                {speaking && (
                  <div className="hoverspeak-status">
                    <span className="hoverspeak-pulse" /> Speaking...
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
