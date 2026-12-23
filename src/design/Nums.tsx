import { Fragment, type ReactNode } from 'react'
import { LONG_RUN, groupsOf3 } from './numbers'

// Renders text with long numbers grouped by a visual gap only (see numbers.ts).
export default function Nums({ children }: { children: string }) {
  const parts: ReactNode[] = []
  let last = 0
  for (const m of children.matchAll(LONG_RUN)) {
    parts.push(children.slice(last, m.index))
    const [head, ...rest] = groupsOf3(m[0])
    parts.push(<span key={m.index} className="num">{head}{rest.map((g, i) => <span key={i} className="g">{g}</span>)}</span>)
    last = m.index + m[0].length
  }
  parts.push(children.slice(last))
  return <>{parts.map((p, i) => <Fragment key={i}>{p}</Fragment>)}</>
}
