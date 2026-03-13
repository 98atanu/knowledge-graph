"use client"

import { BaseEdge, EdgeLabelRenderer, getSmoothStepPath, type EdgeProps } from "@xyflow/react"

type RelationEdgeData = {
  label: string
  isSelected: boolean
  offsetY: number
}

export function RelationEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  style,
  data,
}: EdgeProps) {
  const edgeData = (data ?? {}) as RelationEdgeData
  const [path, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    borderRadius: 18,
    offset: 30,
  })

  return (
    <>
      <BaseEdge id={id} path={path} markerEnd={markerEnd} style={style} />
      <EdgeLabelRenderer>
        <div
          className="pointer-events-none absolute rounded-md border border-violet-500/35 bg-black/90 px-2 py-1 text-[11px] font-medium text-violet-100 shadow-sm"
          style={{
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY + edgeData.offsetY}px)`,
          }}
        >
          <span className="block max-w-28 truncate">{edgeData.label}</span>
        </div>
      </EdgeLabelRenderer>
    </>
  )
}
