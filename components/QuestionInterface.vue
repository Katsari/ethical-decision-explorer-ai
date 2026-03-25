<template>
  <form @submit="handleSubmit">
    <div class="w-full">
      <div class="question-input-wrapper flex items-center gap-3 p-2.5 w-full xl:w-8/12 2xl:w-6/12 mx-auto">
        <UTextarea
          autoresize
          id="question"
          v-model="question"
          placeholder="Pose your ethical dilemma..."
          class="flex-1 no-scrollbar font-body"
          variant="none"
          :rows="1"
          :maxrows="4"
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
          size="md"
        >
          {{ isLoading ? 'Analyzing...' : 'Generate' }}
        </UButton>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
const props = defineProps<{
  isLoading: boolean
}>()

const emit = defineEmits<{
  submit: [question: string]
}>()

const question = ref('')

const handleSubmit = async (e: Event) => {
  e.preventDefault()
  if (question.value.trim()) {
    emit('submit', question.value)
    question.value = ''
  }
}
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
</style>
