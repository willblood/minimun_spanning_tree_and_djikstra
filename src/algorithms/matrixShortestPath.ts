// Floyd-Warshall Matrix Method — computes all-pairs shortest paths in
// O(V^3) by repeatedly asking "is it shorter to go through node k?"
import type { Graph, AdvancedStep, MatrixResult } from './types'

function edgeId(a: string, b: string): string {
  return [a, b].sort().join('-')
}

export function matrixShortestPath(graph: Graph, source: string, target: string): MatrixResult {
  const nodeIds = graph.nodes.map((n) => n.id)
  const n = nodeIds.length
  const idx = new Map(nodeIds.map((id, i) => [id, i]))

  const INF = Infinity
  const dist: number[][] = Array.from({ length: n }, () => Array(n).fill(INF) as number[])
  const next: (number | null)[][] = Array.from(
    { length: n },
    () => Array(n).fill(null) as (number | null)[],
  )

  const steps: AdvancedStep[] = []

  for (let i = 0; i < n; i++) {
    dist[i]![i] = 0
    next[i]![i] = i
  }

  for (const e of graph.edges) {
    const i = idx.get(e.source)!
    const j = idx.get(e.target)!
    if (e.weight < dist[i]![j]!) {
      dist[i]![j] = e.weight
      next[i]![j] = j
    }
    if (e.weight < dist[j]![i]!) {
      dist[j]![i] = e.weight
      next[j]![i] = i
    }
    steps.push({
      type: 'relay-improved',
      edgeId: edgeId(e.source, e.target),
      message: `Init: matrix[${e.source}][${e.target}] = ${e.weight}`,
    })
  }

  for (let k = 0; k < n; k++) {
    const kId = nodeIds[k]!
    steps.push({ type: 'intermediate', nodeId: kId, message: `Trying ${kId} as intermediate node` })

    for (let i = 0; i < n; i++) {
      if (i === k) continue
      for (let j = 0; j < n; j++) {
        if (j === k || j === i) continue
        const through = dist[i]![k]! + dist[k]![j]!
        if (through < dist[i]![j]!) {
          const iId = nodeIds[i]!
          const jId = nodeIds[j]!
          const before = dist[i]![j]! === INF ? '∞' : String(dist[i]![j])
          dist[i]![j] = through
          next[i]![j] = next[i]![k]!
          steps.push({
            type: 'relay-improved',
            nodeId: kId,
            message: `${iId}→${jId} via ${kId}: ${before} → ${through}`,
          })
        }
      }
    }
  }

  const si = idx.get(source)!
  const ti = idx.get(target)!
  const path: string[] = []

  if (dist[si]![ti]! < INF) {
    let cur = si
    path.push(nodeIds[cur]!)
    while (cur !== ti) {
      const nx = next[cur]![ti]
      if (nx == null) break
      path.push(nodeIds[nx]!)
      cur = nx
    }
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i]
      const b = path[i + 1]
      if (a !== undefined && b !== undefined) {
        steps.push({ type: 'path', edgeId: edgeId(a, b), message: `Path edge: ${a}–${b}` })
      }
    }
  }

  return {
    path,
    pathWeight: dist[si]![ti]!,
    steps,
    matrix: dist,
    nodeIds,
  }
}
