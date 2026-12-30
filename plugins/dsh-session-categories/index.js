import { fileURLToPath } from 'node:url'
import { CategoryStateStore } from './lib/core.js'

export const name = 'dsh-session-categories'
export const inject = ['webServer', 'connection']

const ROUTE_PREFIX = '/dsh-session-categories/api'
const MAX_JSON_BYTES = 768 * 1024

const STATUS_BY_CODE = {
  'bad-request': 400,
  'forbidden': 403,
  'method-not-allowed': 405,
  'too-large': 413,
  'auth-unavailable': 503,
}

function sendJson(res, status, payload) {
  const body = Buffer.from(JSON.stringify(payload), 'utf8')
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': body.length,
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  res.end(body)
}

function fail(res, status, code, message) {
  sendJson(res, status, { ok: false, error: { code, message } })
}

async function readJsonBody(req, maxBytes) {
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    total += buffer.length
    if (total > maxBytes) {
      req.resume()
      const error = new Error(`Request body exceeds ${maxBytes} bytes`)
      error.code = 'too-large'
      throw error
    }
    chunks.push(buffer)
  }
  const text = Buffer.concat(chunks, total).toString('utf8')
  try {
    return JSON.parse(text)
  } catch {
    const error = new Error('Request body must be valid JSON')
    error.code = 'bad-request'
    throw error
  }
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/**
 * Host half: authenticated same-origin JSON routes for the category manager.
 * Data lives in this package's own state directory, inside the workspace.
 */
export function apply(ctx) {
  const store = new CategoryStateStore(fileURLToPath(new URL('./state/', import.meta.url)))
  let admit

  ctx.inject(['connection.authentication'], (providerCtx) => {
    const connection = providerCtx.connection
    const call = connection.admit
    admit = (req) => {
      const verdict = call.call(connection, req)
      return !(verdict !== null && typeof verdict === 'object' && 'rejection' in verdict)
    }
  })

  ctx.effect(() => ctx.webServer.register({
    auth: 'anonymous',
    kind: 'prefix',
    path: ROUTE_PREFIX,
    handler: async (req, res) => {
      if (admit === undefined) {
        fail(res, STATUS_BY_CODE['auth-unavailable'], 'auth-unavailable', 'Host authentication is not ready')
        return
      }
      if (!admit(req)) {
        fail(res, 403, 'forbidden', 'Forbidden')
        return
      }

      const pathname = new URL(req.url ?? '/', 'http://dsh.internal').pathname
      const sub = pathname.slice(ROUTE_PREFIX.length)
      const method = req.method ?? 'GET'

      try {
        if (sub === '/state' && method === 'GET') {
          const current = await store.getState()
          sendJson(res, 200, { ok: true, state: current.state, revision: current.revision })
          return
        }

        if (sub === '/state' && method === 'PUT') {
          const body = await readJsonBody(req, MAX_JSON_BYTES)
          if (!isRecord(body) || !isRecord(body.state)) {
            fail(res, 400, 'bad-request', 'Body must contain a category state object')
            return
          }
          const revision = body.revision
          if (revision !== undefined && (!Number.isInteger(revision) || revision < 0)) {
            fail(res, 400, 'bad-request', 'revision must be a non-negative integer')
            return
          }
          const saved = await store.saveState(body.state, revision)
          if (saved.conflict) {
            sendJson(res, 409, {
              ok: false,
              error: { code: 'conflict', message: 'Categories changed in another window. Reload and try again.' },
              current: saved.current,
            })
            return
          }
          sendJson(res, 200, { ok: true, state: saved.state, revision: saved.revision })
          return
        }

        if (sub === '/state') {
          fail(res, 405, 'method-not-allowed', 'Method not allowed')
          return
        }

        fail(res, 404, 'not-found', 'Unknown category API method')
      } catch (error) {
        const code = typeof error?.code === 'string' && error.code in STATUS_BY_CODE
          ? error.code
          : 'internal'
        if (code !== 'internal') {
          fail(res, STATUS_BY_CODE[code], code, error.message ?? code)
          return
        }
        console.error('[dsh-session-categories] request failed:', error)
        fail(res, 500, 'internal', 'Internal category storage error')
      }
    },
  }), 'dsh-session-categories: state routes')
}
