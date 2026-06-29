# Advanced Shortest Path — Technical Explanation

This document explains the two algorithms implemented in the "Advanced Shortest Path" tab:

1. **Parallel (Bidirectional) Dijkstra** — `src/algorithms/parallelDijkstra.ts`
2. **Matrix Method (Floyd-Warshall)** — `src/algorithms/matrixShortestPath.ts`

Both answer the same question as regular Dijkstra — "what is the shortest path from A to B?" —
but get there differently, and each has a different reason to exist.

---

## 1. Parallel (Bidirectional) Dijkstra

### Idea

Regular Dijkstra grows one search frontier outward from the source until it reaches the target.
In the worst case it has to explore most of the graph before it gets there.

Bidirectional Dijkstra runs **two searches at once**:

- A **forward** search, growing from the source, exactly like normal Dijkstra.
- A **backward** search, growing from the target, treating edges as if reversed (our graph is
  undirected, so this just means searching from the other end).

The two searches alternate, one step each. As soon as a node has been *settled* (finalized) by
both directions, we know the optimal path has been found — the two frontiers have "met in the
middle."

### Why it's faster

If a single search visits roughly `r` nodes to reach the target, two searches meeting in the
middle each only need to cover roughly `r/2` nodes — so the total node count explored is closer
to `r` instead of growing with the full radius from a single side. On large graphs (road networks,
social graphs) this is a real, practical speedup, which is why it's used in production routing
engines.

### Termination condition

The naive stopping rule — "stop when the two visited sets intersect" — is not quite enough to
guarantee optimality, because the first meeting point isn't always the cheapest one. The
implementation here tracks the best combined distance (`distF[v] + distB[v]`) over every node `v`
seen by either direction, and only stops once the *current best meeting node* has been settled
by **both** searches. That guarantees the path found is truly shortest, not just "first found."

### Complexity

Same asymptotic complexity as Dijkstra, `O((V + E) log V)`, but with a much smaller practical
constant — fewer nodes are actually popped off the priority queue before termination.

---

## 2. Matrix Method (Floyd-Warshall)

### Idea

Instead of searching from one node, Floyd-Warshall computes the shortest distance **between every
pair of nodes** at once, using a distance matrix.

It starts with a matrix `dist[i][j]` containing direct edge weights (or infinity if no edge
exists), then asks, for every possible "relay" node `k`:

> "Is it shorter to go from `i` to `j` *through* `k` than the path we currently know about?"

```
dist[i][j] = min( dist[i][j], dist[i][k] + dist[k][j] )
```

It repeats this question for every `k`, then every `i`, then every `j` — three nested loops.
After trying every node as a possible relay, the matrix holds the true shortest distance between
every pair of nodes in the graph.

### Why it's useful

Bidirectional Dijkstra (and regular Dijkstra) answer **one** query: source → target. If you need
the shortest distance between *every* pair of nodes — for example, precomputing travel times
between every pair of warehouses — running Dijkstra `V` times costs `O(V·(V+E) log V)`.
Floyd-Warshall computes all of them in one pass at `O(V³)`, which is simpler to implement and
often faster in practice for dense graphs or smaller `V`.

### Complexity

`O(V³)` time, `O(V²)` space for the matrix. No priority queue, no graph traversal — just three
loops over node indices. The simplicity is the point: it trades a worse asymptotic bound for a
much simpler algorithm with no edge cases.

---

## Demo graph reference

Both views reuse the same 8-node sample graph as the rest of the project (`A`–`H`, 12 weighted
edges, defined in `src/data/sampleGraph.ts`). With the default source `A` and target `H`, **all
three algorithms in this project (Dijkstra, Bidirectional Dijkstra, and Floyd-Warshall) agree**:
the shortest path is the direct edge `A–H`, with total cost `9`. That agreement is intentional —
it's a useful demo moment, since every other path between A and H costs at least 18.

---

## Files

| File | Purpose |
|---|---|
| `src/algorithms/parallelDijkstra.ts` | Bidirectional Dijkstra implementation |
| `src/algorithms/matrixShortestPath.ts` | Floyd-Warshall implementation |
| `src/stores/advancedStore.ts` | Pinia store driving both demos |
| `src/views/AdvancedShortestPath.vue` | Page layout |
| `src/components/AdvancedGraphCanvas.vue` | Cytoscape visualization |
| `src/components/AdvancedControlPanel.vue` | Run/reset/source/target controls |
| `src/components/AdvancedStepPlayer.vue` | Step-by-step animation controls |
| `src/components/AdvancedResultPanel.vue` | Path, distance, and matrix display |
