import type { DataProvider } from './provider'
import { LocalStorageProvider } from './local-provider'

let provider: DataProvider | null = null
let SupabaseProviderClass: new () => DataProvider | null = null as unknown as new () => DataProvider

export function getDataProvider(): DataProvider {
  if (!provider) {
    const source = process.env.NEXT_PUBLIC_DATA_SOURCE || 'local'
    if (source === 'supabase') {
      if (!SupabaseProviderClass) {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const mod = require('./supabase-provider') as { SupabaseProvider: new () => DataProvider }
        SupabaseProviderClass = mod.SupabaseProvider
      }
      provider = new SupabaseProviderClass()
    } else {
      provider = new LocalStorageProvider()
    }
  }
  return provider!
}

export type { DataProvider } from './provider'
export * from './types'
