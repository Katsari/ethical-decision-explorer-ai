<template>
  <UModal :model-value="true" @close="emit('close')" :ui="{ width: 'sm:max-w-md', overlay: { background: 'bg-stone-900/50' } }">
    <UCard
      :ui="{
        ring: 'ring-1 ring-stone-200',
        background: 'bg-white',
        divide: 'divide-stone-200',
        header: { padding: 'px-6 py-5' },
        body: { padding: 'px-6 py-5' },
      }"
    >
      <template #header>
        <div class="flex items-center gap-3 mb-3">
          <div
            class="flex items-center justify-center w-10 h-10 rounded-lg"
            style="background: rgba(154, 123, 45, 0.08); border: 1px solid rgba(154, 123, 45, 0.12)"
          >
            <UIcon name="i-heroicons-key" class="w-5 h-5" style="color: var(--accent-gold)" />
          </div>
          <h3 class="font-display text-xl font-semibold" style="color: var(--text-warm)">
            Gemini API Key
          </h3>
        </div>
        <p class="font-body text-sm leading-relaxed" style="color: var(--text-muted)">
          Enter your Google Gemini API key to generate ethical decision trees.
          The key is stored <strong style="color: var(--text-warm)">in memory only</strong>
          and cleared when you close the tab.
        </p>
      </template>

      <form @submit="handleSubmit" class="space-y-5">
        <UInput
          v-model="apiKey"
          type="password"
          autocomplete="off"
          placeholder="AIza..."
          size="lg"
          class="font-body"
          :ui="{
            background: 'bg-stone-50',
            ring: 'ring-1 ring-stone-200 focus:ring-amber-500/50',
            placeholder: 'placeholder-stone-400',
            rounded: 'rounded-lg',
          }"
        />

        <p class="font-body text-xs" style="color: var(--text-faint)">
          Don't have a key?
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener"
            class="underline underline-offset-2 transition-colors"
            style="color: var(--accent-gold)"
          >
            Get one free from Google AI Studio
          </a>
        </p>

        <UButton
          type="submit"
          :disabled="!apiKey.trim()"
          block
          size="lg"
          color="primary"
          class="font-body font-medium"
          :ui="{ rounded: 'rounded-lg' }"
        >
          Start Exploring
        </UButton>
      </form>
    </UCard>
  </UModal>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  submit: [apiKey: string]
  close: []
}>()

const apiKey = ref('')

const handleSubmit = (e: Event) => {
  e.preventDefault()
  if (apiKey.value.trim()) {
    emit('submit', apiKey.value.trim())
  }
}
</script>
