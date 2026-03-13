# Knowledge Graph Workbench

A modern, interactive knowledge graph editor built with Next.js, React Flow, and Zustand.

The app provides a clean black-violet UI for creating and connecting topics, editing node details, and persistently saving graph state in the browser.

## Features

- Add nodes with title and optional note
- Add edges from the navbar form
- Create edges by drag-and-connect directly on the canvas
- Edit and delete selected nodes from the navbar
- Drag nodes to reposition them
- Edge labels rendered as clean pill tags
- Seed data included for a ready-to-use initial graph
- Graph state persisted to `localStorage`

## Tech Stack

- Next.js 16 (App Router)
- React 19 + TypeScript
- React Flow (`@xyflow/react`) for graph interactions
- Zustand + `persist` middleware for client-side state
- Tailwind CSS v4 + shadcn/ui components
- Lucide icons

## Getting Started

### Prerequisites

- Node.js 20+ recommended
- npm (or compatible package manager)

### Installation

```bash
npm install
```

### Run in Development

```bash
npm run dev
```

Open `http://localhost:3000`.

## Available Scripts

```bash
npm run dev     # Start local development server
npm run build   # Create production build
npm run start   # Run production server
npm run lint    # Run ESLint
```

## How to Use

1. Add a node from the `Add Node` section in the navbar.
2. Create an edge:
   - From the `Add Edge` form, or
   - Drag from one node handle to another node handle on the canvas.
3. Click a node to edit its title/note in `Selected Node`.
4. Delete a node using `Delete node` in `Selected Node`.
5. Drag nodes to rearrange layout.

All changes are automatically saved to `localStorage` under `knowledge-graph-state-v1`.


## Notes

- Duplicate edges with the same `source`, `target`, and `label` are prevented.
- Self-loop edges are prevented.
- Deleting a node automatically removes connected edges.

## License

No license file is currently defined in this repository.
