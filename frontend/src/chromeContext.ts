import { createContext, useContext } from 'react'
import type { LayoutProps } from '@aiui/sdk'

export type CodeChrome = LayoutProps['chrome']

export const CodeChromeContext = createContext<CodeChrome | null>(null)

export function useCodeChrome(): CodeChrome | null {
  return useContext(CodeChromeContext)
}
