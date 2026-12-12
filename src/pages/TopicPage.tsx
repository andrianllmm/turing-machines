import { useEffect, useMemo, useState } from 'react'
import { PanelRightClose, PanelRightOpen } from 'lucide-react'
import { useDefaultLayout, usePanelRef } from 'react-resizable-panels'
import { useSearchParams } from 'react-router'
import { CompTree } from '@/components/CompTree'
import { Controls } from '@/components/Controls'
import { Editor } from '@/components/Editor'
import { nameColors } from '@/lib/stateColors'
import { SameProblem } from '@/components/SameProblem'
import { Prose } from '@/components/Prose'
import { Button } from '@/components/ui/button'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { StateDiagram } from '@/components/StateDiagram'
import { Status } from '@/components/Status'
import { Tapes, TrackView } from '@/components/Tapes'
import { TopBar } from '@/components/TopBar'
import { parse } from '@/engine/parse'
import { explore, pathTo } from '@/engine/run'
import { tapeString } from '@/engine/step'
import type { ParseError } from '@/engine/types'
import { useDocuments } from '@/lib/documents'
import { decodeText, download, shareUrl } from '@/lib/share'
import type { Theme } from '@/lib/theme'
import { useMediaQuery } from '@/lib/useMediaQuery'
import { cn } from '@/lib/utils'
import { badSymbols, joinInput, splitInput } from '@/machines/input'
import { useSimulator } from '@/sim/useSimulator'
import { TOPICS } from '@/topics'
import type { Topic } from '@/topics/types'

interface Props {
  topic: Topic
  theme: Theme
  onToggleTheme: () => void
}

