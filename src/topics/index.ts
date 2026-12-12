import { COUNTER_TOPIC } from './counter'
import { LBA_TOPIC } from './lba'
import { MULTIHEAD_TOPIC } from './multihead'
import { MULTITAPE_TOPIC } from './multitape'
import { MULTITRACK_TOPIC } from './multitrack'
import { NTM_TOPIC } from './ntm'
import { SEMI_TOPIC } from './semi'
import { STORAGE_TOPIC } from './storage'
import { SUBROUTINE_TOPIC } from './subroutines'
import { TM_TOPIC } from './tm'
import type { Topic } from './types'

export const TOPICS: Topic[] = [
  LBA_TOPIC,
  TM_TOPIC,
  STORAGE_TOPIC,
  MULTITRACK_TOPIC,
  SUBROUTINE_TOPIC,
  NTM_TOPIC,
  MULTITAPE_TOPIC,
  MULTIHEAD_TOPIC,
  SEMI_TOPIC,
  COUNTER_TOPIC,
]

export const topicById = (id: string | undefined) => TOPICS.find((t) => t.id === id)
