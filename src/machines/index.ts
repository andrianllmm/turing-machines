import { LBA_PRESETS } from './lba'
import { TM_PRESETS } from './tm'
import type { Preset } from './types'

export const ALL_PRESETS: Preset[] = [...TM_PRESETS, ...LBA_PRESETS]