export function TopicPage({ topic, theme, onToggleTheme }: Props) {
  const [params, setParams] = useSearchParams()
  const docs = useDocuments(topic.id, topic.presets)

  // A shared link carries the machine text: save it as one of "Mine" and open it.
  const sharedText = params.get('m')
  const { create } = docs
  useEffect(() => {
    if (!sharedText) return
    const text = decodeText(sharedText)
    const name = (text && /^name:\s*(.+)$/m.exec(text)?.[1]) || 'Shared machine'
    const id = text ? create(name, text) : null
    setParams(id ? { doc: id } : {}, { replace: true })
  }, [sharedText, create, setParams])

  const entry = docs.entries.find((e) => e.id === params.get('doc')) ?? docs.entries[0]
  const select = (id: string) => setParams({ doc: id })
  const loaded = useMemo(() => parse(entry.text), [entry.text])
  const machine = loaded.machine
  const preset = topic.presets.find((p) => p.id === entry.id)
  const colors = useMemo(() => (machine ? nameColors(machine) : undefined), [machine])

  // Editor draft; starts over whenever another machine is opened or loaded.
  const [draft, setDraft] = useState({ key: '', text: '', errors: [] as ParseError[] })
  const draftKey = entry.id + '\u0000' + entry.text
  if (draft.key !== draftKey) setDraft({ key: draftKey, text: entry.text, errors: loaded.errors })

  const defaultInput = machine ? joinInput(machine.input) : ''
  const [input, setInput] = useState({ key: '', value: '' })
  if (input.key !== draftKey) setInput({ key: draftKey, value: defaultInput })
  const inputArr = useMemo(
    () => (machine ? splitInput(machine, input.value) : ['']),
    [machine, input.value],
  )
  const [maxSteps, setMaxSteps] = useState(10_000)
  const [asTracks, setAsTracks] = useState(false)
  const runKey = draftKey + '\u0000' + input.value

  // Nondeterministic machines: the computation tree, and the branch the simulator follows
  // (the first accepting one unless the learner picks another).
  const tree = useMemo(
    () => (machine?.nondeterministic ? explore(machine, inputArr, 1500, true) : null),
    [machine, inputArr],
  )
  const [pick, setPick] = useState<{ key: string; id: number } | null>(null)
  const target = pick?.key === runKey ? pick.id : (tree?.accepted ?? null)
  const plan = useMemo(
    () =>
      tree && target !== null
        ? pathTo(tree, target)
            .slice(1)
            .map((n) => n.via!.choice)
        : [],
    [tree, target],
  )
  const sim = useSimulator(machine, inputArr, runKey, maxSteps, plan)
  const treePath = useMemo(() => {
    if (!tree) return []
    const ids = [0]
    for (const f of sim.frames.slice(1)) {
      const n = tree.nodes[ids.at(-1)!]
      const c = n.children.find((id) => tree.nodes[id].via!.choice === f.via?.choice)
      if (c === undefined) break
      ids.push(c)
    }
    // A move that cannot be made shows as its own dot, after the last frame.
    const last = tree.nodes[ids.at(-1)!]
    const stuck = last.children.find(
      (id) =>
        tree.nodes[id].config === last.config && tree.nodes[id].via!.choice === plan[last.depth],
    )
    if (stuck !== undefined) ids.push(stuck)
    return ids
  }, [tree, sim.frames, plan])
  const pickBranch = (id: number) => {
    if (!tree) return
    setPick({ key: runKey, id })
    let nodes = pathTo(tree, id)
    // An illegal move has no new configuration: show the one before it.
    if (nodes.length > 1 && nodes.at(-1)!.config === nodes.at(-2)!.config)
      nodes = nodes.slice(0, -1)
    sim.jump(nodes.map((n) => ({ config: n.config, via: n.via })))
  }

  const loadDraft = () => {
    const r = parse(draft.text)
    if (!r.machine) {
      setDraft((d) => ({ ...d, errors: r.errors }))
      return
    }
    docs.save(entry.id, draft.text)
    setDraft((d) => ({ ...d, errors: [] }))
  }

  // Moves animate within the time between steps when playing, so fast runs simply jump.
  const motionMs = Math.min(260, 600 / sim.speed)
  const bad = machine ? badSymbols(machine, inputArr) : []
  const frame = sim.cur
  const prev = sim.frames.length > 1 ? sim.frames.at(-2)!.config.pos : undefined
  const output =
    machine && frame && preset?.test.output && sim.status.halt === 'accept'
      ? `Output: ${tapeString(machine, frame.config, preset.test.tape, preset.test.track) || 'ε'}`
      : undefined
  const dirty = draft.text !== entry.text

  const wide = useMediaQuery('(min-width: 1024px)')
  const layout = useDefaultLayout({ id: 'topic-layout', storage: localStorage })
  const editorPanel = usePanelRef()
  const [editorCollapsed, setEditorCollapsed] = useState(false)

  // A topic's own tool (the counter program). It is not part of the machine view: on wide screens
  // it sits below it. Opening a machine from it shows that machine above.
  const openMachine = (name: string, text: string) => {
    select(docs.create(name, text))
    if (wide) window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const topicPanel = topic.Panel && <topic.Panel onOpenMachine={openMachine} />
  const simulator = (
    <>
      <h1 className="sr-only">
        {topic.title}: {entry.name}
      </h1>
      {!wide && topicPanel}
      {machine && frame ? (
        <>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            {preset ? preset.summary : machine.name}
          </p>
          <div className={cn(wide && 'flex min-h-0 flex-1 gap-3')}>
            <StateDiagram
              machine={machine}
              current={frame.config.state}
              last={frame.via}
              step={frame.config.step}
              pulseMs={motionMs * 2}
              fill={wide}
            />
            {tree && (
              <CompTree
                tree={tree}
                path={treePath}
                onPick={pickBranch}
                fill={wide}
                className={cn(wide && 'w-2/5 flex-none')}
              />
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2">
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Input</span>
              <Input
                value={input.value}
                onChange={(e) => setInput({ key: draftKey, value: e.target.value })}
                spellCheck={false}
                autoComplete="off"
                aria-describedby="input-hint"
                className="h-9 w-64 max-w-[60vw] font-mono text-base"
              />
            </label>
            {preset && (
              <div className="flex flex-wrap gap-1.5" aria-label="Sample inputs">
                {preset.samples.map((x) => (
                  <Button
                    key={x.input}
                    variant="outline"
                    size="xs"
                    className={cn(
                      'rounded-full font-mono',
                      x.expect === 'accept' && 'border-ok text-ok',
                      x.expect === 'reject' && 'border-bad text-bad',
                    )}
                    onClick={() => setInput({ key: draftKey, value: x.input })}
                    title={x.expect ? `should ${x.expect}` : undefined}
                  >
                    {x.input || 'ε'}
                  </Button>
                ))}
              </div>
            )}
          </div>
          <p id="input-hint" className="mt-1.5 mb-2.5 text-center text-sm text-muted-foreground">
            {[
              machine.tapes[0].tracks > 1 && 'Separate tracks with |',
              machine.tapes.length > 1 && 'Separate tapes with |',
            ]
              .filter(Boolean)
              .join(' · ')}
            {bad.length > 0 && <span className="text-bad"> Not in Σ: {bad.join(' ')}</span>}
          </p>
          {asTracks && machine.tapes.length > 1 ? (
            <TrackView machine={machine} config={frame.config} prev={prev} slideMs={motionMs} />
          ) : (
            <Tapes machine={machine} config={frame.config} prev={prev} slideMs={motionMs} />
          )}
          <Status machine={machine} frame={frame} status={sim.status} detail={output} />
          <Controls sim={sim} maxSteps={maxSteps} setMaxSteps={setMaxSteps}>
            {machine.model === 'multitape' && (
              <label className="flex items-center gap-2">
                <Switch checked={asTracks} onCheckedChange={setAsTracks} />
                As one tape with {2 * machine.tapes.length} tracks
              </label>
            )}
          </Controls>
        </>
      ) : (
        <p className="py-10 text-center text-bad">
          This machine has errors. Fix them below and press Load machine.
        </p>
      )}
    </>
  )
  const editor = (
    <>
      <div
        className={cn(
          'flex flex-wrap items-center gap-2.5',
          wide ? 'mb-2' : 'mb-2.5 justify-center',
        )}
      >
        <Button className="bg-load text-white hover:bg-load/85" onClick={loadDraft} title="Ctrl+S">
          Load machine
        </Button>
        <Button
          variant="outline"
          onClick={() => setDraft({ key: draftKey, text: entry.text, errors: [] })}
          disabled={!dirty}
        >
          Revert
        </Button>
        {dirty && (
          <span className="text-sm text-head-ink">Edited: press Load machine to apply</span>
        )}
      </div>
      <Editor
        value={draft.text}
        onChange={(text) => setDraft((d) => ({ ...d, text }))}
        onLoad={loadDraft}
        activeLine={!dirty ? frame?.via?.rule.line : undefined}
        errors={draft.errors}
        fill={wide}
        colors={colors}
      />
    </>
  )
  const explanation = (
    <>
      {preset && <SameProblem topics={TOPICS} topic={topic} preset={preset} />}
      <Prose>
        <topic.Explain />
      </Prose>
    </>
  )

  const topBar = (
    <TopBar
      topics={TOPICS}
      topic={topic}
      theme={theme}
      onToggleTheme={onToggleTheme}
      docs={{
        entries: docs.entries,
        selected: entry,
        onSelect: select,
        onNew: () => select(docs.create('New machine', topic.blank)),
        onDuplicate: () => select(docs.create(entry.name + ' (copy)', draft.text)),
        onRename: (name) => docs.rename(entry.id, name),
        onDelete: () => {
          docs.remove(entry.id)
          select(topic.presets[0].id)
        },
        onResetExample: () => preset && docs.save(entry.id, preset.text),
        onImport: (name, text) => select(docs.create(name, text)),
        onExport: () => download(entry.name, draft.text),
        shareLink: () => shareUrl(topic.id, draft.text),
      }}
    />
  )

  if (!wide)
    return (
      <>
        {topBar}
        <main className="mx-auto max-w-6xl px-3 pb-16 sm:px-5">
          {simulator}
          {editor}
          {explanation}
        </main>
      </>
    )

  // Wide screens: the machine fills the window, simulator on the left and the editor in a
  // resizable, collapsible panel on the right; the docs follow below, full width.
  return (
    <>
      {topBar}
      <main>
        {/* The group sets its own height to 100%, so this box sizes it: the window below the top bar. */}
        <div className="h-[calc(100dvh-53px)] min-h-[560px] border-b">
          <ResizablePanelGroup
            orientation="horizontal"
            defaultLayout={layout.defaultLayout}
            onLayoutChanged={layout.onLayoutChanged}
          >
            <ResizablePanel
              id="simulator"
              minSize="40"
              className="relative min-w-0 overflow-hidden"
            >
              {/* Fits the window: the diagram takes the height the rest leaves; nothing scrolls. */}
              <div className="flex h-full flex-col px-5 pt-1 pb-2">{simulator}</div>
              {editorCollapsed && (
                <Button
                  variant="outline"
                  size="sm"
                  className="absolute top-3 right-3 z-20 bg-background"
                  onClick={() => editorPanel.current?.expand()}
                >
                  <PanelRightOpen /> Editor
                </Button>
              )}
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel
              id="editor"
              panelRef={editorPanel}
              defaultSize="34"
              minSize={320}
              collapsible
              collapsedSize={0}
              onResize={(size) => setEditorCollapsed(size.inPixels < 1)}
            >
              <aside
                className={cn('flex h-full flex-col p-3', editorCollapsed && 'hidden')}
                aria-label="Editor"
              >
                <div className="mb-2 flex items-center gap-2">
                  <h2 className="mr-auto text-sm font-medium">Machine description</h2>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    title="Hide the editor"
                    aria-label="Hide the editor"
                    onClick={() => editorPanel.current?.collapse()}
                  >
                    <PanelRightClose />
                  </Button>
                </div>
                {editor}
              </aside>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
        <div className="mx-auto max-w-6xl px-5 pb-16">
          {topicPanel}
          {explanation}
        </div>
      </main>
    </>
  )
}
