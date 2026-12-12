import { TM_TOPIC } from './tm'
import type { Topic } from './types'

export const TOPICS: Topic[] = [TM_TOPIC]

export const topicById = (id: string | undefined) => TOPICS.find((t) => t.id === id)
