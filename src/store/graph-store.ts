"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import type { StateStorage } from "zustand/middleware"

import type { GraphPosition, KnowledgeEdge, KnowledgeNode } from "@/lib/graph-types"
import { seedEdges, seedNodes } from "@/lib/seed-data"

type PersistedGraphState = {
  nodes: KnowledgeNode[]
  edges: KnowledgeEdge[]
}

type GraphStore = PersistedGraphState & {
  selectedNodeId: string | null
  selectedEdgeId: string | null
  addNode: (title: string, note?: string) => string | null
  updateNode: (id: string, updates: Partial<Pick<KnowledgeNode, "title" | "note">>) => void
  updateNodePosition: (id: string, position: GraphPosition) => void
  deleteNode: (id: string) => void
  addEdge: (source: string, target: string, label: string) => string | null
  deleteEdge: (id: string) => void
  setSelectedNode: (id: string | null) => void
  setSelectedEdge: (id: string | null) => void
  clearSelection: () => void
}

const localStorageAdapter: StateStorage = {
  getItem: (name) => {
    if (typeof window === "undefined") {
      return null
    }

    return window.localStorage.getItem(name)
  },
  setItem: (name, value) => {
    if (typeof window === "undefined") {
      return
    }

    window.localStorage.setItem(name, value)
  },
  removeItem: (name) => {
    if (typeof window === "undefined") {
      return
    }

    window.localStorage.removeItem(name)
  },
}

function createId(prefix: "node" | "edge") {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function nextNodePosition(nodeCount: number): GraphPosition {
  const columns = 3
  const xGap = 260
  const yGap = 170

  return {
    x: 80 + (nodeCount % columns) * xGap,
    y: 80 + Math.floor(nodeCount / columns) * yGap,
  }
}

export const useGraphStore = create<GraphStore>()(
  persist(
    (set, get) => ({
      nodes: seedNodes,
      edges: seedEdges,
      selectedNodeId: null,
      selectedEdgeId: null,
      addNode: (title, note = "") => {
        const cleanedTitle = title.trim()
        if (!cleanedTitle) {
          return null
        }

        const id = createId("node")
        const position = nextNodePosition(get().nodes.length)

        set((state) => ({
          nodes: [
            ...state.nodes,
            {
              id,
              title: cleanedTitle,
              note: note.trim(),
              position,
            },
          ],
          selectedNodeId: id,
          selectedEdgeId: null,
        }))

        return id
      },
      updateNode: (id, updates) => {
        set((state) => ({
          nodes: state.nodes.map((node) => {
            if (node.id !== id) {
              return node
            }

            return {
              ...node,
              ...updates,
            }
          }),
        }))
      },
      updateNodePosition: (id, position) => {
        set((state) => ({
          nodes: state.nodes.map((node) =>
            node.id === id
              ? {
                  ...node,
                  position,
                }
              : node
          ),
        }))
      },
      deleteNode: (id) => {
        set((state) => ({
          nodes: state.nodes.filter((node) => node.id !== id),
          edges: state.edges.filter((edge) => edge.source !== id && edge.target !== id),
          selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId,
          selectedEdgeId:
            state.selectedEdgeId &&
            state.edges.some(
              (edge) =>
                edge.id === state.selectedEdgeId && (edge.source === id || edge.target === id)
            )
              ? null
              : state.selectedEdgeId,
        }))
      },
      addEdge: (source, target, label) => {
        if (source === target) {
          return null
        }

        const cleanedLabel = label.trim()
        if (!cleanedLabel) {
          return null
        }

        const state = get()
        const sourceExists = state.nodes.some((node) => node.id === source)
        const targetExists = state.nodes.some((node) => node.id === target)
        if (!sourceExists || !targetExists) {
          return null
        }

        const duplicateExists = state.edges.some(
          (edge) => edge.source === source && edge.target === target && edge.label === cleanedLabel
        )

        if (duplicateExists) {
          return null
        }

        const id = createId("edge")
        set((current) => ({
          edges: [
            ...current.edges,
            {
              id,
              source,
              target,
              label: cleanedLabel,
            },
          ],
          selectedEdgeId: id,
          selectedNodeId: null,
        }))

        return id
      },
      deleteEdge: (id) => {
        set((state) => ({
          edges: state.edges.filter((edge) => edge.id !== id),
          selectedEdgeId: state.selectedEdgeId === id ? null : state.selectedEdgeId,
        }))
      },
      setSelectedNode: (id) => {
        set(() => ({
          selectedNodeId: id,
          selectedEdgeId: null,
        }))
      },
      setSelectedEdge: (id) => {
        set(() => ({
          selectedEdgeId: id,
          selectedNodeId: null,
        }))
      },
      clearSelection: () => {
        set(() => ({
          selectedNodeId: null,
          selectedEdgeId: null,
        }))
      },
    }),
    {
      name: "knowledge-graph-state-v1",
      storage: createJSONStorage(() => localStorageAdapter),
      partialize: (state) => ({
        nodes: state.nodes,
        edges: state.edges,
      }),
    }
  )
)
