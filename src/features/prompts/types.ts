import type { PromptRow } from '~/db/schema'
import type { DbToApp } from '../types'

export type MatchPrompt = DbToApp<PromptRow>
