<template>
  <div
    :class="[
      'decision-node',
      selected ? 'decision-node--selected' : '',
    ]"
  >
    <!-- Top accent bar -->
    <div
      :class="[
        data.id === 'root'
          ? 'decision-node__accent--root'
          : isOutcome
            ? 'decision-node__accent--outcome'
            : 'decision-node__accent',
      ]"
    />

    <div class="w-[420px] p-4">
      <!-- Node type label -->
      <div class="flex items-center gap-2 mb-2">
        <span
          class="font-body text-[11px] font-medium uppercase tracking-widest"
          :style="{ color: nodeTypeColor }"
        >
          {{ nodeTypeLabel }}
        </span>
      </div>

      <!-- Title -->
      <h3 class="font-display text-xl font-semibold mb-1.5" style="color: var(--text-warm)">
        {{ data.label }}
      </h3>

      <!-- Description -->
      <p class="font-body text-sm leading-relaxed mb-2" style="color: var(--text-muted)">
        {{ data.description }}
      </p>

      <!-- Root node: framework credences + choices -->
      <template v-if="data.id === 'root' && data.choices">
        <div class="space-y-4">
          <!-- Framework credences as horizontal bars -->
          <div v-if="data.frameworkCredences" class="space-y-2">
            <h4 class="font-body text-[11px] font-medium uppercase tracking-widest" style="color: var(--text-faint)">
              Theory Credences
            </h4>
            <div class="space-y-1.5">
              <div
                v-for="(credence, name) in data.frameworkCredences"
                :key="name"
                class="flex items-center gap-2"
              >
                <span class="font-body text-xs w-24 text-right" :style="{ color: getFrameworkHex(name) }">
                  {{ formatFrameworkName(name) }}
                </span>
                <div class="flex-1 h-1.5 rounded-full overflow-hidden" style="background: var(--border-warm)">
                  <div
                    class="h-full rounded-full transition-all duration-500"
                    :style="{ width: credence + '%', background: getFrameworkHex(name) }"
                  />
                </div>
                <span class="font-body text-[11px] w-8" style="color: var(--text-faint)">
                  {{ credence }}%
                </span>
              </div>
            </div>
          </div>

          <!-- Choices -->
          <div class="space-y-2">
            <h4 class="font-body text-[11px] font-medium uppercase tracking-widest" style="color: var(--text-faint)">
              Available Paths
            </h4>
            <div
              v-for="(choice, idx) in data.choices"
              :key="choice.text"
              class="py-2"
              :class="{ 'border-t': idx > 0 }"
              :style="idx > 0 ? 'border-color: var(--border-warm)' : ''"
            >
              <div class="font-body text-sm" style="color: var(--text-warm)">{{ choice.text }}</div>
            </div>
          </div>
        </div>
      </template>

      <!-- Decision node with choices -->
      <template v-else-if="data.choices && data.choices.length > 0">
        <div class="space-y-3">
          <div
            v-for="(choice, idx) in data.choices"
            :key="choice.text"
            class="space-y-3 pt-3"
            :class="{ 'border-t': idx > 0 }"
            :style="idx > 0 ? 'border-color: var(--border-warm)' : ''"
          >
            <template v-if="choice.frameworkWeights && data.id !== 'root'">
              <div class="space-y-3">
                <!-- Expected choice-worthiness -->
                <div class="flex items-center justify-between">
                  <span class="font-body text-xs font-medium" style="color: var(--text-muted)">
                    Expected Choice-Worthiness
                  </span>
                  <span
                    class="font-body text-base font-bold"
                    :style="{ color: getWorthinessHex(choice.expectedChoiceWorthiness) }"
                  >
                    {{ choice.expectedChoiceWorthiness.toFixed(1) }}
                  </span>
                </div>

                <!-- Mini framework bars -->
                <div class="space-y-1">
                  <div
                    v-for="(fw, name) in choice.frameworkWeights"
                    :key="name"
                    class="flex items-center gap-1.5"
                    :title="fw.explanation"
                  >
                    <span class="font-body text-[11px] w-20 text-right truncate" :style="{ color: getFrameworkHex(name) }">
                      {{ formatFrameworkName(name) }}
                    </span>
                    <div class="flex-1 h-1 rounded-full overflow-hidden" style="background: var(--border-warm)">
                      <div
                        class="h-full rounded-full"
                        :style="{
                          width: normalizeWorthiness(fw.choiceWorthiness) + '%',
                          background: getFrameworkHex(name),
                          opacity: 0.8,
                        }"
                      />
                    </div>
                    <span class="font-body text-[11px] w-8 text-right font-medium" style="color: var(--text-muted)">
                      {{ fw.choiceWorthiness }}
                    </span>
                  </div>
                </div>

                <!-- Consensus score -->
                <div
                  v-if="choice.moralParliament"
                  class="flex items-center justify-between pt-1 border-t"
                  style="border-color: var(--border-warm)"
                >
                  <span class="font-body text-xs font-medium" style="color: var(--text-muted)">
                    Stakeholder Consensus
                  </span>
                  <span
                    class="font-body text-sm font-semibold"
                    :style="{ color: getConsensusHex(choice.moralParliament.consensusScore) }"
                  >
                    {{ choice.moralParliament.consensusScore }}/10
                  </span>
                </div>
              </div>
            </template>
          </div>
        </div>
      </template>

      <!-- Outcome/consequence node -->
      <template v-else-if="isOutcome && data.ethicalImplications">
        <div class="space-y-2">
          <h4 class="font-body text-[11px] font-medium uppercase tracking-widest" style="color: var(--text-faint)">
            Ethical Implications
          </h4>
          <p class="font-body text-xs leading-relaxed" style="color: var(--text-muted)">
            {{ data.ethicalImplications }}
          </p>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { NodeProps } from '@vue-flow/core'
import type { DecisionNode } from '~/types'

const props = defineProps<
  NodeProps & {
    data: DecisionNode
    selected: boolean
  }
>()

const { formatFrameworkName, getFrameworkHex, getWorthinessHex, getConsensusHex } = useEthicalScores()

const isOutcome = computed(
  () => props.data.choices?.length === 0 && props.data.ethicalImplications
)

const nodeTypeLabel = computed(() => {
  if (props.data.id === 'root') return 'Dilemma'
  if (isOutcome.value) return 'Outcome'
  return 'Decision Point'
})

const nodeTypeColor = computed(() => {
  if (props.data.id === 'root') return 'var(--accent-gold)'
  if (isOutcome.value) return 'var(--text-faint)'
  return 'var(--text-muted)'
})

const normalizeWorthiness = (value: number) => {
  // Map from roughly -1000..1000 to 0..100
  return Math.max(5, Math.min(95, ((value + 1000) / 2000) * 100))
}
</script>
