<template>
  <div class="h-screen flex flex-col" style="background: var(--bg-deep)">
    <!-- Header (hidden during welcome) -->
    <header v-show="!showWelcome" class="app-header relative z-10">
      <div class="flex flex-col md:flex-row items-center gap-4 py-3 px-5">
        <!-- Logo + Name + GitHub -->
        <div
          class="flex items-center w-full md:w-auto justify-between md:justify-start"
        >
          <div class="flex items-center gap-3">
            <img
              src="/logo.svg"
              alt="Ethical Decision Explorer Logo"
              class="h-9 w-9 drop-shadow-lg"
            />
            <h1 class="font-display text-xl font-semibold tracking-wide" style="color: var(--text-warm)">
              Ethical Decision Explorer
            </h1>
          </div>

          <!-- GitHub icon (mobile) -->
          <a
            href="https://github.com/Katsari/ethical-decision-explorer-ai"
            target="_blank"
            rel="noopener"
            class="transition-colors flex-shrink-0 md:hidden"
            style="color: var(--text-faint)"
            @mouseenter="($event.target as HTMLElement).style.color = 'var(--accent-gold)'"
            @mouseleave="($event.target as HTMLElement).style.color = 'var(--text-faint)'"
          >
            <UIcon name="i-line-md-github-loop" class="h-5 w-5" />
          </a>
        </div>

        <!-- Question Interface -->
        <div class="w-full flex-1 flex items-center gap-5">
          <QuestionInterface
            :is-loading="isLoading"
            @submit="handleQuestionSubmit"
            class="flex-1"
          />

          <!-- API Key indicator -->
          <UTooltip :text="hasApiKey ? 'Gemini API key set. Click to change.' : 'No Gemini API key set'">
            <button
              @click="showApiKeyForm = true"
              class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs flex-shrink-0 transition-all duration-200 border"
              :class="hasApiKey
                ? 'border-amber-300/60 hover:border-amber-400/80'
                : 'border-transparent hover:border-stone-300'"
              :style="hasApiKey
                ? 'color: var(--accent-gold); background: rgba(154, 123, 45, 0.06)'
                : 'color: var(--text-faint); background: transparent'"
            >
              <UIcon name="i-heroicons-key" class="w-4 h-4" />
              <span class="hidden sm:inline font-body">{{ hasApiKey ? 'Key set' : 'No key' }}</span>
            </button>
          </UTooltip>

          <!-- GitHub icon (desktop) -->
          <a
            href="https://github.com/Katsari/ethical-decision-explorer-ai"
            target="_blank"
            rel="noopener"
            class="hidden md:block transition-colors flex-shrink-0"
            style="color: var(--text-faint)"
            @mouseenter="($event.target as HTMLElement).style.color = 'var(--accent-gold)'"
            @mouseleave="($event.target as HTMLElement).style.color = 'var(--text-faint)'"
          >
            <UIcon name="i-line-md-github-loop" class="h-5 w-5" />
          </a>
        </div>
      </div>
    </header>

    <!-- API Key Modal -->
    <ApiKeyForm v-if="showApiKeyForm" @submit="handleApiKeySubmit" @close="showApiKeyForm = false" />

    <div class="flex-1 flex flex-col overflow-hidden">
      <div class="flex-1 overflow-hidden relative">
        <ClientOnly>
          <FlowCanvas
            :nodes="nodes"
            :edges="edges"
            @node-click="handleNodeClick"
            @pane-click="handlePaneClick"
            @update:nodes="nodes = $event"
            @update:edges="edges = $event"
          />
        </ClientOnly>

        <!-- Welcome overlay -->
        <WelcomeState
          :visible="showWelcome"
          :is-loading="isLoading"
          @submit="handleWelcomeSubmit"
          @dismiss="showWelcome = false"
        />

        <SidePanel
          v-if="showSidePanel"
          :selected-node="selectedNode"
          @close="showSidePanel = false"
        />

        <UNotifications />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
useHead({
  link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
})

