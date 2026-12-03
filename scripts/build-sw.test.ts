import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { runInNewContext } from 'node:vm'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const script = resolve('scripts/build-sw.mjs')
let directory: string
const run = () => spawnSync(process.execPath, [script], { cwd: directory, encoding: 'utf8' })
const generated = () => readFileSync(join(directory, 'dist/sw.js'), 'utf8')

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), 'bingo-sw-'))
  mkdirSync(join(directory, 'dist/assets/nested'), { recursive: true })
  mkdirSync(join(directory, 'dist/icons'), { recursive: true })
  writeFileSync(join(directory, 'dist/index.html'), 'index')
  writeFileSync(join(directory, 'dist/assets/nested/app.js'), 'bundle')
  writeFileSync(join(directory, 'dist/icons/icon.png'), 'icon')
})
afterEach(() => rmSync(directory, { recursive: true, force: true }))

describe('service worker generator', () => {
  it('precaches relative files, stays stable across runs and changes with content', () => {
    expect(run().status).toBe(0)
    const first = generated()
    expect(first).toContain('./index.html')
    expect(first).toContain('./assets/nested/app.js')
    expect(first).toContain('./icons/icon.png')
    expect(first).toMatch(/const VERSION = "[a-f0-9]+"/)
    expect(run().status).toBe(0)
    expect(generated()).toBe(first)
    expect(generated()).not.toContain('./sw.js')
    writeFileSync(join(directory, 'dist/assets/nested/app.js'), 'changed')
    expect(run().status).toBe(0)
    expect(generated().match(/const VERSION = "([^"]+)"/)?.[1]).not.toBe(first.match(/const VERSION = "([^"]+)"/)?.[1])
  })

  it('fails when the build has no index', () => {
    rmSync(join(directory, 'dist/index.html'))
    const result = run()
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain('missing dist/index.html')
  })

  it('installs the cache, cleans only its own scope and serves offline navigation', async () => {
    expect(run().status).toBe(0)
    const handlers: Record<string, (event: any) => void> = {}
    const addAll = vi.fn(async () => {})
    const match = vi.fn(async (request: Request | URL | { url: string }, options?: { ignoreVary?: boolean }) => {
      if (!options?.ignoreVary) return undefined
      if (String(request) === 'https://example.com/bingo/index.html') return 'offline page'
      if (typeof request === 'object' && 'url' in request && request.url.endsWith('/assets/nested/app.js')) return 'cached module'
      return undefined
    })
    const cache = { addAll, match }
    const deleted: string[] = []
    const claim = vi.fn(async () => {})
    const caches = {
      open: vi.fn(async () => cache),
      keys: async () => ['bingo-helper:/bingo/:old', 'bingo-helper:/other/:old', 'other-app'],
      delete: async (name: string) => { deleted.push(name) },
    }
    const fetch = vi.fn(async () => 'network')
    runInNewContext(generated(), {
      URL, Response, caches, fetch,
      self: { registration: { scope: 'https://example.com/bingo/' }, location: { origin: 'https://example.com' }, clients: { claim }, addEventListener: (name: string, handler: (event: any) => void) => { handlers[name] = handler } },
    })
    let pending: Promise<unknown> = Promise.resolve()
    handlers.install({ waitUntil: (promise: Promise<unknown>) => { pending = promise } })
    await pending
    expect(addAll).toHaveBeenCalledWith(['./assets/nested/app.js', './icons/icon.png', './index.html'])
    handlers.activate({ waitUntil: (promise: Promise<unknown>) => { pending = promise } })
    await pending
    expect(deleted).toEqual(['bingo-helper:/bingo/:old'])
    expect(claim).toHaveBeenCalledOnce()
    const respondWith = vi.fn((promise: Promise<unknown>) => { pending = promise })
    handlers.fetch({ request: { method: 'GET', url: 'https://example.com/bingo/game', mode: 'navigate' }, respondWith })
    await expect(pending).resolves.toBe('offline page')
    expect(match).toHaveBeenCalledWith(expect.any(URL), { ignoreVary: true })
    handlers.fetch({ request: { method: 'GET', url: 'https://example.com/bingo/assets/nested/app.js', headers: { origin: 'https://example.com' } }, respondWith })
    await expect(pending).resolves.toBe('cached module')
    expect(match).toHaveBeenCalledWith(expect.objectContaining({ url: 'https://example.com/bingo/assets/nested/app.js' }), { ignoreVary: true })
    expect(fetch).not.toHaveBeenCalled()
    respondWith.mockClear()
    for (const request of [
      { method: 'POST', url: 'https://example.com/bingo/game' },
      { method: 'GET', url: 'https://example.com/other/game' },
      { method: 'GET', url: 'https://other.com/bingo/game' },
    ]) handlers.fetch({ request, respondWith })
    expect(respondWith).not.toHaveBeenCalled()
  })
})
