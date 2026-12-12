import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { HighlightStyle, StreamLanguage, syntaxHighlighting } from '@codemirror/language'
import { EditorState, StateEffect, StateField, type Extension } from '@codemirror/state'
import {
  Decoration,
  EditorView,
  drawSelection,
  highlightActiveLine,
  keymap,
  lineNumbers,
  type DecorationSet,
} from '@codemirror/view'
import { tags as t } from '@lezer/highlight'
import { useEffect, useRef } from 'react'
import type { ParseError } from '@/engine/types'

/** Highlighting for machine descriptions: headers, δ, states, moves, comments. */
const tmLanguage = StreamLanguage.define<{ lineStart: boolean }>({
  startState: () => ({ lineStart: true }),
  token(stream, state) {
    if (stream.sol()) state.lineStart = true
    if (stream.eatSpace()) return null
    if (stream.match('//')) {
      stream.skipToEnd()
      return 'comment'
    }
    if (state.lineStart && stream.match(/^[a-zA-Z]+(?=\s*:)/)) {
      state.lineStart = false
      return 'keyword'
    }
    state.lineStart = false
    if (stream.match(/^(δ|delta|d)(?=\s*\()/)) return 'operator'
    if (stream.match(/^q\w*/)) return 'variableName'
    if (stream.match(/^(SL|SR|L|R|S)(?=\s*[\])},])/)) return 'atom'
    if (stream.match(/^[()[\]{},=]/)) return 'punctuation'
    stream.next()
    return 'string'
  },
})

const highlight = HighlightStyle.define([
  { tag: t.comment, color: 'var(--cm-comment)', fontStyle: 'italic' },
  { tag: t.keyword, color: 'var(--cm-key)' },
  { tag: t.operator, color: 'var(--cm-delta)', fontWeight: '700' },
  { tag: t.variableName, color: 'var(--cm-state)' },
  { tag: t.atom, color: 'var(--cm-move)', fontWeight: '600' },
  { tag: t.string, color: 'var(--foreground)' },
  { tag: t.punctuation, color: 'var(--muted-foreground)' },
])

const theme = EditorView.theme({
  '&': { fontSize: '13.5px', maxHeight: '520px', backgroundColor: 'var(--card)' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.6' },
  '.cm-gutters': {
    backgroundColor: 'var(--muted)',
    color: 'var(--muted-foreground)',
    borderRight: '1px solid var(--border)',
  },
  '.cm-activeLine, .cm-activeLineGutter': {
    backgroundColor: 'color-mix(in oklch, var(--foreground) 4%, transparent)',
  },
  '.cm-rule-active': {
    backgroundColor: 'var(--written) !important',
    boxShadow: 'inset 3px 0 0 var(--head)',
  },
  '.cm-rule-error': {
    backgroundColor: 'color-mix(in oklch, var(--bad) 14%, transparent) !important',
    boxShadow: 'inset 3px 0 0 var(--bad)',
  },
  '.cm-cursor': { borderLeftColor: 'var(--foreground)' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': {
    backgroundColor: 'color-mix(in oklch, var(--step) 25%, transparent) !important',
  },
})

const setMarks = StateEffect.define<{ active: number | null; errors: number[] }>()
const activeLine = Decoration.line({ class: 'cm-rule-active' })
const errorLine = Decoration.line({ class: 'cm-rule-error' })

const marks = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    deco = deco.map(tr.changes)
    for (const e of tr.effects)
      if (e.is(setMarks)) {
        const doc = tr.state.doc
        const ranges = []
        const lines = new Set(e.value.errors)
        if (e.value.active) lines.add(-e.value.active)
        for (const n of [...lines].sort((a, b) => Math.abs(a) - Math.abs(b))) {
          const ln = Math.abs(n)
          if (ln < 1 || ln > doc.lines) continue
          ranges.push((n < 0 ? activeLine : errorLine).range(doc.line(ln).from))
        }
        deco = Decoration.set(ranges, true)
      }
    return deco
  },
  provide: (f) => EditorView.decorations.from(f),
})

interface Props {
  value: string
  onChange: (text: string) => void
  onLoad: () => void
  /** Source line of the rule that just fired. */
  activeLine?: number
  errors: ParseError[]
}

export function Editor({ value, onChange, onLoad, activeLine: active, errors }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const handlers = useRef({ onChange, onLoad })
  const initialValue = useRef(value)
  useEffect(() => {
    handlers.current = { onChange, onLoad }
  })

  useEffect(() => {
    const extensions: Extension[] = [
      lineNumbers(),
      history(),
      drawSelection(),
      highlightActiveLine(),
      tmLanguage,
      theme,
      syntaxHighlighting(highlight),
      marks,
      EditorView.lineWrapping,
      keymap.of([
        { key: 'Mod-s', preventDefault: true, run: () => (handlers.current.onLoad(), true) },
        { key: 'Mod-Enter', preventDefault: true, run: () => (handlers.current.onLoad(), true) },
        ...defaultKeymap,
        ...historyKeymap,
        indentWithTab,
      ]),
      EditorView.updateListener.of((u) => {
        if (u.docChanged) handlers.current.onChange(u.state.doc.toString())
      }),
      EditorView.contentAttributes.of({ 'aria-label': 'Machine description' }),
    ]
    view.current = new EditorView({
      parent: host.current!,
      state: EditorState.create({ doc: initialValue.current, extensions }),
    })
    return () => view.current?.destroy()
  }, [])

  useEffect(() => {
    const v = view.current
    if (v && v.state.doc.toString() !== value)
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } })
  }, [value])

  useEffect(() => {
    view.current?.dispatch({
      effects: setMarks.of({ active: active ?? null, errors: errors.map((e) => e.line) }),
    })
  }, [active, errors, value])

  return (
    <div>
      <div
        ref={host}
        className="overflow-hidden rounded-lg border border-input focus-within:ring-3 focus-within:ring-ring/50"
      />
      {errors.length > 0 && (
        <ul
          className="mt-2 list-disc rounded-lg border border-bad py-2 pr-3 pl-7 text-sm text-bad"
          role="alert"
        >
          {errors.map((e, i) => (
            <li key={i}>
              <b>Line {e.line}:</b> {e.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
