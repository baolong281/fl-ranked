import { DrizzleMatchRepository } from './matchRepository'
import { DrizzleProfileRepository } from './profileRepository'
import { DrizzlePromptRepository } from './promptRepository'
import { DrizzleQueueRepository } from './queueRepository'
import { DrizzleVoteRepository } from './voteRepository'

export function createDrizzleRepositories() {
  return {
    profileRepository: new DrizzleProfileRepository(),
    promptRepository: new DrizzlePromptRepository(),
    queueRepository: new DrizzleQueueRepository(),
    matchRepository: new DrizzleMatchRepository(),
    voteRepository: new DrizzleVoteRepository(),
  }
}
