// Bidirectional Dijkstra — runs two search frontiers at once: forward from
// the source and backward from the target. They meet in the middle, which
// visits far fewer nodes than a single-direction search.
import { MinHeap } from './minHeap'
import type { Graph, AdvancedStep, ParallelDijkstraResult } from './types'

function edgeId(a: string, b: string): string {
  return [a, b].sort().join('-')
}

export function parallelDijkstra(
  graph: Graph,
  source: string,
  target: string,
): ParallelDijkstraResult {
  const adj = new Map<string, { neighbor: string; weight: number }[]>()
  for (const node of graph.nodes) adj.set(node.id, [])
  for (const e of graph.edges) {
    adj.get(e.source)?.push({ neighbor: e.target, weight: e.weight })
    adj.get(e.target)?.push({ neighbor: e.source, weight: e.weight })
  }

  const INF = Infinity
  const distF: Record<string, number> = {}
  const distB: Record<string, number> = {}
  const prevF: Record<string, string | null> = {}
  const prevB: Record<string, string | null> = {}

  for (const n of graph.nodes) {
    distF[n.id] = INF
    distB[n.id] = INF
    prevF[n.id] = null
    prevB[n.id] = null
  }
  distF[source] = 0
  distB[target] = 0

  const heapF = new MinHeap<string>()
  const heapB = new MinHeap<string>()
  heapF.push(source, 0)
  heapB.push(target, 0)

  const visitedF = new Set<string>()
  const visitedB = new Set<string>()
  const steps: AdvancedStep[] = []

  let bestDist = INF
  let meetNode: string | null = null

  // Pops one un-visited node from the heap and relaxes its neighbors
  function processOne(
    heap: MinHeap<string>,
    dist: Record<string, number>,
    prev: Record<string, string | null>,
    visited: Set<string>,
    otherDist: Record<string, number>,
    dir: 'forward' | 'backward',
  ): void {
    let u: string | undefined
    while (heap.size > 0) {
      const candidate = heap.pop()
      if (candidate !== undefined && !visited.has(candidate)) {
        u = candidate
        break
      }
    }
    if (u === undefined) return

    visited.add(u)
    const arrow = dir === 'forward' ? '→' : '←'
    const fromNode = dir === 'forward' ? source : target
    steps.push({
      type: dir === 'forward' ? 'forward-visit' : 'backward-visit',
      nodeId: u,
      message: `${arrow} ${dir === 'forward' ? 'Forward' : 'Backward'}: settled ${u} (dist from ${fromNode} = ${dist[u]})`,
    })

    for (const { neighbor, weight } of adj.get(u) ?? []) {
      const alt = (dist[u] ?? INF) + weight
      steps.push({
        type: dir === 'forward' ? 'forward-candidate' : 'backward-candidate',
        edgeId: edgeId(u, neighbor),
        message: `${arrow} ${dir === 'forward' ? 'Forward' : 'Backward'}: checking ${u}–${neighbor}, cost = ${alt}`,
      })
      if (alt < (dist[neighbor] ?? INF)) {
        dist[neighbor] = alt
        prev[neighbor] = u
        heap.push(neighbor, alt)
        steps.push({
          type: dir === 'forward' ? 'forward-accepted' : 'backward-accepted',
          edgeId: edgeId(u, neighbor),
          message: `${arrow} ${dir === 'forward' ? 'Forward' : 'Backward'}: updated ${neighbor} = ${alt}`,
        })
      }
      // Combining both frontiers through this neighbor may beat the best path found so far
      const combined = (dist[neighbor] ?? INF) + (otherDist[neighbor] ?? INF)
      if (combined < bestDist) {
        bestDist = combined
        meetNode = neighbor
      }
    }

    const selfCombined = (dist[u] ?? INF) + (otherDist[u] ?? INF)
    if (selfCombined < bestDist) {
      bestDist = selfCombined
      meetNode = u
    }
  }

  while (heapF.size > 0 || heapB.size > 0) {
    processOne(heapF, distF, prevF, visitedF, distB, 'forward')
    processOne(heapB, distB, prevB, visitedB, distF, 'backward')
    // Stop once the meeting node has been settled by both directions —
    // that's the signal the optimal connecting path is known
    if (meetNode !== null && visitedF.has(meetNode) && visitedB.has(meetNode)) break
  }

  const path: string[] = []
  if (meetNode !== null && bestDist < INF) {
    steps.push({
      type: 'meet',
      nodeId: meetNode,
      message: `🤝 Searches met at ${meetNode}! Shortest path cost = ${bestDist}`,
    })

    const fwd: string[] = []
    let cur: string | null = meetNode
    while (cur !== null) {
      fwd.unshift(cur)
      cur = prevF[cur] ?? null
    }

    const bwd: string[] = []
    cur = prevB[meetNode] ?? null
    while (cur !== null) {
      bwd.push(cur)
      cur = prevB[cur] ?? null
    }

    path.push(...fwd, ...bwd)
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
    pathWeight: bestDist,
    steps,
    forwardVisited: [...visitedF],
    backwardVisited: [...visitedB],
    meetNode,
  }
}
