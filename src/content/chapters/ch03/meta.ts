import type { ChapterMeta } from '../../types'

// Sections start from the topic list in Lab5.pdf ("Cover at least"). Add more
// if the book has them, but don't rename an id once content uses it.
export const meta: ChapterMeta = {
  id: 'ch03',
  number: 3,
  title: 'Idea to Plan',
  sections: [
    { id: 'artifact-chain', title: 'The artifact chain' },
    { id: 'spec-driven-development', title: 'Spec-driven development' },
    { id: 'adrs', title: 'ADRs' },
    { id: 'mcp', title: 'MCP' },
    { id: 'lethal-trifecta', title: 'The lethal trifecta' },
    { id: 'capability-surfaces', title: 'Capability surfaces' },
    { id: 'agent-friendly-source-control', title: 'Agent-friendly source control' },
    { id: 'committed-plan', title: 'The committed plan' },
  ],
}
