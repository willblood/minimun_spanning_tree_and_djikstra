import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { sampleGraph } from '../data/sampleGraph'
import { parallelDijkstra } from '../algorithms/parallelDijkstra'
import { matrixShortestPath } from '../algorithms/matrixShortestPath'
import type { Graph, AdvancedStep } from '../algorithms/types'

export const useAdvancedStore = defineStore('advanced', () => {
  const graph = ref<Graph>(sampleGraph)
  const source = ref<string>('A')
  const target = ref<string>('H')

  const activeAlgo = ref<'parallel' | 'matrix' | 'none'>('none')
  const steps = ref<AdvancedStep[]>([])
  const currentStepIndex = ref<number>(-1)
  const isPlaying = ref<boolean>(false)
  const animationSpeed = ref<number>(600)
  let intervalId: ReturnType<typeof setInterval> | null = null

  const path = ref<string[]>([])
  const pathWeight = ref<number>(0)
  const forwardVisited = ref<string[]>([])
  const backwardVisited = ref<string[]>([])
  const meetNode = ref<string | null>(null)

  const matrix = ref<number[][]>([])
  const matrixNodeIds = ref<string[]>([])

  const currentStep = computed<AdvancedStep | null>(() =>
    currentStepIndex.value >= 0 ? (steps.value[currentStepIndex.value] ?? null) : null,
  )
  const totalSteps = computed(() => steps.value.length)

  function runParallelDijkstra() {
    resetAnimation()
    const result = parallelDijkstra(graph.value, source.value, target.value)
    path.value = result.path
    pathWeight.value = result.pathWeight
    forwardVisited.value = result.forwardVisited
    backwardVisited.value = result.backwardVisited
    meetNode.value = result.meetNode
    steps.value = result.steps
    activeAlgo.value = 'parallel'
    currentStepIndex.value = -1
  }

  function runMatrixMethod() {
    resetAnimation()
    const result = matrixShortestPath(graph.value, source.value, target.value)
    path.value = result.path
    pathWeight.value = result.pathWeight
    matrix.value = result.matrix
    matrixNodeIds.value = result.nodeIds
    steps.value = result.steps
    activeAlgo.value = 'matrix'
    currentStepIndex.value = -1
  }

  function nextStep() {
    if (currentStepIndex.value < steps.value.length - 1) {
      currentStepIndex.value++
    } else {
      pause()
    }
  }

  function prevStep() {
    if (currentStepIndex.value > 0) currentStepIndex.value--
  }

  function play() {
    if (isPlaying.value) return
    if (currentStepIndex.value >= steps.value.length - 1) return
    isPlaying.value = true
    intervalId = setInterval(nextStep, animationSpeed.value)
  }

  function pause() {
    isPlaying.value = false
    if (intervalId !== null) {
      clearInterval(intervalId)
      intervalId = null
    }
  }

  function resetAnimation() {
    pause()
    currentStepIndex.value = -1
  }

  function reset() {
    pause()
    path.value = []
    pathWeight.value = 0
    forwardVisited.value = []
    backwardVisited.value = []
    meetNode.value = null
    matrix.value = []
    matrixNodeIds.value = []
    steps.value = []
    activeAlgo.value = 'none'
    currentStepIndex.value = -1
  }

  function setSpeed(ms: number) {
    animationSpeed.value = ms
    if (isPlaying.value) {
      pause()
      play()
    }
  }

  return {
    graph,
    source,
    target,
    activeAlgo,
    steps,
    currentStepIndex,
    currentStep,
    totalSteps,
    isPlaying,
    animationSpeed,
    path,
    pathWeight,
    forwardVisited,
    backwardVisited,
    meetNode,
    matrix,
    matrixNodeIds,
    runParallelDijkstra,
    runMatrixMethod,
    nextStep,
    prevStep,
    play,
    pause,
    reset,
    setSpeed,
  }
})
