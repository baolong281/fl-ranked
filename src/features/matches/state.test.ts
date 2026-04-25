import test from 'node:test'
import assert from 'node:assert/strict'
import { pickFifoPair, selectLatestArtifacts } from './state.ts'

test('pickFifoPair chooses the two oldest queue entries', () => {
  const pair = pickFifoPair([
    { id: 'b', userId: '2', queuedAt: '2026-04-17T10:01:00.000Z', status: 'queued' },
    { id: 'a', userId: '1', queuedAt: '2026-04-17T10:00:00.000Z', status: 'queued' },
    { id: 'c', userId: '3', queuedAt: '2026-04-17T10:02:00.000Z', status: 'queued' },
  ])

  assert.deepEqual(
    pair?.map((entry) => entry.id),
    ['a', 'b'],
  )
})

test('selectLatestArtifacts keeps only the newest artifact per participant', () => {
  const latest = selectLatestArtifacts([
    {
      id: 'old',
      matchId: 'm1',
      participantId: 'p1',
      externalUrl: 'https://example.com/old',
      storageKey: null,
      title: 'Old',
      submittedAt: '2026-04-17T10:00:00.000Z',
    },
    {
      id: 'new',
      matchId: 'm1',
      participantId: 'p1',
      externalUrl: 'https://example.com/new',
      storageKey: null,
      title: 'New',
      submittedAt: '2026-04-17T10:05:00.000Z',
    },
  ])

  assert.equal(latest.p1?.id, 'new')
})
