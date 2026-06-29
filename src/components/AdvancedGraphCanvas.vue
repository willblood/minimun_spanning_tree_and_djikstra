<script setup lang="ts">
import { onMounted, onBeforeUnmount, watch, ref } from 'vue'
import cytoscape from 'cytoscape'
import { useAdvancedStore } from '../stores/advancedStore'

const store = useAdvancedStore()
const containerRef = ref<HTMLElement | null>(null)
let cy: cytoscape.Core | null = null

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const baseStyles: any[] = [
  {
    selector: 'node',
    style: {
      'background-color': '#64748b',
      label: 'data(label)',
      color: '#fff',
      'text-valign': 'center',
      'text-halign': 'center',
      'font-size': '14px',
      'font-weight': 'bold',
      width: 44,
      height: 44,
    },
  },
  {
    selector: 'edge',
    style: {
      'line-color': '#94a3b8',
      width: 2,
      label: 'data(weight)',
      'font-size': '11px',
      color: '#334155',
      'text-background-color': '#f8fafc',
      'text-background-opacity': 1,
      'text-background-padding': '2px',
      'curve-style': 'bezier',
    },
  },
  { selector: '.source-node', style: { 'background-color': '#eab308', 'border-width': 3, 'border-color': '#ca8a04' } },
  { selector: '.target-node', style: { 'background-color': '#ef4444', 'border-width': 3, 'border-color': '#b91c1c' } },
  { selector: '.forward-visited', style: { 'background-color': '#f97316' } },
  { selector: '.backward-visited', style: { 'background-color': '#a855f7' } },
  { selector: '.meet-node', style: { 'background-color': '#facc15', 'border-width': 4, 'border-color': '#ca8a04' } },
  { selector: '.forward-candidate', style: { 'line-color': '#fdba74', width: 3, 'line-style': 'dashed' } },
  { selector: '.backward-candidate', style: { 'line-color': '#d8b4fe', width: 3, 'line-style': 'dashed' } },
  { selector: '.forward-edge', style: { 'line-color': '#f97316', width: 4 } },
  { selector: '.backward-edge', style: { 'line-color': '#a855f7', width: 4 } },
  { selector: '.intermediate-node', style: { 'background-color': '#06b6d4', 'border-width': 4, 'border-color': '#0e7490' } },
  { selector: '.path-edge', style: { 'line-color': '#3b82f6', width: 5, 'line-style': 'dashed' } },
  { selector: '.path-node', style: { 'background-color': '#3b82f6', 'border-color': '#1d4ed8', 'border-width': 3 } },
]

function edgeSelector(edgeId: string): string {
  const [a, b] = edgeId.split('-')
  return `edge[source="${a}"][target="${b}"], edge[source="${b}"][target="${a}"]`
}

function clearAlgoStyles() {
  cy?.elements().removeClass(
    'forward-visited backward-visited meet-node forward-candidate backward-candidate ' +
      'forward-edge backward-edge intermediate-node path-edge path-node',
  )
}

function applySourceTarget() {
  if (!cy) return
  cy.nodes().removeClass('source-node target-node')
  cy.$(`#${store.source}`).addClass('source-node')
  cy.$(`#${store.target}`).addClass('target-node')
}

function rebuildStyles(upToIndex: number) {
  if (!cy) return
  clearAlgoStyles()

  for (let i = 0; i <= upToIndex; i++) {
    const step = store.steps[i]
    if (!step) continue

    switch (step.type) {
      case 'forward-visit':
        if (step.nodeId) cy.$(`#${step.nodeId}`).addClass('forward-visited')
        break
      case 'backward-visit':
        if (step.nodeId) cy.$(`#${step.nodeId}`).addClass('backward-visited')
        break
      case 'forward-candidate':
        if (step.edgeId) cy.$(edgeSelector(step.edgeId)).addClass('forward-candidate')
        break
      case 'backward-candidate':
        if (step.edgeId) cy.$(edgeSelector(step.edgeId)).addClass('backward-candidate')
        break
      case 'forward-accepted':
        if (step.edgeId) cy.$(edgeSelector(step.edgeId)).removeClass('forward-candidate').addClass('forward-edge')
        break
      case 'backward-accepted':
        if (step.edgeId) cy.$(edgeSelector(step.edgeId)).removeClass('backward-candidate').addClass('backward-edge')
        break
      case 'meet':
        if (step.nodeId) cy.$(`#${step.nodeId}`).addClass('meet-node')
        break
      case 'intermediate':
        cy.nodes().removeClass('intermediate-node')
        if (step.nodeId) cy.$(`#${step.nodeId}`).addClass('intermediate-node')
        break
      case 'path':
        if (step.edgeId) {
          cy.$(edgeSelector(step.edgeId)).addClass('path-edge')
          const [a, b] = step.edgeId.split('-')
          cy.$(`#${a}, #${b}`).addClass('path-node')
        }
        break
    }
  }
  applySourceTarget()
}

watch(() => [store.source, store.target], applySourceTarget)

watch(
  () => store.currentStepIndex,
  (idx) => {
    if (idx === -1) {
      clearAlgoStyles()
      applySourceTarget()
      return
    }
    rebuildStyles(idx)
  },
)

onMounted(() => {
  if (!containerRef.value) return
  cy = cytoscape({
    container: containerRef.value,
    elements: [
      ...store.graph.nodes.map((n) => ({ data: { id: n.id, label: n.label } })),
      ...store.graph.edges.map((e) => ({
        data: { id: `${e.source}-${e.target}`, source: e.source, target: e.target, weight: e.weight },
      })),
    ],
    style: baseStyles,
    layout: { name: 'cose', animate: false, padding: 40, nodeRepulsion: () => 8000 },
    userZoomingEnabled: true,
    userPanningEnabled: true,
  })
  applySourceTarget()
})

onBeforeUnmount(() => cy?.destroy())
</script>

<template>
  <div ref="containerRef" class="w-full h-full rounded-xl bg-slate-900 shadow-inner" />
</template>
