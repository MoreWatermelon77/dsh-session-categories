import { randomBytes } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export const STATE_VERSION = 1
export const STATE_FILE = 'categories.json'
export const MAX_NAME_LENGTH = 60
export const MAX_CATEGORIES_PER_SCOPE = 200
export const MAX_TOTAL_CATEGORIES = 400
export const MAX_MEMBERS_PER_CATEGORY = 5000

const CATEGORY_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/g

/** Fresh, empty category state. */
export function emptyState() {
  return {
    version: STATE_VERSION,
    workspaceCategories: [],
    sessionCategories: {},
  }
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function normalizeCategoryId(value) {
  if (typeof value !== 'string') return null
  const id = value.trim()
  return CATEGORY_ID_PATTERN.test(id) ? id : null
}

function normalizeMemberId(value) {
  if (typeof value !== 'string') return null
  const id = value.trim()
  if (id === '' || id.length > 200 || CONTROL_CHARACTERS.test(id)) {
    CONTROL_CHARACTERS.lastIndex = 0
    return null
  }
  CONTROL_CHARACTERS.lastIndex = 0
  return id
}

/** Trim, collapse whitespace, drop control characters, and bound the displayed name. */
export function cleanName(value) {
  if (typeof value !== 'string') return null
  const name = value
    .replace(CONTROL_CHARACTERS, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME_LENGTH)
  return name === '' ? null : name
}

function normalizeTime(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? Math.trunc(value)
    : 0
}

function normalizeMembers(value, usedIds) {
  const members = []
  if (!Array.isArray(value)) return members
  for (const raw of value) {
    if (members.length >= MAX_MEMBERS_PER_CATEGORY) break
    const id = normalizeMemberId(raw)
    if (id === null || usedIds.has(id)) continue
    usedIds.add(id)
    members.push(id)
  }
  return members
}

/**
 * Coerce arbitrary input or stored data into the canonical state shape.
 *
 * The function is intentionally lossless for valid entries only: malformed
 * categories are dropped, names are bounded, and a workspace or session can
 * belong to at most one category in its scope. The first membership wins.
 */
export function normalizeState(raw) {
  const source = isRecord(raw) ? raw : {}
  const state = emptyState()
  let total = 0

  const workspaceCategoryIds = new Set()
  const usedWorkspaceIds = new Set()
  const rawWorkspaceCategories = Array.isArray(source.workspaceCategories)
    ? source.workspaceCategories
    : []
  for (const item of rawWorkspaceCategories) {
    if (total >= MAX_TOTAL_CATEGORIES || state.workspaceCategories.length >= MAX_CATEGORIES_PER_SCOPE) break
    if (!isRecord(item)) continue
    const id = normalizeCategoryId(item.id)
    const name = cleanName(item.name)
    if (id === null || name === null || workspaceCategoryIds.has(id)) continue
    workspaceCategoryIds.add(id)
    state.workspaceCategories.push({
      id,
      name,
      workspaceIds: normalizeMembers(item.workspaceIds, usedWorkspaceIds),
      collapsed: item.collapsed === true,
      createdAt: normalizeTime(item.createdAt),
    })
    total += 1
  }

  const rawSessionCategories = isRecord(source.sessionCategories) ? source.sessionCategories : {}
  const seenWorkspaces = new Set()
  for (const [rawWorkspaceId, rawCategories] of Object.entries(rawSessionCategories)) {
    if (total >= MAX_TOTAL_CATEGORIES) break
    const workspaceId = normalizeMemberId(rawWorkspaceId)
    if (workspaceId === null || seenWorkspaces.has(workspaceId) || !Array.isArray(rawCategories)) continue
    seenWorkspaces.add(workspaceId)
    const categoryIds = new Set()
    const usedSessionIds = new Set()
    const categories = []
    for (const item of rawCategories) {
      if (total >= MAX_TOTAL_CATEGORIES || categories.length >= MAX_CATEGORIES_PER_SCOPE) break
      if (!isRecord(item)) continue
      const id = normalizeCategoryId(item.id)
      const name = cleanName(item.name)
      if (id === null || name === null || categoryIds.has(id)) continue
      categoryIds.add(id)
      categories.push({
        id,
        name,
        sessionIds: normalizeMembers(item.sessionIds, usedSessionIds),
        collapsed: item.collapsed === true,
        createdAt: normalizeTime(item.createdAt),
      })
      total += 1
    }
    if (categories.length > 0) state.sessionCategories[workspaceId] = categories
  }

  return state
}

/**
 * Durable JSON store for categories, scoped to one state directory.
 *
 * Reads and writes are serialized. Every write uses an atomic rename and
 * bumps a monotonic revision, allowing a caller to detect a stale snapshot
 * written by another window.
 */
export class CategoryStateStore {
  #dir
  #file
  #queue = Promise.resolve()

  constructor(stateDir) {
    this.#dir = stateDir
    this.#file = join(stateDir, STATE_FILE)
  }

  #enqueue(operation) {
    const run = this.#queue.then(operation, operation)
    this.#queue = run.then(() => undefined, () => undefined)
    return run
  }

  async #readEnvelope() {
    let text
    try {
      text = await readFile(this.#file, 'utf8')
    } catch (error) {
      if (error?.code === 'ENOENT') {
        return { state: emptyState(), revision: 0, missing: true }
      }
      throw error
    }
    try {
      const parsed = JSON.parse(text)
      const envelope = isRecord(parsed) && isRecord(parsed.state)
        ? parsed
        : { state: parsed, revision: 0 }
      const revision = Number.isInteger(envelope.revision) && envelope.revision >= 0
        ? envelope.revision
        : 0
      return { state: normalizeState(envelope.state), revision, missing: false }
    } catch (error) {
      console.warn('[dsh-session-categories] ignoring unreadable state file:', error?.message ?? error)
      return { state: emptyState(), revision: 0, missing: false }
    }
  }

  async #writeEnvelope(envelope) {
    await mkdir(this.#dir, { recursive: true })
    const temporary = `${this.#file}.${process.pid}.${Date.now()}.${randomBytes(4).toString('hex')}.tmp`
    try {
      await writeFile(temporary, `${JSON.stringify(envelope, null, 2)}\n`, 'utf8')
      await rename(temporary, this.#file)
    } catch (error) {
      await rm(temporary, { force: true }).catch(() => {})
      throw error
    }
  }

  /** Read the current canonical state and its revision. */
  getState() {
    return this.#enqueue(async () => {
      const { state, revision } = await this.#readEnvelope()
      return { state, revision }
    })
  }

  /**
   * Persist canonical state. When expectedRevision is supplied and differs
   * from the stored revision, returns `{ conflict: true, current }` without
   * writing.
   */
  saveState(input, expectedRevision) {
    return this.#enqueue(async () => {
      const current = await this.#readEnvelope()
      if (expectedRevision !== undefined && expectedRevision !== current.revision) {
        return { conflict: true, current: { state: current.state, revision: current.revision } }
      }
      const state = normalizeState(input)
      const revision = current.revision + 1
      await this.#writeEnvelope({ version: STATE_VERSION, revision, state })
      return { conflict: false, state, revision }
    })
  }
}
