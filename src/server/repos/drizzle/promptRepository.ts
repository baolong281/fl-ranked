import { desc, eq } from 'drizzle-orm'
import { db, prompts } from '~/db'
import type { MatchPrompt } from '~/features/prompts/types'
import type { PromptRepository } from '../promptRepository'

function serializePrompt(row: typeof prompts.$inferSelect): MatchPrompt {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export class DrizzlePromptRepository implements PromptRepository {
  async getById(id: string): Promise<MatchPrompt | null> {
    const rows = await db
      .select()
      .from(prompts)
      .where(eq(prompts.id, id))
      .limit(1)

    return rows[0] ? serializePrompt(rows[0]) : null
  }

  async getActivePromptForNewMatch(): Promise<MatchPrompt | null> {
    const rows = await db
      .select()
      .from(prompts)
      .where(eq(prompts.isActive, true))
      .orderBy(desc(prompts.updatedAt), desc(prompts.createdAt))
      .limit(1)

    return rows[0] ? serializePrompt(rows[0]) : null
  }
}
