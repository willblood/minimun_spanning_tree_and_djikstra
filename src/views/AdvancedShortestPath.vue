<script setup lang="ts">
import AdvancedGraphCanvas from '../components/AdvancedGraphCanvas.vue'
import AdvancedControlPanel from '../components/AdvancedControlPanel.vue'
import AdvancedStepPlayer from '../components/AdvancedStepPlayer.vue'
import AdvancedResultPanel from '../components/AdvancedResultPanel.vue'
</script>

<template>
  <div class="flex-1 flex flex-col min-h-0">
    <main class="flex-1 max-w-7xl mx-auto w-full p-4 flex gap-4" style="min-height: 0;">
      <div class="flex-1 min-h-[540px]"><AdvancedGraphCanvas /></div>
      <div class="w-80 shrink-0 flex flex-col gap-4 overflow-y-auto">
        <AdvancedControlPanel />
        <AdvancedStepPlayer />
        <AdvancedResultPanel />
      </div>
    </main>
  </div>
</template>
