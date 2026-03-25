const apiKey = ref('')

export const useApiKey = () => {
  const setApiKey = (key: string) => {
    apiKey.value = key
  }

  const clearApiKey = () => {
    apiKey.value = ''
  }

  return {
    apiKey: readonly(apiKey),
    hasApiKey: computed(() => apiKey.value.trim().length > 0),
    setApiKey,
    clearApiKey,
  }
}
