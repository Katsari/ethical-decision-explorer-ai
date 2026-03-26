const SYSTEM_INSTRUCTION = `You are a moral philosopher specializing in decision-making under normative uncertainty. You combine rigorous analytical reasoning with practical ethical judgment. Your methodology draws on MacAskill, Bykvist, and Ord's framework for moral uncertainty (2020), stakeholder analysis from applied ethics, and the Markkula Center's ethical decision-making process.

When analyzing ethical dilemmas, you:
1. Identify the morally relevant features before jumping to conclusions
2. Consider each ethical framework on its own terms, applying its internal logic faithfully rather than caricaturing it
3. Calibrate credences based on which frameworks are most relevant to the specific type of dilemma
4. Assign choice-worthiness scores that reflect genuine tension: most real dilemmas involve tradeoffs where a choice scores well on some frameworks and poorly on others
5. Select diverse stakeholders who represent genuinely different value commitments and social positions, especially including perspectives that are easily overlooked
6. Produce analysis that a professional ethicist would find substantive, not generic`

const GEMINI_PROMPT = `Analyze the following ethical dilemma using a structured decision tree that combines Expected Choice-Worthiness analysis with Stakeholder Deliberation.

Before generating the JSON output, reason carefully through these steps internally:

## Step 1: Dilemma Analysis
- What are the core moral tensions? Which values are in conflict?
- What type of dilemma is this? (life-or-death, resource allocation, rights conflict, loyalty conflict, institutional, interpersonal, etc.)
- What morally relevant features distinguish the available choices?

## Step 2: Framework Credence Calibration
Assign credences (summing to 100%) based on how relevant each framework is to THIS specific dilemma:
- Utilitarianism (welfare consequentialism): Most relevant when outcomes differ significantly in aggregate welfare, when quantifiable harms/benefits are at stake
- Deontology (Kantian duty-based ethics): Most relevant when rights, consent, dignity, or using people as mere means are at issue
- Virtue Ethics (Aristotelian character-based ethics): Most relevant when the dilemma involves character formation, role models, or what kind of person/institution one becomes through the choice
- Contractualism (Scanlonian reasonable rejectability): Most relevant when fairness between parties, reasonable agreement, or what rules everyone could accept are at stake
- Care Ethics (relational ethics of care): Most relevant when relationships, dependency, vulnerability, or caring responsibilities are central

Do NOT default to giving utilitarianism the highest credence. Calibrate based on the dilemma's nature. For example, a family caregiving dilemma should weight care ethics heavily; a policy dilemma affecting millions should weight utilitarianism and contractualism.

## Step 3: Choice-Worthiness Scoring
For each choice under each framework, score from -100 to 100:
- Scores near 0 mean the framework finds the choice roughly neutral
- Scores of +/-20 to 40 indicate mild alignment/misalignment
- Scores of +/-40 to 70 indicate significant alignment/misalignment
- Scores of +/-70 to 100 indicate strong or near-absolute alignment/misalignment
- Most scores should fall in the +/-20 to 70 range. Scores near +/-100 are reserved for clear-cut cases under that specific framework

For each score, explain the specific moral reasoning, not just "this maximizes welfare" but HOW and WHY, referencing specific features of the dilemma. Name the relevant moral principles, duties, or virtues at stake.

Calculate Expected Choice-Worthiness: Sum(framework_credence * choice_worthiness) / 100

## Step 4: Stakeholder Deliberation
Select 4-6 stakeholders who represent genuinely diverse perspectives. You MUST include:
- At least one directly affected party (someone who bears primary consequences)
- At least one person from a vulnerable or marginalized position relevant to the dilemma
- At least one institutional or systemic perspective (policymaker, professional body, community leader)
- At least one perspective that considers long-term or precedent-setting effects
Do NOT use abstract representatives of moral theories as stakeholders (no "Utilitarian Ethicist" or "Deontological Expert"). Use concrete social roles: a nurse, a judge, a community elder, a child welfare advocate, etc.

For each stakeholder:
- Support score (0-10): 0 = strongly opposes, 5 = genuinely ambivalent, 10 = strongly supports
- Their reasoning must reflect their specific lived experience and social position, not just an abstract ethical argument

Consensus score: Rate the degree of genuine agreement (0-10), where low scores indicate deep polarization and high scores indicate broad alignment. This is NOT the average of support scores. It reflects whether stakeholders could reach a workable agreement.

## Step 5: Synthesis
For each decision node's analysis field, synthesize:
- Where the Expected Choice-Worthiness calculation and Stakeholder Deliberation agree or diverge
- What the key moral tradeoff is in concrete terms
- What a reflective moral agent should weigh most heavily given the dilemma's specific features

# Tree Structure Requirements

1. Root node (id: "root"):
   - label: concise dilemma title
   - description: 2-3 sentence dilemma description identifying the core moral tension
   - frameworkCredences: calibrated as described above (must sum to 100)
   - choices: each linking to a decision node (frameworkWeights: null, analysis: null, expectedChoiceWorthiness: 0, moralParliament: null)

2. Decision nodes (at least 2):
   - Each has exactly one choice with full ethical analysis
   - That choice includes: frameworkWeights (all 5 frameworks with choiceWorthiness and explanation), expectedChoiceWorthiness (calculated from credences), moralParliament (stakeholderVotes, consensusScore, summary), and analysis (synthesis text)

3. Consequence nodes:
   - Show final outcomes with ethicalImplications text describing concrete consequences and their moral significance
   - Empty choices array

4. Max depth: 4 levels. All nodes must be connected via edges.

# Output Format
Return ONLY valid JSON matching this structure (no markdown, no commentary):
{
  "nodes": [DecisionNode, ...],
  "edges": [{"source": "id", "target": "id", "label": "text"}, ...]
}

Where DecisionNode has: id, label, description, choices[], ethicalImplications? (for consequence nodes), frameworkCredences? (for root only)
Where Choice has: text, targetNodeId, frameworkWeights (FrameworkWeights | null), analysis (string | null), expectedChoiceWorthiness (number), moralParliament (MoralParliamentResult | null)
Where FrameworkWeights has keys: utilitarianism, deontology, virtueEthics, contractualism, careEthics, each with {choiceWorthiness: number (-100 to 100), explanation: string}
Where MoralParliamentResult has: stakeholderVotes [{stakeholder, perspective, support (0-10), reasoning}], consensusScore (0-10), summary

# Critical Rules
- Framework credences MUST sum to exactly 100
- Choice-worthiness scores MUST be between -100 and 100
- Support and consensus scores MUST be between 0 and 10
- expectedChoiceWorthiness MUST equal Sum(credence * choiceWorthiness) / 100
- Root node choices MUST have frameworkWeights: null, analysis: null, moralParliament: null
- Every node id referenced in a choice's targetNodeId MUST exist in the nodes array
- Every edge must connect existing nodes
- Decision nodes must have exactly one choice`

