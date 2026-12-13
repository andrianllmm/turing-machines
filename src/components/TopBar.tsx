import { ChevronDown, Moon, Sun } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Entry } from '@/lib/documents'
import { problemGroup } from '@/machines/problems'
import type { Theme } from '@/lib/theme'
import { TOPIC_GROUPS } from '@/topics'
import type { Topic } from '@/topics/types'

export interface DocActions {
  entries: Entry[]
  selected: Entry
  onSelect: (id: string) => void
  onNew: () => void
  onDuplicate: () => void
  onRename: (name: string) => void
  onDelete: () => void
  onResetExample: () => void
  onImport: (name: string, text: string) => void
  onExport: () => void
  shareLink: () => string
}

interface Props {
  topic?: Topic
  theme: Theme
  onToggleTheme: () => void
  docs?: DocActions
}

type Ask = 'rename' | 'delete' | 'reset' | null

function GitHub() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
      />
    </svg>
  )
}

export function TopBar({ topic, theme, onToggleTheme, docs }: Props) {
  const navigate = useNavigate()
  const file = useRef<HTMLInputElement>(null)
  const [ask, setAsk] = useState<Ask>(null)
  const [name, setName] = useState('')
  const examples = docs?.entries.filter((e) => e.kind === 'example') ?? []
  const groupOf = (e: Entry) => {
    if (topic?.exampleGroup) return topic.exampleGroup
    const p = topic?.presets.find((x) => x.id === e.id)
    return p ? problemGroup(p.problem) : 'Examples'
  }
  const exampleGroups = [...new Set(examples.map(groupOf))].map((g) => ({
    label: g,
    entries: examples.filter((e) => groupOf(e) === g),
  }))
  const mine = docs?.entries.filter((e) => e.kind === 'mine') ?? []
  const sel = docs?.selected

  const copyLink = async () => {
    if (!docs) return
    try {
      await navigator.clipboard.writeText(docs.shareLink())
      toast.success('Link copied')
    } catch {
      toast.error('Could not copy the link')
    }
  }

  return (
    <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-2.5 sm:px-5">
        <Link to="/" className="mr-2 text-lg font-semibold tracking-tight">
          Turing Machines
        </Link>
        <Select value={topic?.id ?? ''} onValueChange={(v) => navigate('/' + v)}>
          <SelectTrigger className="order-2 w-full sm:order-none sm:w-64" aria-label="Model">
            <SelectValue placeholder="Choose a model…" />
          </SelectTrigger>
          <SelectContent>
            {TOPIC_GROUPS.map((g, i) => (
              <SelectGroup key={g.part + (g.label ?? '')}>
                {TOPIC_GROUPS[i - 1]?.part !== g.part && (
                  <SelectLabel className="font-semibold text-foreground">{g.part}</SelectLabel>
                )}
                {g.label && <SelectLabel className="pl-4">{g.label}</SelectLabel>}
                {g.topics.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.title}
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>
        {docs && sel && (
          <>
            <Select value={sel.id} onValueChange={docs.onSelect}>
              <SelectTrigger className="order-2 w-full sm:order-none sm:w-72" aria-label="Machine">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {exampleGroups.map((g) => (
                  <SelectGroup key={g.label}>
                    <SelectLabel>{g.label}</SelectLabel>
                    {g.entries.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.name}
                        {e.edited && <span className="text-muted-foreground">(edited)</span>}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
                {mine.length > 0 && (
                  <SelectGroup>
                    <SelectLabel>Mine</SelectLabel>
                    {mine.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                )}
              </SelectContent>
            </Select>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  Edit <ChevronDown />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuItem onSelect={docs.onNew}>New machine</DropdownMenuItem>
                <DropdownMenuItem onSelect={docs.onDuplicate}>Duplicate</DropdownMenuItem>
                <DropdownMenuItem
                  disabled={sel.kind !== 'mine'}
                  onSelect={() => {
                    setName(sel.name)
                    setAsk('rename')
                  }}
                >
                  Rename…
                </DropdownMenuItem>
                <DropdownMenuItem disabled={sel.kind !== 'mine'} onSelect={() => setAsk('delete')}>
                  Delete…
                </DropdownMenuItem>
                <DropdownMenuItem disabled={!sel.edited} onSelect={() => setAsk('reset')}>
                  Reset example…
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => file.current?.click()}>
                  Import file…
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={docs.onExport}>Export file</DropdownMenuItem>
                <DropdownMenuItem onSelect={copyLink}>Copy link</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <input
              ref={file}
              type="file"
              accept=".tm,.txt,text/plain"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (f) docs.onImport(f.name.replace(/\.[^.]+$/, ''), await f.text())
                e.target.value = ''
              }}
            />
            <Dialog open={ask !== null} onOpenChange={(o) => !o && setAsk(null)}>
              <DialogContent>
                {ask === 'rename' && (
                  <form
                    className="grid gap-4"
                    onSubmit={(e) => {
                      e.preventDefault()
                      if (name.trim()) docs.onRename(name.trim())
                      setAsk(null)
                    }}
                  >
                    <DialogHeader>
                      <DialogTitle>Rename machine</DialogTitle>
                    </DialogHeader>
                    <Input value={name} onChange={(e) => setName(e.target.value)} autoFocus />
                    <DialogFooter>
                      <DialogClose asChild>
                        <Button variant="outline">Cancel</Button>
                      </DialogClose>
                      <Button type="submit">Rename</Button>
                    </DialogFooter>
                  </form>
                )}
                {(ask === 'delete' || ask === 'reset') && (
                  <>
                    <DialogHeader>
                      <DialogTitle>
                        {ask === 'delete' ? `Delete “${sel.name}”?` : `Reset “${sel.name}”?`}
                      </DialogTitle>
                      <DialogDescription>
                        {ask === 'delete'
                          ? 'This machine is removed from this browser. This cannot be undone.'
                          : 'Your edits are discarded and the original example comes back.'}
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <DialogClose asChild>
                        <Button variant="outline">Cancel</Button>
                      </DialogClose>
                      <Button
                        variant="destructive"
                        onClick={() => {
                          if (ask === 'delete') docs.onDelete()
                          else docs.onResetExample()
                          setAsk(null)
                        }}
                      >
                        {ask === 'delete' ? 'Delete' : 'Reset'}
                      </Button>
                    </DialogFooter>
                  </>
                )}
              </DialogContent>
            </Dialog>
          </>
        )}
        <span className="flex-1" />
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? <Sun /> : <Moon />}
        </Button>
        <Button variant="ghost" size="icon" asChild>
          <a href="https://github.com/andrianllmm/turing-machines" aria-label="Source on GitHub">
            <GitHub />
          </a>
        </Button>
      </div>
    </header>
  )
}
