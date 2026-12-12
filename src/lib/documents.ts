import { useCallback, useSyncExternalStore } from 'react'
import type { Preset } from '../machines/types'

/** A machine the learner wrote or changed. Examples keep their original text for Revert. */
export interface Doc {
  id: string
  topic: string
  name: string
  text: string
  /** Set when this is an edited copy of an example. */
  presetId?: string
  updated: number
}

const KEY = 'turing-machines:docs:v1'
const listeners = new Set<() => void>()
let cache: Doc[] | null = null

function read(): Doc[] {
  if (cache) return cache
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? '[]') as Doc[]
  } catch {
    cache = []
  }
  return cache
}

function write(docs: Doc[]) {
  cache = docs
  try {
    localStorage.setItem(KEY, JSON.stringify(docs))
  } catch {
    // Storage full or blocked: keep working in memory.
  }
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null
      l()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(l)
    window.removeEventListener('storage', onStorage)
  }
}

const newId = () => 'doc-' + Math.random().toString(36).slice(2, 9)

export interface Entry {
  id: string
  name: string
  kind: 'example' | 'mine'
  text: string
  /** Original text of an example, for Revert. */
  original?: string
  edited: boolean
}

/** Examples (with any saved edits) followed by the learner's own machines, for one topic. */
export function useDocuments(topic: string, presets: Preset[]) {
  const docs = useSyncExternalStore(subscribe, read, read)

  const entries: Entry[] = [
    ...presets.map((p) => {
      const d = docs.find((x) => x.presetId === p.id)
      return {
        id: p.id,
        name: p.title,
        kind: 'example' as const,
        text: d?.text ?? p.text,
        original: p.text,
        edited: !!d && d.text !== p.text,
      }
    }),
    ...docs
      .filter((d) => d.topic === topic && !d.presetId)
      .map((d) => ({ id: d.id, name: d.name, kind: 'mine' as const, text: d.text, edited: false })),
  ]

  const save = useCallback(
    (id: string, text: string) => {
      const all = read()
      const preset = presets.find((p) => p.id === id)
      if (preset) {
        const rest = all.filter((d) => d.presetId !== id)
        if (text === preset.text) write(rest)
        else
          write([
            ...rest,
            { id: newId(), topic, name: preset.title, text, presetId: id, updated: Date.now() },
          ])
        return
      }
      write(all.map((d) => (d.id === id ? { ...d, text, updated: Date.now() } : d)))
    },
    [presets, topic],
  )

  const create = useCallback(
    (name: string, text: string) => {
      const id = newId()
      write([...read(), { id, topic, name, text, updated: Date.now() }])
      return id
    },
    [topic],
  )

  const rename = useCallback((id: string, name: string) => {
    write(read().map((d) => (d.id === id ? { ...d, name } : d)))
  }, [])

  const remove = useCallback((id: string) => {
    write(read().filter((d) => d.id !== id))
  }, [])

  return { entries, save, create, rename, remove }
}
