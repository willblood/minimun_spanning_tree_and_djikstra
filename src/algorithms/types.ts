export interface GraphNode {
  id: string
  label: string
}

export interface GraphEdge {
  source: string
  target: string
  weight: number
}

export interface Graph {
  nodes: GraphNode[]
  edges: GraphEdge[]
}

export interface AlgoStep {
  type: 'visit' | 'edge-candidate' | 'edge-accepted' | 'edge-rejected' | 'path'
  nodeId?: string
  edgeId?: string
  message: string
}

export interface PrimResult {
  mstEdges: GraphEdge[]
  steps: AlgoStep[]
  totalWeight: number
}

export interface DijkstraResult {
  distances: Record<string, number>
  path: string[]
  steps: AlgoStep[]
  pathWeight: number
}

export interface KruskalResult {
  mstEdges: GraphEdge[]
  steps: AlgoStep[]
  totalWeight: number
}

export interface AdvancedStep {
  type:
    | 'forward-visit'
    | 'backward-visit'
    | 'forward-candidate'
    | 'backward-candidate'
    | 'forward-accepted'
    | 'backward-accepted'
    | 'meet'
    | 'intermediate'
    | 'relay-improved'
    | 'path'
  nodeId?: string
  edgeId?: string
  message: string
}

export interface ParallelDijkstraResult {
  path: string[]
  pathWeight: number
  steps: AdvancedStep[]
  forwardVisited: string[]
  backwardVisited: string[]
  meetNode: string | null
}

export interface MatrixResult {
  path: string[]
  pathWeight: number
  steps: AdvancedStep[]
  matrix: number[][]
  nodeIds: string[]
}
