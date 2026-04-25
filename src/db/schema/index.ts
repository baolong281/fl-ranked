import { relations } from 'drizzle-orm'
import { beatArtifacts, matchParticipants, matches } from './matches'
import { profiles } from './profiles'
import { prompts } from './prompts'
import { matchVotes } from './votes'

export * from './matches'
export * from './profiles'
export * from './prompts'
export * from './queue'
export * from './votes'

export const profilesRelations = relations(profiles, () => ({}))

export const promptsRelations = relations(prompts, ({ many }) => ({
  matches: many(matches),
}))

export const matchesRelations = relations(matches, ({ one, many }) => ({
  prompt: one(prompts, {
    fields: [matches.promptId],
    references: [prompts.id],
  }),
  participants: many(matchParticipants),
  artifacts: many(beatArtifacts),
  votes: many(matchVotes),
}))

export const matchParticipantsRelations = relations(
  matchParticipants,
  ({ one, many }) => ({
    match: one(matches, {
      fields: [matchParticipants.matchId],
      references: [matches.id],
    }),
    artifact: one(beatArtifacts, {
      fields: [matchParticipants.id],
      references: [beatArtifacts.participantId],
    }),
    votesReceived: many(matchVotes),
  }),
)

export const beatArtifactsRelations = relations(beatArtifacts, ({ one }) => ({
  match: one(matches, {
    fields: [beatArtifacts.matchId],
    references: [matches.id],
  }),
  participant: one(matchParticipants, {
    fields: [beatArtifacts.participantId],
    references: [matchParticipants.id],
  }),
}))

export const matchVotesRelations = relations(matchVotes, ({ one }) => ({
  match: one(matches, {
    fields: [matchVotes.matchId],
    references: [matches.id],
  }),
  votedForParticipant: one(matchParticipants, {
    fields: [matchVotes.votedForParticipantId],
    references: [matchParticipants.id],
  }),
}))
