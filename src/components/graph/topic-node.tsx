"use client"

import { Handle, Position, type Node, type NodeProps } from "@xyflow/react"

import { cn } from "@/lib/utils"

export type TopicNodeData = {
  title: string
  note: string
  isSelected: boolean
  isConnected: boolean
}

export type TopicFlowNode = Node<TopicNodeData, "topic">

export function TopicNode({ data }: NodeProps<TopicFlowNode>) {
  return (
    <div
      className={cn(
        "w-56 rounded-xl border border-border/70 bg-card/95 p-3 text-card-foreground shadow-[0_8px_30px_-22px_rgba(165,95,255,0.65)] transition-all duration-150",
        data.isConnected && "border-violet-400/45",
        data.isSelected && "border-violet-400 bg-violet-500/10 shadow-[0_12px_34px_-20px_rgba(165,95,255,0.9)]"
      )}
    >
      <Handle type="target" position={Position.Left} className="!size-2 !border-0 !bg-violet-400" />
      <Handle type="source" position={Position.Right} className="!size-2 !border-0 !bg-violet-400" />
      <p className="line-clamp-1 text-sm font-semibold text-violet-100">{data.title}</p>
      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{data.note || "No note"}</p>
    </div>
  )
}
