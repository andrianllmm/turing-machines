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
  /** One heading for all examples in the picker, instead of one per kind of problem. */
  exampleGroup?: string
  /** Starting text for "New machine". */
  blank: string
  /** Shown above the simulator; can open a machine in it. */
  Panel?: ComponentType<{ onOpenMachine: (name: string, text: string) => void }>
  /** Explanation shown below the editor. */
  Explain: ComponentType
}
