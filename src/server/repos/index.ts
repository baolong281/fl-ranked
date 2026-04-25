import type { MatchRepository } from "./matchRepository";
import type { ProfileRepository } from "./profileRepository";
import type { PromptRepository } from "./promptRepository";
import type { QueueRepository } from "./queueRepository";
import type { VoteRepository } from "./voteRepository";

export type RepositoryRegistry = {
  profileRepository: ProfileRepository;
  promptRepository: PromptRepository;
  queueRepository: QueueRepository;
  matchRepository: MatchRepository;
  voteRepository: VoteRepository;
};

let repositories: RepositoryRegistry | null = null;

export function configureRepositories(nextRepositories: RepositoryRegistry) {
  repositories = nextRepositories;
}

export function getRepositories() {
  if (!repositories) {
    throw new Error("Repositories have not been configured.");
  }

  return repositories;
}
