<template>
  <div
    v-if="selectedNode"
    :class="[
      'fixed inset-y-0 right-0 w-full sm:w-[28rem] md:w-[36rem] side-panel h-full flex flex-col z-50 overflow-hidden',
      isVisible ? 'animate-slide-in' : 'animate-slide-out',
    ]"
  >
    <!-- Close button -->
    <div class="flex justify-end pr-3 pt-3">
      <button
        @click="handleClose"
        class="p-2 rounded-lg transition-colors"
        style="color: var(--text-faint)"
        @mouseenter="($event.target as HTMLElement).style.color = 'var(--accent-gold)'"
        @mouseleave="($event.target as HTMLElement).style.color = 'var(--text-faint)'"
      >
        <UIcon name="i-heroicons-x-mark" class="w-5 h-5" />
      </button>
    </div>

    <div class="flex-1 overflow-y-auto px-5 sm:px-7 pb-8">
      <template v-if="selectedNode">
        <!-- Node type -->
        <span
          class="font-body text-xs font-medium uppercase tracking-widest"
          :style="{ color: nodeTypeColor }"
        >
          {{ nodeTypeLabel }}
        </span>

        <!-- Title -->
        <h2 class="font-display text-3xl font-semibold mt-2 mb-3" style="color: var(--text-warm)">
          {{ selectedNode.label }}
        </h2>

        <!-- Description -->
        <p class="font-body text-base leading-relaxed mb-5" style="color: var(--text-muted)">
          {{ selectedNode.description }}
        </p>

        <!-- ═══ ROOT NODE ═══ -->
        <template v-if="selectedNode.id === 'root'">
          <div class="space-y-8">
            <!-- Framework credences -->
            <div v-if="selectedNode.frameworkCredences" class="space-y-4">
              <h3 class="font-display text-xl font-semibold" style="color: var(--text-warm)">
                Ethical Theory Credences
              </h3>
              <div class="space-y-3">
                <div
                  v-for="(credence, name) in selectedNode.frameworkCredences"
                  :key="name"
                  class="space-y-1"
                >
                  <div class="flex justify-between items-center">
                    <span class="font-body text-base font-medium" :style="{ color: getFrameworkHex(name as string) }">
                      {{ formatFrameworkName(name as string) }}
                    </span>
                    <span class="font-body text-sm" style="color: var(--text-faint)">{{ credence }}%</span>
                  </div>
                  <div class="h-2 rounded-full overflow-hidden" style="background: var(--border-warm)">
                    <div
                      class="h-full rounded-full transition-all duration-700 ease-out"
                      :style="{ width: credence + '%', background: getFrameworkHex(name as string) }"
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- Choices -->
            <div class="space-y-4">
              <h3 class="font-display text-xl font-semibold" style="color: var(--text-warm)">
                Available Paths
              </h3>
              <div
                v-for="(choice, index) in (selectedNode!.choices as Choice[])"
                :key="index"
                class="side-panel__framework-card"
              >
                <div class="font-body text-base" style="color: var(--text-warm)">{{ choice.text }}</div>
              </div>
            </div>
          </div>
        </template>

        <!-- ═══ DECISION NODE ═══ -->
        <template
          v-else-if="
            selectedNode.id !== 'root' &&
            selectedNode.choices &&
            selectedNode.choices.length > 0
          "
        >
          <div class="space-y-8">
            <div
              v-for="(choice, index) in (selectedNode!.choices as Choice[])"
              :key="index"
              class="space-y-6"
            >
              <div v-if="choice.frameworkWeights" class="space-y-6">
                <!-- Expected choice-worthiness -->
                <div class="flex items-center justify-between px-4 py-3 rounded-lg" style="background: var(--bg-card); border: 1px solid var(--border-warm)">
                  <span class="font-body text-base" style="color: var(--text-muted)">Expected Choice-Worthiness</span>
                  <span
                    class="font-body text-xl font-bold"
                    :style="{ color: getWorthinessHex(choice.expectedChoiceWorthiness) }"
                  >
                    {{ choice.expectedChoiceWorthiness.toFixed(1) }}
                  </span>
                </div>

                <!-- Framework analysis cards -->
                <div class="space-y-3">
                  <h4 class="font-body text-xs font-medium uppercase tracking-widest" style="color: var(--text-faint)">
                    Framework Analysis
                  </h4>

                  <template
                    v-for="(fw, fwName) in choice.frameworkWeights"
                    :key="fwName"
                  >
                  <div
                    v-if="fw"
                    class="side-panel__framework-card"
                    :style="{ borderLeftWidth: '3px', borderLeftColor: getFrameworkHex(fwName as string) }"
                  >
                    <div class="flex justify-between items-center mb-2">
                      <span class="font-body text-base font-semibold" :style="{ color: getFrameworkHex(fwName as string) }">
                        {{ formatFrameworkName(fwName as string) }}
                      </span>
                      <span class="font-body text-sm font-semibold" style="color: var(--text-warm)">
                        {{ fw.choiceWorthiness }}
                      </span>
                    </div>
                    <p class="font-body text-sm leading-relaxed" style="color: var(--text-muted)">
                      {{ fw.explanation }}
                    </p>
                  </div>
                  </template>
                </div>

                <!-- Moral Parliament analysis -->
                <div v-if="choice.moralParliament" class="space-y-3">
                  <h4 class="font-body text-xs font-medium uppercase tracking-widest" style="color: var(--text-faint)">
                    Stakeholder Analysis
                  </h4>

                  <!-- Consensus score -->
                  <div class="flex items-center justify-between px-4 py-3 rounded-lg" style="background: var(--bg-card); border: 1px solid var(--border-warm)">
                    <span class="font-body text-base" style="color: var(--text-muted)">Consensus Score</span>
                    <span
                      class="font-body text-xl font-bold"
                      :style="{ color: getConsensusHex(choice.moralParliament.consensusScore) }"
                    >
                      {{ choice.moralParliament.consensusScore }}/10
                    </span>
                  </div>

                  <!-- Summary -->
                  <p class="font-body text-sm leading-relaxed" style="color: var(--text-muted)">
                    {{ choice.moralParliament.summary }}
                  </p>

                  <!-- Stakeholder votes -->
                  <div class="space-y-2">
                    <div
                      v-for="vote in choice.moralParliament.stakeholderVotes"
                      :key="vote.stakeholder"
                      class="side-panel__framework-card"
                    >
                      <div class="flex justify-between items-center mb-1.5">
                        <span class="font-body text-sm font-medium" style="color: var(--text-warm)">
                          {{ vote.stakeholder }}
                        </span>
                        <span
                          class="font-body text-sm font-semibold"
                          :style="{
                            color: getConsensusHex(vote.support),
                          }"
                        >
                          {{ vote.support }}/10
                        </span>
                      </div>
                      <p class="font-body text-sm italic mb-1" style="color: var(--text-faint)">
                        {{ vote.perspective }}
                      </p>
                      <p class="font-body text-sm leading-relaxed" style="color: var(--text-muted)">
                        {{ vote.reasoning }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Overall analysis -->
              <div v-if="choice.analysis" class="space-y-2">
                <h4 class="font-body text-xs font-medium uppercase tracking-widest" style="color: var(--text-faint)">
                  Overall Analysis
                </h4>
                <p class="font-body text-sm leading-relaxed" style="color: var(--text-muted)">
                  {{ choice.analysis }}
                </p>
              </div>

              <!-- Divider between choices -->
              <div
                v-if="index < (selectedNode!.choices as Choice[]).length - 1"
                class="border-t my-2"
                style="border-color: var(--border-warm)"
              />
            </div>
          </div>
        </template>

        <!-- ═══ OUTCOME NODE ═══ -->
        <template
          v-else-if="selectedNode!.id !== 'root' && selectedNode!.choices?.length === 0 && selectedNode!.ethicalImplications"
        >
          <div class="space-y-4">
            <h3 class="font-display text-xl font-semibold" style="color: var(--text-warm)">
              Ethical Implications
            </h3>
            <div class="side-panel__framework-card">
              <p class="font-body text-base leading-relaxed" style="color: var(--text-muted)">
                {{ selectedNode!.ethicalImplications }}
              </p>
            </div>
          </div>
        </template>
      </template>

      <p v-else class="font-body text-center mt-8" style="color: var(--text-faint)">
        Select a node to view details
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Choice, DecisionNode as SelectedNode } from '~/types'

const emit = defineEmits<{
  close: []
}>()

const { formatFrameworkName, getFrameworkHex, getWorthinessHex, getConsensusHex } = useEthicalScores()

const props = defineProps<{
  selectedNode: SelectedNode | null
}>()

const isVisible = ref(true)

const nodeTypeLabel = computed(() => {
  if (!props.selectedNode) return ''
  if (props.selectedNode.id === 'root') return 'Dilemma'
  if (props.selectedNode.choices?.length === 0) return 'Outcome'
  return 'Decision Point'
})

const nodeTypeColor = computed(() => {
  if (!props.selectedNode) return 'var(--text-faint)'
  if (props.selectedNode.id === 'root') return 'var(--accent-gold)'
  if (props.selectedNode.choices?.length === 0) return 'var(--text-faint)'
  return 'var(--text-muted)'
})

function handleClose() {
  isVisible.value = false
  setTimeout(() => emit('close'), 300)
}

watch(
  () => props.selectedNode,
  () => {
    isVisible.value = true
  }
)
</script>
