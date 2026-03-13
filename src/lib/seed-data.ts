import type { KnowledgeEdge, KnowledgeNode } from "@/lib/graph-types"

const nodesCsv = `id,title,note
1,React,"A JavaScript library for building user interfaces using components."
2,Next.js,"React framework with SSR, routing, and API support built in."
3,TypeScript,"Typed superset of JavaScript that compiles to plain JS."
4,State Management,"Patterns for managing shared application state (Context, Zustand, Redux)."
5,Component Design,"Principles for building reusable, composable UI components."
6,Performance,"Techniques like memoization, lazy loading, and virtualization."
7,Testing,"Unit, integration, and e2e testing strategies for frontend apps."
8,CSS & Styling,"Styling approaches including Tailwind, CSS Modules, and styled-components."`

const edgesCsv = `source,target,label
2,1,built on
1,3,pairs well with
1,4,uses
1,5,guides
2,6,improves
1,7,requires
1,8,styled with
4,6,impacts
5,6,impacts`

type CsvRecord = Record<string, string>

function parseCsv(csv: string): CsvRecord[] {
  const rows = csv
    .trim()
    .split("\n")
    .filter((line) => line.trim().length > 0)

  if (rows.length === 0) {
    return []
  }

  const headers = parseCsvLine(rows[0])
  return rows.slice(1).map((line) => {
    const values = parseCsvLine(line)
    return headers.reduce<CsvRecord>((acc, header, index) => {
      acc[header] = values[index] ?? ""
      return acc
    }, {})
  })
}

function parseCsvLine(line: string): string[] {
  const values: string[] = []
  let current = ""
  let inQuotes = false

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i]

    if (char === '"') {
      const next = line[i + 1]
      if (inQuotes && next === '"') {
        current += '"'
        i += 1
      } else {
        inQuotes = !inQuotes
      }
      continue
    }

    if (char === "," && !inQuotes) {
      values.push(current)
      current = ""
      continue
    }

    current += char
  }

  values.push(current)
  return values
}

function initialPosition(index: number) {
  const columns = 3
  const xGap = 260
  const yGap = 170

  return {
    x: 80 + (index % columns) * xGap,
    y: 80 + Math.floor(index / columns) * yGap,
  }
}

export const seedNodes: KnowledgeNode[] = parseCsv(nodesCsv).map((row, index) => ({
  id: row.id,
  title: row.title,
  note: row.note,
  position: initialPosition(index),
}))

export const seedEdges: KnowledgeEdge[] = parseCsv(edgesCsv).map((row) => ({
  id: `${row.source}-${row.target}-${row.label.replace(/\s+/g, "-").toLowerCase()}`,
  source: row.source,
  target: row.target,
  label: row.label,
}))
