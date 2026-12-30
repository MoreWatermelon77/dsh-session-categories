import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  CategoryStateStore,
  MAX_NAME_LENGTH,
  STATE_VERSION,
  cleanName,
  emptyState,
  normalizeState,
} from '../lib/core.js'

const pluginDir = fileURLToPath(new URL('..', import.meta.url))
const projectRoot = resolve(pluginDir, '..', '..')
const scratchRoot = join(projectRoot, '.tmp')

async function makeStateDir(t) {
  await mkdir(scratchRoot, { recursive: true })
  const dir = await mkdtemp(join(scratchRoot, 'category-core-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  return dir
}

test('emptyState returns a fresh canonical state', () => {
  const first = emptyState()
  const second = emptyState()
  assert.deepEqual(first, {
    version: STATE_VERSION,
    workspaceCategories: [],
    sessionCategories: {},
  })
  assert.notEqual(first, second)
  assert.notEqual(first.workspaceCategories, second.workspaceCategories)
  assert.notEqual(first.sessionCategories, second.sessionCategories)
})

test('cleanName trims, collapses whitespace, strips control characters, and bounds length', () => {
  assert.equal(cleanName('  前端\t项目\n'), '前端 项目')
  assert.equal(cleanName('  a\u0000b\u007fc  '), 'a b c')
  assert.equal(cleanName('x'.repeat(100)), 'x'.repeat(MAX_NAME_LENGTH))
  assert.equal(cleanName('   '), null)
  assert.equal(cleanName(123), null)
})

test('normalizeState accepts valid state and enforces one membership per scope', () => {
  const input = {
    version: 99,
    workspaceCategories: [
      { id: 'wc-1', name: ' 工作 ', workspaceIds: ['ws-a', 'ws-b', 'ws-a', ''], collapsed: true, createdAt: 123.9 },
      { id: 'wc-2', name: '学习', workspaceIds: ['ws-b', 'ws-c'], collapsed: false, createdAt: -5 },
      { id: 'wc-1', name: '重复 ID', workspaceIds: ['ws-z'] },
      { id: 'bad id', name: '非法 ID', workspaceIds: ['ws-z'] },
      { id: 'wc-3', name: '   ', workspaceIds: ['ws-z'] },
      'not an object',
    ],
    sessionCategories: {
      'ws-a': [
        { id: 'sc-1', name: '调试', sessionIds: ['s1', 's2', 's1'], collapsed: true, createdAt: 10 },
        { id: 'sc-2', name: '设计', sessionIds: ['s2', 's3'] },
        { id: 'sc-1', name: '重复 ID', sessionIds: ['s4'] },
      ],
      'ws-b': [
        { id: 'sc-1', name: '可以复用 ID', sessionIds: ['s2'] },
      ],
      '   ': [{ id: 'sc-9', name: '无效工作区', sessionIds: [] }],
      'ws-c': 'not an array',
    },
  }

  const state = normalizeState(input)
  assert.equal(state.version, 1)
  assert.deepEqual(state.workspaceCategories, [
    { id: 'wc-1', name: '工作', workspaceIds: ['ws-a', 'ws-b'], collapsed: true, createdAt: 123 },
    { id: 'wc-2', name: '学习', workspaceIds: ['ws-c'], collapsed: false, createdAt: 0 },
  ])
  assert.deepEqual(state.sessionCategories, {
    'ws-a': [
      { id: 'sc-1', name: '调试', sessionIds: ['s1', 's2'], collapsed: true, createdAt: 10 },
      { id: 'sc-2', name: '设计', sessionIds: ['s3'], collapsed: false, createdAt: 0 },
    ],
    'ws-b': [
      { id: 'sc-1', name: '可以复用 ID', sessionIds: ['s2'], collapsed: false, createdAt: 0 },
    ],
  })
})

test('normalizeState handles arbitrary garbage without throwing', () => {
  for (const raw of [null, undefined, 42, 'x', [], { workspaceCategories: 'x', sessionCategories: [] }]) {
    assert.deepEqual(normalizeState(raw), emptyState())
  }
})

test('CategoryStateStore reads empty state, persists atomically, and increments revisions', async (t) => {
  const dir = await makeStateDir(t)
  const store = new CategoryStateStore(dir)
  assert.deepEqual(await store.getState(), { state: emptyState(), revision: 0 })

  const next = {
    version: 1,
    workspaceCategories: [
      { id: 'wc-1', name: '项目', workspaceIds: ['ws-1', 'ws-2'], collapsed: false, createdAt: 1 },
    ],
    sessionCategories: {
      'ws-1': [
        { id: 'sc-1', name: '排查', sessionIds: ['s-1'], collapsed: true, createdAt: 2 },
      ],
    },
  }
  const first = await store.saveState(next, 0)
  assert.equal(first.conflict, false)
  assert.equal(first.revision, 1)
  assert.deepEqual(first.state, next)

  const reopened = new CategoryStateStore(dir)
  assert.deepEqual(await reopened.getState(), { state: next, revision: 1 })

  const envelope = JSON.parse(await readFile(join(dir, 'categories.json'), 'utf8'))
  assert.equal(envelope.version, 1)
  assert.equal(envelope.revision, 1)
  assert.deepEqual(envelope.state, next)
})

test('CategoryStateStore rejects stale revisions without writing', async (t) => {
  const dir = await makeStateDir(t)
  const store = new CategoryStateStore(dir)
  const initial = emptyState()
  initial.workspaceCategories.push({
    id: 'wc-1', name: '初始', workspaceIds: [], collapsed: false, createdAt: 1,
  })
  assert.equal((await store.saveState(initial, 0)).revision, 1)

  const stale = emptyState()
  stale.workspaceCategories.push({
    id: 'wc-2', name: '过期写入', workspaceIds: [], collapsed: false, createdAt: 2,
  })
  const conflict = await store.saveState(stale, 0)
  assert.equal(conflict.conflict, true)
  assert.deepEqual(conflict.current, { state: initial, revision: 1 })

  const after = await store.getState()
  assert.deepEqual(after, { state: initial, revision: 1 })
})

test('CategoryStateStore serializes concurrent writers: only one wins each revision', async (t) => {
  const dir = await makeStateDir(t)
  const store = new CategoryStateStore(dir)
  const left = emptyState()
  left.workspaceCategories.push({ id: 'wc-left', name: '左', workspaceIds: [], collapsed: false, createdAt: 1 })
  const right = emptyState()
  right.workspaceCategories.push({ id: 'wc-right', name: '右', workspaceIds: [], collapsed: false, createdAt: 1 })

  const results = await Promise.all([store.saveState(left, 0), store.saveState(right, 0)])
  assert.equal(results.filter(result => result.conflict === false).length, 1)
  assert.equal(results.filter(result => result.conflict === true).length, 1)

  const winner = results.find(result => result.conflict === false)
  const final = await store.getState()
  assert.equal(final.revision, 1)
  assert.deepEqual(final.state, winner.state)
})

test('CategoryStateStore ignores a corrupt stored file and recovers on the next save', async (t) => {
  const dir = await makeStateDir(t)
  await writeFile(join(dir, 'categories.json'), '{ not valid json', 'utf8')
  const store = new CategoryStateStore(dir)
  assert.deepEqual(await store.getState(), { state: emptyState(), revision: 0 })

  const recovered = await store.saveState({
    version: 1,
    workspaceCategories: [...emptyState().workspaceCategories],
    sessionCategories: {},
  }, 0)
  assert.equal(recovered.conflict, false)
  assert.equal(recovered.revision, 1)
  assert.deepEqual((await store.getState()).state, emptyState())
})
