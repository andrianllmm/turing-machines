import { COUNTER_PRESETS } from './counter'
import { LBA_PRESETS } from './lba'
import { MULTIHEAD_PRESETS } from './multihead'
import { MULTITAPE_PRESETS } from './multitape'
import { MULTITRACK_PRESETS } from './multitrack'
import { NTM_PRESETS } from './ntm'
import { SEMI_PRESETS } from './semi'
import { STORAGE_PRESETS } from './storage'
import { SUBROUTINE_PRESETS } from './subroutines'
import { TM_PRESETS } from './tm'
import type { Preset } from './types'

export const ALL_PRESETS: Preset[] = [
  ...TM_PRESETS,
  ...LBA_PRESETS,
  ...SEMI_PRESETS,
  ...STORAGE_PRESETS,
  ...SUBROUTINE_PRESETS,
  ...MULTITRACK_PRESETS,
  ...MULTITAPE_PRESETS,
  ...MULTIHEAD_PRESETS,
  ...NTM_PRESETS,
  ...COUNTER_PRESETS,
]
