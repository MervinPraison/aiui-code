import { registerCommand, registerLayout, registerPage } from '@aiui/sdk'
import { CodeLayout } from './CodeLayout'
import { CodeWorkspacePage } from './CodeWorkspacePage'
import './styles.css'

const CSS_LINK_ID = 'aiui-code-plugin-styles'

function ensureStylesheet(): void {
  if (typeof document === 'undefined' || document.getElementById(CSS_LINK_ID)) return
  const href = import.meta.url.replace(/\.js(?:[?#].*)?$/, '.css')
  const existing = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).some(
    (el) => (el as HTMLLinkElement).href === href,
  )
  if (existing) return
  const link = document.createElement('link')
  link.id = CSS_LINK_ID
  link.rel = 'stylesheet'
  link.href = href
  document.head.appendChild(link)
}

ensureStylesheet()

registerLayout(
  'code',
  {
    title: 'PraisonAI Code',
    description: 'Full-bleed multi-agent coding workspace frame.',
  },
  CodeLayout,
)

registerPage('code', CodeWorkspacePage)

registerCommand({
  id: 'code.new-run',
  title: 'New coding task',
  group: 'PraisonAI Code',
  run: () => {
    window.dispatchEvent(new CustomEvent('aiui-code:new-run'))
  },
})

registerCommand({
  id: 'code.open-inbox',
  title: 'Open coding Agent Inbox',
  group: 'PraisonAI Code',
  run: () => {
    window.dispatchEvent(new CustomEvent('aiui-code:open-inbox'))
  },
})

export default CodeWorkspacePage
