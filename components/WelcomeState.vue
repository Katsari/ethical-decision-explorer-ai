<template>
  <Transition name="welcome">
    <div
      v-if="visible"
      class="absolute inset-0 z-20 flex items-center justify-center px-6"
      style="background: rgba(255, 255, 255, 0.88); backdrop-filter: blur(6px)"
    >
      <div class="max-w-2xl w-full text-center space-y-10">
        <!-- Logo -->
        <div class="flex justify-center">
          <img
            src="/logo.svg"
            alt="Ethical Decision Explorer"
            class="h-20 w-20 drop-shadow-lg animate-fade-in"
          />
        </div>

        <!-- Headline -->
        <div class="space-y-3 animate-slide-up">
          <h1 class="font-display text-4xl md:text-5xl font-semibold tracking-wide" style="color: var(--text-warm)">
            Ethical Decision Explorer
          </h1>
          <p class="font-body text-lg leading-relaxed mx-auto max-w-lg" style="color: var(--text-muted)">
            Pose an ethical dilemma and explore how different moral frameworks reason through it as an interactive decision tree.
          </p>
        </div>

        <!-- Question input -->
        <div class="animate-slide-up" style="animation-delay: 0.1s">
          <form @submit="handleSubmit" class="space-y-4">
            <div class="question-input-wrapper flex items-center gap-3 p-3 w-full mx-auto">
              <UTextarea
                autoresize
                v-model="question"
                placeholder="Should autonomous weapons be allowed in warfare?"
                class="flex-1 no-scrollbar font-body"
                variant="none"
                :rows="1"
                :maxrows="3"
                :padded="false"
                size="xl"
                :ui="{
                  placeholder: 'placeholder-stone-400',
                  base: 'font-body',
                }"
              />
              <UButton
                type="submit"
                :loading="isLoading"
                :disabled="isLoading || !question.trim()"
                class="self-end font-body font-medium rounded-lg"
                size="lg"
              >
                {{ isLoading ? 'Analyzing...' : 'Explore' }}
              </UButton>
            </div>
          </form>
        </div>

        <!-- Explore example -->
        <div class="animate-slide-up" style="animation-delay: 0.2s">
          <button
            @click="$emit('dismiss')"
            class="font-body text-base transition-all duration-200 inline-flex items-center gap-3 group px-5 py-3 rounded-xl border"
            style="color: var(--text-muted); border-color: var(--border-warm-light); background: var(--bg-elevated)"
            @mouseenter="($event.currentTarget as HTMLElement).style.borderColor = 'var(--accent-gold-dim)'; ($event.currentTarget as HTMLElement).style.boxShadow = '0 2px 12px rgba(154, 123, 45, 0.1)'"
            @mouseleave="($event.currentTarget as HTMLElement).style.borderColor = 'var(--border-warm-light)'; ($event.currentTarget as HTMLElement).style.boxShadow = 'none'"
          >
            <span>or explore the example</span>
            <span class="font-display text-lg" style="color: var(--accent-gold)">The Self-Driving Car Dilemma</span>
            <UIcon name="i-heroicons-arrow-right-20-solid" class="w-5 h-5 transition-transform group-hover:translate-x-1" style="color: var(--accent-gold)" />
          </button>
        </div>

        <!-- Framework legend -->
        <div class="animate-slide-up pt-4" style="animation-delay: 0.3s">
          <div class="inline-flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <span class="font-body text-xs uppercase tracking-widest" style="color: var(--text-faint)">
              Five lenses
            </span>
            <div
              v-for="fw in frameworks"
              :key="fw.key"
              class="flex items-center gap-1.5 group relative"
            >
              <span class="w-2 h-2 rounded-full" :style="{ background: fw.color }" />
              <span class="font-body text-xs" :style="{ color: fw.color }">{{ fw.name }}</span>
              <!-- Tooltip on hover -->
              <div
                class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 rounded-lg text-left w-56 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-200 z-10"
                style="background: var(--bg-elevated); border: 1px solid var(--border-warm); box-shadow: 0 8px 32px rgba(0,0,0,0.08)"
              >
                <p class="font-body text-xs font-medium mb-1" :style="{ color: fw.color }">{{ fw.name }}</p>
                <p class="font-body text-[11px] leading-relaxed" style="color: var(--text-muted)">{{ fw.description }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
defineProps<{
  visible: boolean
  isLoading: boolean
}>()

const emit = defineEmits<{
  submit: [question: string]
  dismiss: []
}>()

const question = ref('')

const handleSubmit = (e: Event) => {
  e.preventDefault()
  if (question.value.trim()) {
    emit('submit', question.value)
    question.value = ''
  }
}

const frameworks = [
  {
    key: 'utilitarianism',
    name: 'Utilitarianism',
    color: '#9a7b2d',
    description: 'Maximize overall well-being. The right action produces the greatest good for the greatest number.',
  },
  {
    key: 'deontology',
    name: 'Deontology',
    color: '#456b8a',
    description: 'Follow moral rules and duties regardless of consequences. Some actions are inherently right or wrong.',
  },
  {
    key: 'virtueEthics',
    name: 'Virtue Ethics',
    color: '#4d7a4d',
    description: 'Act as a virtuous person would. Focuses on character traits like courage, compassion, and wisdom.',
  },
  {
    key: 'contractualism',
    name: 'Contractualism',
    color: '#6f5294',
    description: 'Act by principles that no one could reasonably reject. Morality as mutual agreement.',
  },
  {
    key: 'careEthics',
    name: 'Care Ethics',
    color: '#a05068',
    description: 'Prioritize relationships and responsibility to others. Emphasizes empathy, context, and interconnection.',
  },
]
</script>

<style scoped>
.no-scrollbar :deep(textarea) {
  scrollbar-width: none;
  -ms-overflow-style: none;
  font-family: 'Outfit', system-ui, sans-serif;
  color: var(--text-warm);
}

.no-scrollbar :deep(textarea::-webkit-scrollbar) {
  display: none;
}

.welcome-leave-active {
  transition: opacity 0.4s ease;
}
.welcome-leave-to {
  opacity: 0;
}
</style>
