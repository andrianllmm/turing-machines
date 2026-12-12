import type { ComponentType } from 'react'
import type { Preset } from '@/machines/types'

export interface Topic {
  /** Route, e.g. "tm" for #/tm. */
  id: string
  /** Shown in the picker. */
  title: string
  /** One line for the overview. */
  summary: string
  presets: Preset[]
  /** Starting text for "New machine". */
  blank: string
  /** Explanation shown below the editor. */
  Explain: ComponentType
}
