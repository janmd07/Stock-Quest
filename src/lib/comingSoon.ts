import { toast } from 'sonner'

/** Phase 1 has no app pages yet; primary actions explain that instead of failing silently. */
export function comingSoon(feature = 'This') {
  toast(`${feature} is coming in a later phase.`, {
    description: 'StockQuest is in early development. The landing page is Phase 1.',
  })
}