import { useVueFlow, type Edge, type Node } from '@vue-flow/core'
import { generateDecisionTree } from '~/utils/gemini'
import {
  edges as scenarioEdges,
  nodes as scenarioNodes,
} from '~/data/ethicalScenarios'

const { fitView } = useVueFlow()
const { apiKey, hasApiKey, setApiKey } = useApiKey()

const isLoading = ref(false)
const selectedNode = ref<any>(null)
const showSidePanel = ref(false)
const showApiKeyForm = ref(false)
const pendingQuestion = ref<string | null>(null)
const showWelcome = ref(true)

// Re-center tree when welcome overlay dismisses (header appears, changing canvas size)
watch(showWelcome, (val) => {
  if (!val) {
    nextTick(() => {
      setTimeout(() => fitView({ padding: 0.15 }), 150)
    })
  }
})

// Set initial nodes and edges
const nodes = ref<Node[]>(scenarioNodes)
const edges = ref<Edge[]>(scenarioEdges)

const handleApiKeySubmit = (key: string) => {
  setApiKey(key)
  showApiKeyForm.value = false
  if (pendingQuestion.value) {
    handleQuestionSubmit(pendingQuestion.value)
    pendingQuestion.value = null
  }
}

const handleQuestionSubmit = async (question: string) => {
  showWelcome.value = false

  if (!hasApiKey.value) {
    pendingQuestion.value = question
    showApiKeyForm.value = true
    return
  }

  isLoading.value = true

  useToast().add({
    title: 'Analyzing question',
    description: 'Please wait while we generate the analysis...',
    timeout: 9000,
  })

  try {
    const result = await generateDecisionTree(question, apiKey.value)

    // Create a map to store the level of each node in the tree
    const nodeLevels = new Map()

    // Recursive function to process nodes and assign levels
    const processNode = (nodeId: string, level: number) => {
      nodeLevels.set(nodeId, level)
      const node = result.nodes.find((n) => n.id === nodeId)
      if (node) {
        node.choices?.forEach((choice) => {
          if (!nodeLevels.has(choice.targetNodeId)) {
            processNode(choice.targetNodeId, level + 1)
          }
        })
      }
    }

    processNode('root', 0)

    const levelWidths = new Map()
    nodeLevels.forEach((level, nodeId) => {
      levelWidths.set(level, (levelWidths.get(level) || 0) + 1)
    })

    const levelPositions = new Map()
    const newNodes = result.nodes.map((node) => {
      const level = nodeLevels.get(node.id)
      const width = levelWidths.get(level)
      const position = levelPositions.get(level) || 0
      levelPositions.set(level, position + 1)

      const xOffset = (position - width / 2) * 500
      const yOffset = level * 450

      return {
        id: node.id,
        type: 'decision',
        position: {
          x: xOffset,
          y: yOffset,
        },
        data: {
          id: node.id,
          label: node.label,
          description: node.description,
          frameworkCredences: node.frameworkCredences,
          choices: node.choices,
          ethicalImplications: node.ethicalImplications,
        },
      }
    })

    const newEdges = result.edges.map((edge) => ({
      id: `${edge.source}-${edge.target}`,
      label: edge.label,
      source: edge.source,
      target: edge.target,
    }))

    nodes.value = newNodes
    edges.value = newEdges

    useToast().add({
      title: 'Decision tree generated',
      description: 'Explore the ethical implications by clicking on the nodes.',
      timeout: 8000,
    })
  } catch (error) {
    console.error('Error generating decision tree:', error)
    useToast().add({
      title: 'Error',
      description: 'Failed to generate decision tree. Please try again.',
      color: 'red',
    })
  } finally {
    isLoading.value = false
  }
}

const handleWelcomeSubmit = (question: string) => {
  showWelcome.value = false
  handleQuestionSubmit(question)
}

const handleNodeClick = (_: any, node: any) => {
  selectedNode.value = node.data
  showSidePanel.value = true
}

const handlePaneClick = () => {
  showSidePanel.value = false
}
</script>
