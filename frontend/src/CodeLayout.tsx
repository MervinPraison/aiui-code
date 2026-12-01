import type { LayoutProps } from '@aiui/sdk'
import { CodeChromeContext } from './chromeContext'

/**
 * Full-bleed PraisonAI Code layout frame (ADR 0003).
 * Gives the workspace 100% of the viewport with no heavy outer top bar —
 * brand, search, and theme controls integrate cleanly into the sidebar and slim view header.
 */
export function CodeLayout({ Outlet, chrome }: LayoutProps) {
  return (
    <CodeChromeContext.Provider value={chrome}>
      <div className="ac-frame" data-testid="aiui-code-layout">
        <main id={chrome.mainId} className="ac-frame-body">
          <Outlet className="ac-frame-outlet" />
        </main>
      </div>
    </CodeChromeContext.Provider>
  )
}
