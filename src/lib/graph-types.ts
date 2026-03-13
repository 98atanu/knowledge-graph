export type GraphPosition = {
  x: number
  y: number
}

export type KnowledgeNode = {
  id: string
  title: string
  note: string
  position: GraphPosition
}

export type KnowledgeEdge = {
  id: string
  source: string
  target: string
  label: string
}
