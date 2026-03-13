"use client"

import { useCallback, useMemo, useState } from "react"
import {
  Background,
  type Connection,
  Controls,
  MarkerType,
  ReactFlow,
  type Edge,
  type NodeMouseHandler,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { Link2, Plus, Trash2 } from "lucide-react"

import { RelationEdge } from "@/components/graph/relation-edge"
import { TopicNode, type TopicFlowNode } from "@/components/graph/topic-node"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useGraphStore } from "@/store/graph-store"

const nodeTypes = {
  topic: TopicNode,
}

const edgeTypes = {
  relation: RelationEdge,
}

function labelOffsetFromEdgeId(id: string) {
  const hash = id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return (hash % 5 - 2) * 11
}

export function KnowledgeGraphWorkbench() {
  const [newNodeTitle, setNewNodeTitle] = useState("")
  const [newNodeNote, setNewNodeNote] = useState("")
  const [edgeSourceId, setEdgeSourceId] = useState("")
  const [edgeTargetId, setEdgeTargetId] = useState("")
  const [edgeLabel, setEdgeLabel] = useState("relates to")

  const nodes = useGraphStore((state) => state.nodes)
  const edges = useGraphStore((state) => state.edges)
  const selectedNodeId = useGraphStore((state) => state.selectedNodeId)
  const selectedEdgeId = useGraphStore((state) => state.selectedEdgeId)

  const addNode = useGraphStore((state) => state.addNode)
  const addEdge = useGraphStore((state) => state.addEdge)
  const updateNode = useGraphStore((state) => state.updateNode)
  const deleteNode = useGraphStore((state) => state.deleteNode)
  const updateNodePosition = useGraphStore((state) => state.updateNodePosition)
  const setSelectedNode = useGraphStore((state) => state.setSelectedNode)
  const setSelectedEdge = useGraphStore((state) => state.setSelectedEdge)
  const clearSelection = useGraphStore((state) => state.clearSelection)

  const selectedNode = useMemo(
    () => nodes.find((node) => node.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId]
  )

  const connectedNodeIds = useMemo(() => {
    if (!selectedNodeId) {
      return new Set<string>()
    }

    const ids = new Set<string>([selectedNodeId])
    edges.forEach((edge) => {
      if (edge.source === selectedNodeId) {
        ids.add(edge.target)
      }

      if (edge.target === selectedNodeId) {
        ids.add(edge.source)
      }
    })

    return ids
  }, [edges, selectedNodeId])

  const flowNodes = useMemo<TopicFlowNode[]>(
    () =>
      nodes.map((node) => ({
        id: node.id,
        type: "topic",
        position: node.position,
        data: {
          title: node.title,
          note: node.note,
          isSelected: selectedNodeId === node.id,
          isConnected: !!selectedNodeId && connectedNodeIds.has(node.id),
        },
      })),
    [connectedNodeIds, nodes, selectedNodeId]
  )

  const flowEdges = useMemo<Edge[]>(
    () =>
      edges.map((edge) => {
        const isSelected = edge.id === selectedEdgeId
        return {
          id: edge.id,
          type: "relation",
          source: edge.source,
          target: edge.target,
          markerEnd: { type: MarkerType.ArrowClosed },
          animated: isSelected,
          data: {
            label: edge.label,
            isSelected,
            offsetY: labelOffsetFromEdgeId(edge.id),
          },
          style: {
            strokeWidth: isSelected ? 2.4 : 1.5,
            stroke: isSelected ? "oklch(0.72 0.19 307)" : "oklch(0.47 0.04 285 / 70%)",
          },
          interactionWidth: 28,
        }
      }),
    [edges, selectedEdgeId]
  )

  const edgeSourceValue = useMemo(() => {
    if (!nodes.length) {
      return ""
    }

    if (nodes.some((node) => node.id === edgeSourceId)) {
      return edgeSourceId
    }

    return nodes[0].id
  }, [edgeSourceId, nodes])

  const edgeTargetValue = useMemo(() => {
    if (!nodes.length) {
      return ""
    }

    if (
      edgeTargetId &&
      edgeTargetId !== edgeSourceValue &&
      nodes.some((node) => node.id === edgeTargetId)
    ) {
      return edgeTargetId
    }

    return nodes.find((node) => node.id !== edgeSourceValue)?.id ?? nodes[0].id
  }, [edgeSourceValue, edgeTargetId, nodes])

  const handleNodeClick = useCallback<NodeMouseHandler<TopicFlowNode>>(
    (_event, node) => {
      setSelectedNode(node.id)
    },
    [setSelectedNode]
  )

  const handleCreateNode = useCallback(() => {
    const created = addNode(newNodeTitle, newNodeNote)
    if (!created) {
      return
    }

    setNewNodeTitle("")
    setNewNodeNote("")
  }, [addNode, newNodeNote, newNodeTitle])

  const handleCreateEdge = useCallback(() => {
    const created = addEdge(edgeSourceValue, edgeTargetValue, edgeLabel)
    if (!created) {
      return
    }

    setEdgeLabel("relates to")
  }, [addEdge, edgeLabel, edgeSourceValue, edgeTargetValue])

  const handleConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) {
        return
      }

      const label = edgeLabel.trim() || "relates to"
      addEdge(connection.source, connection.target, label)
    },
    [addEdge, edgeLabel]
  )

  const handleEdgeSourceChange = useCallback((value: string | null) => {
    setEdgeSourceId(value ?? "")
  }, [])

  const handleEdgeTargetChange = useCallback((value: string | null) => {
    setEdgeTargetId(value ?? "")
  }, [])

  return (
    <main className="min-h-screen bg-background px-4 py-5">
      <div className="mx-auto flex max-w-[1500px] flex-col gap-4 lg:h-[calc(100vh-2rem)]">
        <nav className="rounded-xl border border-violet-500/20 bg-card/95 px-4 py-3 shadow-sm backdrop-blur">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold tracking-wide text-violet-100">Knowledge Graph</p>
                {/* <p className="text-xs text-muted-foreground">Add and manage nodes and edges.</p> */}
              </div>
              <div className="text-xs text-muted-foreground">
                {nodes.length} nodes, {edges.length} edges
              </div>
            </div>

            <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-[1.2fr_1.5fr]">
              <div className="rounded-lg border border-border/80 bg-background/35 p-2.5">
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Add Node
                </p>
                <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <Input
                    id="new-node-title"
                    value={newNodeTitle}
                    onChange={(event) => setNewNodeTitle(event.target.value)}
                    placeholder="Node title"
                  />
                  <Input
                    id="new-node-note"
                    value={newNodeNote}
                    onChange={(event) => setNewNodeNote(event.target.value)}
                    placeholder="Optional note"
                  />
                  <Button
                    onClick={handleCreateNode}
                    disabled={!newNodeTitle.trim()}
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    <Plus className="size-4" />
                    Add node
                  </Button>
                </div>
              </div>

              <div className="rounded-lg border border-border/80 bg-background/35 p-2.5">
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Add Edge
                </p>
                <div className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
                  <Select value={edgeSourceValue} onValueChange={handleEdgeSourceChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Source node" />
                    </SelectTrigger>
                    <SelectContent>
                      {nodes.map((node) => (
                        <SelectItem key={`source-${node.id}`} value={node.id}>
                          {node.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={edgeTargetValue} onValueChange={handleEdgeTargetChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Target node" />
                    </SelectTrigger>
                    <SelectContent>
                      {nodes.map((node) => (
                        <SelectItem key={`target-${node.id}`} value={node.id}>
                          {node.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Input
                    id="edge-label"
                    value={edgeLabel}
                    onChange={(event) => setEdgeLabel(event.target.value)}
                    placeholder="Relationship label"
                  />

                  <Button
                    variant="outline"
                    onClick={handleCreateEdge}
                    className="border-violet-500/40 bg-violet-500/10 text-violet-100 hover:bg-violet-500/20"
                    disabled={
                      !edgeSourceValue ||
                      !edgeTargetValue ||
                      edgeSourceValue === edgeTargetValue ||
                      !edgeLabel.trim()
                    }
                  >
                    <Link2 className="size-4" />
                    Add edge
                  </Button>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-border/80 bg-background/35 p-2.5">
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Selected Node
              </p>
              {selectedNode ? (
                <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <Input
                    value={selectedNode.title}
                    onChange={(event) =>
                      updateNode(selectedNode.id, {
                        title: event.target.value,
                      })
                    }
                    placeholder="Node title"
                  />
                  <Input
                    value={selectedNode.note}
                    onChange={(event) =>
                      updateNode(selectedNode.id, {
                        note: event.target.value,
                      })
                    }
                    placeholder="Node note"
                  />
                  <Button
                    variant="destructive"
                    onClick={() => deleteNode(selectedNode.id)}
                    className="bg-destructive/90 text-white hover:bg-destructive"
                  >
                    <Trash2 className="size-4" />
                    Delete node
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Click a node in the graph to edit or delete it.
                </p>
              )}
            </div>
          </div>
        </nav>

        <div className="flex min-h-0 flex-1 flex-col">
          <section className="relative h-[58vh] min-h-[420px] flex-1 overflow-hidden rounded-xl border border-violet-500/20 bg-card lg:h-full">
            <ReactFlow
              nodes={flowNodes}
              edges={flowEdges}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              fitView
              fitViewOptions={{ padding: 0.2 }}
              onNodeClick={handleNodeClick}
              onConnect={handleConnect}
              onEdgeClick={(_event, edge) => setSelectedEdge(edge.id)}
              onPaneClick={clearSelection}
              onNodeDragStop={(_event, node) => updateNodePosition(node.id, node.position)}
              className="bg-card"
            >
              <Controls showInteractive={false} />
              <Background gap={26} size={1} color="oklch(0.5 0.06 295 / 35%)" />
            </ReactFlow>
          </section>
        </div>
      </div>
    </main>
  )
}
