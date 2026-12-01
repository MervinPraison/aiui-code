import { useEffect, useState } from 'react'
import type { LayoutProps } from '@aiui/sdk'

function detectDarkMode(): boolean {
  if (typeof document === 'undefined') return true
  const root = document.documentElement
  if (root.classList.contains('dark')) return true
  if (root.classList.contains('light')) return false
  return root.dataset.theme !== 'light'
}

/**
 * Full-bleed PraisonAI Code layout frame (ADR 0003).
 * Eliminates the duplicate outer shell sidebar so the 3-column coding workspace
 * owns 100% of the viewport cleanly like Cursor Agents / Codex App.
 */
export function CodeLayout({ Outlet, chrome }: LayoutProps) {
  const [isDark, setIsDark] = useState<boolean>(detectDarkMode)

  useEffect(() => {
    setIsDark(detectDarkMode())
    const obs = new MutationObserver(() => setIsDark(detectDarkMode()))
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] })
    return () => obs.disconnect()
  }, [])

  return (
    <div className="ac-frame" data-testid="aiui-code-layout">
      <header className="ac-topbar">
        <div className="ac-topbar-left">
          <span className="ac-logo-mark" aria-hidden="true">P</span>
          <span className="ac-topbar-title">{chrome.siteTitle || 'PraisonAI Code'}</span>
          <span className="ac-topbar-pill">Local Workspace</span>
        </div>
        <div className="ac-topbar-right">
          <button
            type="button"
            className="ac-topbar-search"
            onClick={() => chrome.openPalette()}
            aria-label="Search or run a command"
          >
            <span>Search or run a command…</span>
            <kbd className="ac-kbd">⌘K</kbd>
          </button>
          <button
            type="button"
            className="ac-btn ac-btn-ghost ac-btn-xs"
            onClick={() => {
              chrome.toggleColorMode()
              setIsDark(detectDarkMode())
            }}
            aria-pressed={isDark}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Current theme: Dark — click to switch to Light' : 'Current theme: Light — click to switch to Dark'}
          >
            {isDark ? 'Dark' : 'Light'}
          </button>
          <chrome.Slot name="header:right" className="ac-topbar-slot" />
        </div>
      </header>
      <main id={chrome.mainId} className="ac-frame-body">
        <Outlet className="ac-frame-outlet" />
      </main>
    </div>
  )
}
