import type { DataProvider } from './provider'
import { LocalStorageProvider } from './local-provider'

let provider: DataProvider | null = null

export function getDataProvider(): DataProvider {
  if (!provider) {
    const source = process.env.NEXT_PUBLIC_DATA_SOURCE || 'local'
    if (source === 'supabase') {
      throw new Error('Supabase provider not yet implemented. Set NEXT_PUBLIC_DATA_SOURCE=local')
    }
    provider = new LocalStorageProvider()
  }
  return provider
}

export type { DataProvider } from './provider'
export * from './types'
