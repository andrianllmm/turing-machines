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

export interface TopicGroup {
  /** Part heading, e.g. "Variants". */
  part: string
  /** Sub-heading within the part, if any. */
  label?: string
  topics: Topic[]
}

/** The pages in the notes' order: the TM, its variants by what they change, counter machines. */
export const TOPIC_GROUPS: TopicGroup[] = [
  { part: 'The Turing machine', topics: [TM_TOPIC] },
  { part: 'Variants', label: "The tape's bounds", topics: [LBA_TOPIC, SEMI_TOPIC] },
  { part: 'Variants', label: 'The control', topics: [STORAGE_TOPIC, SUBROUTINE_TOPIC] },
  {
    part: 'Variants',
    label: 'More storage',
    topics: [MULTITRACK_TOPIC, MULTITAPE_TOPIC, MULTIHEAD_TOPIC],
  },
  { part: 'Variants', label: 'Nondeterminism', topics: [NTM_TOPIC] },
  { part: 'Counter machines', topics: [COUNTER_TOPIC] },
]

export const TOPICS: Topic[] = TOPIC_GROUPS.flatMap((g) => g.topics)

export const topicById = (id: string | undefined) => TOPICS.find((t) => t.id === id)