import type {
  Choice,
  DecisionNode,
  FrameworkCredences,
  FrameworkWeights,
  GeminiResponse,
  MoralParliamentResult,
} from '~/types'

export const validateResponse = (response: GeminiResponse) => {
  // Validate root node exists and has framework credences
  const rootNode = response.nodes.find((node) => node.id === 'root')
  if (!rootNode) {
    throw new Error('Root node missing')
  }
  if (!rootNode.frameworkCredences) {
    throw new Error('Framework credences missing in root node')
  }
  validateFrameworkCredences(rootNode.frameworkCredences, 'root')

  // Verify framework weights and moral parliament for non-root nodes with choices
  response.nodes.forEach((node) => {
    if (node.id !== 'root' && node.choices.length > 0) {
      node.choices.forEach((choice) => {
        // Validate framework weights
        if (choice.frameworkWeights) {
          validateFrameworkWeights(choice.frameworkWeights, node.id)
        } else {
          throw new Error(
            `Missing framework weights in decision node ${node.id}`
          )
        }

        // Validate moral parliament if present
        if (choice.moralParliament) {
          validateMoralParliament(choice.moralParliament, node.id)
        }

        // Validate expected choice-worthiness
        validateExpectedChoiceWorthiness(choice, node.id, rootNode)
      })
    }
  })
}

const validateFrameworkCredences = (
  credences: FrameworkCredences,
  nodeId: string
) => {
  const frameworks = [
    'utilitarianism',
    'deontology',
    'virtueEthics',
    'contractualism',
    'careEthics',
  ] as const

  // Validate each framework has a credence value
  frameworks.forEach((framework) => {
    const credence = credences[framework]
    if (typeof credence !== 'number') {
      throw new Error(`Missing ${framework} credence in node ${nodeId}`)
    }

    if (credence < 0 || credence > 100) {
      throw new Error(`Invalid credence for ${framework} in node ${nodeId}`)
    }
  })

  // Validate credences sum to 100
  const totalCredence = frameworks.reduce((sum, framework) => {
    return sum + credences[framework]
  }, 0)

  if (Math.abs(totalCredence - 100) > 0.01) {
    // Allow small floating point errors
    throw new Error(
      `Framework credences must sum to 100 in node ${nodeId}, got ${totalCredence}`
    )
  }
}

