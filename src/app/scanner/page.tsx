import { ScannerClient } from './scanner-client'
import { signalEngine } from '@/lib/signals/engine'

export default async function ScannerPage() {
  const signals = await signalEngine.calculateSignals()

  return <ScannerClient initialSignals={signals} />
}
