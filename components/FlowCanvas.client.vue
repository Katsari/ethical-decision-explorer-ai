<template>
  <VueFlow
    :nodes="nodes"
    :edges="edges"
    :node-types="nodeTypes"
    :min-zoom="0.1"
    :max-zoom="4"
    :default-edge-options="{
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#c4a44e', strokeWidth: 2 },
      labelStyle: { fontSize: 11, fontFamily: 'Outfit, system-ui, sans-serif' },
    }"
    @node-click="onNodeClick"
    @pane-click="onPaneClick"
    class="w-full h-full"
    style="background: var(--bg-deep)"
  >
    <Background :gap="20" :size="1.5" pattern-color="#c4c0bb" />
    <Controls />
  </VueFlow>
</template>

<script setup lang="ts">
import { Background } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'
import {
  useVueFlow,
  VueFlow,
  type Edge,
  type MouseTouchEvent,
} from '@vue-flow/core'
import type { Component } from 'vue'
import { markRaw } from 'vue'
import DecisionNode from './DecisionNode.vue'
import type { DecisionNode as Node } from '~/types'

const { onInit, fitView, onNodesChange } = useVueFlow()

const props = defineProps<{
  nodes: Node[]
  edges: Edge[]
}>()

const emit = defineEmits<{
  'node-click': [event: MouseTouchEvent, node: Node]
  'pane-click': [event: MouseTouchEvent]
}>()

const nodeTypes: Record<string, Component> = {
  decision: markRaw(DecisionNode),
}

const fitViewOptions = computed(() => ({
  padding: window.innerWidth < 768 ? 0.3 : 0.15,
}))

onInit(() => {
  fitView(fitViewOptions.value)
})

onNodesChange((changes) => {
  if (changes.length > 2) {
    fitView(fitViewOptions.value)
  }
})

const onNodeClick = ({
  event,
  node,
}: {
  event: MouseTouchEvent
  node: Node
}) => {
  emit('node-click', event, node)
}

const onPaneClick = (event: MouseTouchEvent) => {
  emit('pane-click', event)
}
</script>