const validateFrameworkWeights = (
  weights: FrameworkWeights,
  nodeId: string
) => {
  const frameworks = [
    'utilitarianism',
    'deontology',
    'virtueEthics',
    'contractualism',
    'careEthics',
  ] as const

  // Validate each framework has proper structure
  frameworks.forEach((framework) => {
    const analysis = weights[framework]
    if (!analysis) {
      throw new Error(`Missing ${framework} analysis in node ${nodeId}`)
    }

    if (
      typeof analysis.choiceWorthiness !== 'number' ||
      analysis.choiceWorthiness < -100 ||
      analysis.choiceWorthiness > 100
    ) {
      throw new Error(
        `Invalid choiceWorthiness for ${framework} in node ${nodeId}`
      )
    }

    if (!analysis.explanation) {
      throw new Error(`Missing explanation for ${framework} in node ${nodeId}`)
    }
  })
}

const validateMoralParliament = (
  parliament: MoralParliamentResult,
  nodeId: string
) => {
  if (
    !Array.isArray(parliament.stakeholderVotes) ||
    parliament.stakeholderVotes.length === 0
  ) {
    throw new Error(`Missing stakeholder votes in node ${nodeId}`)
  }

  parliament.stakeholderVotes.forEach((vote) => {
    if (!vote.stakeholder || !vote.perspective || !vote.reasoning) {
      throw new Error(`Invalid stakeholder vote in node ${nodeId}`)
    }
    if (
      typeof vote.support !== 'number' ||
      vote.support < 0 ||
      vote.support > 10
    ) {
      throw new Error(
        `Invalid support score in stakeholder vote for node ${nodeId}`
      )
    }
  })

  if (
    typeof parliament.consensusScore !== 'number' ||
    parliament.consensusScore < 0 ||
    parliament.consensusScore > 10
  ) {
    throw new Error(`Invalid consensus score in node ${nodeId}`)
  }

  if (!parliament.summary) {
    throw new Error(`Missing moral parliament summary in node ${nodeId}`)
  }
}

const validateExpectedChoiceWorthiness = (
  choice: Choice,
  nodeId: string,
  rootNode: DecisionNode
) => {
  if (choice.expectedChoiceWorthiness === undefined) {
    throw new Error(
      `Missing expected choice-worthiness score in node ${nodeId}`
    )
  }

  if (typeof choice.expectedChoiceWorthiness !== 'number') {
    throw new Error(
      `Invalid expected choice-worthiness score in node ${nodeId}`
    )
  }

  // Validate that the score matches the calculation from framework weights
  if (choice.frameworkWeights) {
    const calculated = calculateExpectedChoiceWorthiness(
      choice.frameworkWeights,
      rootNode
    )
    if (Math.abs(calculated - choice.expectedChoiceWorthiness) > 0.01) {
      // Allow small floating point errors
      throw new Error(
        `Expected choice-worthiness score doesn't match framework calculations in node ${nodeId}`
      )
    }
  }
}

const calculateExpectedChoiceWorthiness = (
  weights: FrameworkWeights,
  rootNode: DecisionNode
): number => {
  const frameworks = [
    'utilitarianism',
    'deontology',
    'virtueEthics',
    'careEthics',
    'contractualism',
  ] as const

  return frameworks.reduce((sum, framework) => {
    const analysis = weights[framework]
    const credence = rootNode.frameworkCredences?.[framework] || 0
    return sum + (credence * analysis.choiceWorthiness) / 100
  }, 0)
}

export const generateDecisionTree = async (
  question: string,
  apiKey: string
): Promise<GeminiResponse> => {
  if (!apiKey) {
    throw new Error('API key is required')
  }

  const modelName = 'gemini-3-flash-preview'

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `${GEMINI_PROMPT}\n\nCurrent Dilemma:\n${question}`,
              },
            ],
          },
        ],
        systemInstruction: {
          parts: {
            text: SYSTEM_INSTRUCTION,
          },
        },
        generationConfig: {
          temperature: 1.0,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 16384,
        },
      }),
    }
  )

  if (!response.ok) {
    throw new Error('Failed to generate decision tree')
  }

  const data = await response.json()
  try {
    const textContent = data.candidates[0].content.parts[0].text
    const jsonMatch = textContent.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsedResponse = JSON.parse(jsonMatch[0])
      return parsedResponse
    }
    throw new Error('Invalid response format')
  } catch (error) {
    console.error('Error parsing Gemini response:', error)
    throw new Error('Failed to parse decision tree data')
  }
}
