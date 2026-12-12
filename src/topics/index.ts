import { LBA_TOPIC } from './lba'
import { SEMI_TOPIC } from './semi'
import { STORAGE_TOPIC } from './storage'
import { TM_TOPIC } from './tm'
import type { Topic } from './types'

export const TOPICS: Topic[] = [LBA_TOPIC, TM_TOPIC, SEMI_TOPIC, STORAGE_TOPIC]

export const topicById = (id: string | undefined) => TOPICS.find((t) => t.id === id)
