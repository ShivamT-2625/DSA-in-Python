import { Activity, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react'

const VARIANT_MAP = {
  ok: { className: 'badge--ok', Icon: CheckCircle2 },
  warn: { className: 'badge--warn', Icon: AlertTriangle },
  error: { className: 'badge--error', Icon: XCircle },
  neutral: { className: 'badge--neutral', Icon: Activity },
}

export function StatusBadge({ variant = 'neutral', label }) {
  const { className, Icon } = VARIANT_MAP[variant] || VARIANT_MAP.neutral
  return (
    <span className={`badge ${className}`}>
      <Icon size={13} aria-hidden="true" />
      <span>{label}</span>
    </span>
  )
}
