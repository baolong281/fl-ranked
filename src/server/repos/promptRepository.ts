import type { MatchPrompt } from '~/features/prompts/types'

export interface PromptRepository {
  getById(id: string): Promise<MatchPrompt | null>
  getActivePromptForNewMatch(): Promise<MatchPrompt | null>
}
