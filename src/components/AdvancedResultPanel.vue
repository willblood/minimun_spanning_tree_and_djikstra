<script setup lang="ts">
import { useAdvancedStore } from '../stores/advancedStore'
const store = useAdvancedStore()
</script>

<template>
  <div class="bg-white rounded-xl shadow p-4 space-y-4">
    <h2 class="text-lg font-bold text-slate-700">Results</h2>

    <div v-if="store.activeAlgo === 'parallel'" class="rounded-lg bg-orange-50 border border-orange-200 p-3 space-y-2">
      <p class="text-xs font-semibold text-orange-700 uppercase tracking-wide">Parallel (Bidirectional) Dijkstra</p>
      <p class="text-sm text-slate-700">
        Path {{ store.source }}→{{ store.target }}:
        <span class="font-bold text-orange-700">
          <template v-if="store.path.length">{{ store.path.join(' → ') }}</template>
          <template v-else>—</template>
        </span>
      </p>
      <p class="text-sm text-slate-700">
        Distance: <span class="font-bold text-orange-700">{{ store.pathWeight > 0 ? store.pathWeight : '—' }}</span>
      </p>
      <p class="text-sm text-slate-700">
        Meeting node: <span class="font-bold text-orange-700">{{ store.meetNode ?? '—' }}</span>
      </p>
      <div class="grid grid-cols-2 gap-2 pt-1 border-t border-orange-100 text-xs text-slate-600">
        <p>Forward visited: <span class="font-bold text-orange-700">{{ store.forwardVisited.length }}</span></p>
        <p>Backward visited: <span class="font-bold text-purple-700">{{ store.backwardVisited.length }}</span></p>
      </div>
      <p class="text-xs text-slate-500">
        Total nodes settled: {{ store.forwardVisited.length + store.backwardVisited.length }}
        (vs. {{ store.graph.nodes.length }} in a single-direction search of the full graph)
      </p>
    </div>

    <div v-else-if="store.activeAlgo === 'matrix'" class="rounded-lg bg-cyan-50 border border-cyan-200 p-3 space-y-2">
      <p class="text-xs font-semibold text-cyan-700 uppercase tracking-wide">Matrix Method (Floyd-Warshall)</p>
      <p class="text-sm text-slate-700">
        Path {{ store.source }}→{{ store.target }}:
        <span class="font-bold text-cyan-700">
          <template v-if="store.path.length">{{ store.path.join(' → ') }}</template>
          <template v-else>—</template>
        </span>
      </p>
      <p class="text-sm text-slate-700">
        Distance: <span class="font-bold text-cyan-700">{{ store.pathWeight > 0 ? store.pathWeight : '—' }}</span>
      </p>
      <div v-if="store.matrixNodeIds.length" class="pt-1 border-t border-cyan-100 overflow-x-auto">
        <p class="text-xs font-semibold text-cyan-700 mb-1">All-pairs distance matrix</p>
        <table class="text-[10px] font-mono border-collapse">
          <thead>
            <tr>
              <th class="px-1.5 py-0.5"></th>
              <th v-for="id in store.matrixNodeIds" :key="id" class="px-1.5 py-0.5 text-slate-500">{{ id }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, i) in store.matrix" :key="i">
              <td class="px-1.5 py-0.5 font-bold text-slate-500">{{ store.matrixNodeIds[i] }}</td>
              <td
                v-for="(val, j) in row"
                :key="j"
                class="px-1.5 py-0.5 text-center"
                :class="i === j ? 'text-slate-300' : 'text-slate-700'"
              >
                {{ val === Infinity ? '∞' : val }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-else class="rounded-lg bg-slate-50 border border-slate-200 p-3 text-sm text-slate-400 text-center">
      Run an algorithm to see results
    </div>

    <div class="text-xs text-slate-500 space-y-1 border-t pt-3">
      <p class="font-semibold text-slate-600">Why two methods?</p>
      <p>
        <em>Parallel Dijkstra</em> speeds up a single source→target query by searching from both
        ends at once. <em>The matrix method</em> solves every pair of nodes in one pass — useful
        when you need many shortest paths, not just one.
      </p>
    </div>
  </div>
</template>
