import katex from 'katex'
import 'katex/dist/katex.min.css'
import { useMemo } from 'react'

/** Typeset math. `block` centers it on its own line. */
export function Tex({ children, block = false }: { children: string; block?: boolean }) {
  const html = useMemo(
    () => katex.renderToString(children, { throwOnError: false, displayMode: block }),
    [children, block],
  )
  return block ? (
    <div className="my-3 overflow-x-auto text-center" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <span dangerouslySetInnerHTML={{ __html: html }} />
  )
}
