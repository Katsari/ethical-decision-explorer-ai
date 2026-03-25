import type { FrameworkCredences } from '~/types'

export function useEthicalScores() {
  const frameworkColors = {
    utilitarianism: 'yellow',
    deontology: 'blue',
    virtueEthics: 'green',
    contractualism: 'purple',
    careEthics: 'pink',
  } as const

  const frameworkHexMap: Record<string, string> = {
    utilitarianism: '#9a7b2d',
    deontology: '#456b8a',
    virtueEthics: '#4d7a4d',
    contractualism: '#6f5294',
    careEthics: '#a05068',
  }

  const getFrameworkColor = (name: keyof FrameworkCredences) =>
    frameworkColors[name] || 'gray'

  const getFrameworkHex = (name: string): string =>
    frameworkHexMap[name] || '#57534e'

  const getChoiceWorthinessColor = (value: number) => {
    if (value >= 500) return 'green'
    if (value >= 0) return 'emerald'
    if (value >= -500) return 'yellow'
    return 'red'
  }

  const getWorthinessHex = (value: number): string => {
    if (value >= 200) return '#2d7a2d'
    if (value >= 0) return '#9a7b2d'
    if (value >= -300) return '#b06820'
    return '#b83b3b'
  }

  const getConsensusColor = (value: number) => {
    if (value >= 8) return 'green'
    if (value >= 6) return 'emerald'
    if (value >= 4) return 'yellow'
    return 'red'
  }

  const getConsensusHex = (value: number): string => {
    if (value >= 7) return '#2d7a2d'
    if (value >= 5) return '#9a7b2d'
    if (value >= 3) return '#b06820'
    return '#b83b3b'
  }

  const formatFrameworkName = (name: keyof typeof frameworkColors): string => {
    const nameMap = {
      utilitarianism: 'Utilitarianism',
      deontology: 'Deontology',
      virtueEthics: 'Virtue Ethics',
      contractualism: 'Contractualism',
      careEthics: 'Care Ethics',
    }
    return nameMap[name] || name
  }

  return {
    frameworkHexMap,
    getFrameworkColor,
    getFrameworkHex,
    formatFrameworkName,
    getChoiceWorthinessColor,
    getWorthinessHex,
    getConsensusColor,
    getConsensusHex,
  }
}
