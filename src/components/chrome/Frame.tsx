import type { ReactNode } from 'react'

/** 1px framed panel with corner ticks — the standard ORBITAL surface */
export function Frame({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`frame-panel ${className}`}>
      <span className="corner-tick tl" />
      <span className="corner-tick tr" />
      <span className="corner-tick bl" />
      <span className="corner-tick br" />
      {children}
    </div>
  )
}
