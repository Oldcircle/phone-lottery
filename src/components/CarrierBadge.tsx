import { CARRIER_COLOR, CARRIER_LABEL } from '@/lib/phone'
import type { Carrier } from '@/lib/phone'
import clsx from 'clsx'

export function CarrierBadge({ carrier }: { carrier: string }) {
  const c = (carrier as Carrier) in CARRIER_LABEL ? (carrier as Carrier) : 'UNKNOWN'
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        CARRIER_COLOR[c],
      )}
    >
      {CARRIER_LABEL[c]}
    </span>
  )
}
