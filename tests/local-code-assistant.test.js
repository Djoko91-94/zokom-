import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import test from 'node:test'
import {
  createLocalCodeAssistant,
  isAllowedSourcePath,
  listAllowedSourceFiles,
  runProjectChecks,
} from '../server/local-code-assistant.js'
import { createAiProvider } from '../server/providers/index.js'

const assistantEnv = {
  LOCAL_CODE_ASSISTANT_ENABLED: 'true',
  LOCAL_CODE_ASSISTANT_PROVIDER: 'ollama',
  OLLAMA_BASE_URL: 'http://127.0.0.1:11434/v1',
  OLLAMA_MODEL: 'qwen2.5-coder:7b',
}

function createTemporaryProject() {
  const projectRoot = mkdtempSync(join(tmpdir(), 'yenly-code-assistant-'))
  mkdirSync(join(projectRoot, 'src', 'components'), { recursive: true })
  writeFileSync(
    join(projectRoot, 'src', 'components', 'Card.jsx'),
    'export function Card() {\n  return <button>Old</button>\n}\n',
  )
  writeFileSync(join(projectRoot, 'src', 'supabase.js'), 'const PRIVATE_SENTINEL = "do-not-share"\n')
  mkdirSync(join(projectRoot, 'src', 'secrets'), { recursive: true })
  writeFileSync(join(projectRoot, 'src', 'secrets', 'client.js'), 'const secret = "not-for-model"\n')
  writeFileSync(join(projectRoot, 'src', 'guide-copy-one.js'), 'const CONTENT = "not source code"\n')
  writeFileSync(join(projectRoot, '.env'), 'OPENAI_API_KEY=private')
  writeFileSync(join(projectRoot, 'package.json'), '{"type":"module"}\n')
  mkdirSync(join(projectRoot, 'public'), { recursive: true })
  mkdirSync(join(projectRoot, 'node_modules', 'vite', 'bin'), { recursive: true })
  writeFileSync(join(projectRoot, 'public', 'sitemap.xml'), '<urlset><url><loc>https://zokom.vercel.app/</loc></url></urlset>\n')
  writeFileSync(join(projectRoot, 'node_modules', 'vite', 'bin', 'vite.js'), [
    "import { mkdirSync, writeFileSync } from 'node:fs'",
    "mkdirSync('dist', { recursive: true })",
    "writeFileSync('dist/index.html', '<!doctype html><title>Test page</title><div id=\"app\"></div>')",
    "console.log('Fake Vite build complete.')",
    '',
  ].join('\n'))
  writeFileSync(join(projectRoot, 'assistant.test.js'), [
    "import assert from 'node:assert/strict'",
    "import test from 'node:test'",
    "test('project tests run without server credentials', () => {",
    "  assert.equal(process.env.OPENAI_API_KEY, undefined)",
    '})',
    '',
  ].join('\n'))
  return projectRoot
}

function mockOllamaFetch(calls, output) {
  return async (url, options = {}) => {
    calls.push({ url: String(url), options })
    if (String(url).endsWith('/models')) {
      return {
        ok: true,
        json: async () => ({ data: [{ id: assistantEnv.OLLAMA_MODEL }] }),
      }
    }
    return {
      ok: true,
      json: async () => ({
        choices: [{ message: { content: JSON.stringify(output) } }],
      }),
    }
  }
}

async function callHandler(handler, { path, method = 'GET', body, origin = 'http://127.0.0.1:5180' }) {
  const requestBody = body === undefined ? [] : [Buffer.from(JSON.stringify(body))]
  const req = Readable.from(requestBody)
  req.method = method
  req.url = path
  req.headers = {
    host: '127.0.0.1:5180',
    origin,
    'sec-fetch-site': 'same-origin',
    ...(body === undefined ? {} : { 'content-type': 'application/json' }),
  }
  req.socket = { remoteAddress: '127.0.0.1' }
  return new Promise((resolvePromise, rejectPromise) => {
    const res = {
      headers: {},
      setHeader(name, value) { this.headers[name] = value },
      end(value) {
        try {
          resolvePromise({ status: this.statusCode, headers: this.headers, body: JSON.parse(value) })
        } catch (error) {
          rejectPromise(error)
        }
      },
    }
    Promise.resolve(handler(req, res)).catch(rejectPromise)
  })
}

test('only exposes selected application source files, excluding configuration and content data', () => {
  const projectRoot = createTemporaryProject()
  try {
    const paths = listAllowedSourceFiles(projectRoot).map(({ path }) => path)
    assert.deepEqual(paths, ['src/components/Card.jsx'])
    assert.equal(isAllowedSourcePath('src/../server/site-analysis.js'), false)
    assert.equal(isAllowedSourcePath('src/./components/Card.jsx'), false)
    assert.equal(isAllowedSourcePath('src/.env.local.js'), false)
    assert.equal(isAllowedSourcePath('src/supabase.js'), false)
    assert.equal(isAllowedSourcePath('src/secrets/client.js'), false)
  } finally {
    rmSync(projectRoot, { recursive: true, force: true })
  }
})

test('generates, reviews, applies, tests, and safely undoes a local Ollama proposal', async () => {
  const projectRoot = createTemporaryProject()
  const calls = []
  const output = {
    summary: 'Improve the button label.',
    changes: [{
      path: 'src/components/Card.jsx',
      explanation: 'Adds an accessible label to the button.',
      edits: [{ search: '<button>Old</button>', replace: '<button aria-label="Save">Old</button>' }],
    }],
  }
  const handler = createLocalCodeAssistant({
    projectRoot,
    env: assistantEnv,
    fetchImpl: mockOllamaFetch(calls, output),
    runChecks: runProjectChecks,
  })
  const filePath = join(projectRoot, 'src', 'components', 'Card.jsx')
  const specialistIds = ['marketing', 'ux', 'tourism', 'seo', 'developer']
  const findings = specialistIds.map((specialistId) => ({
    specialistId,
    title: 'The button needs an accessible name.',
    priority: 'high',
    scope: 'site-wide',
    evidence: 'A visible control has no accessible label.',
    recommendation: 'Add a concise accessible label.',
  }))

  try {
    const status = await callHandler(handler, {
      path: '/__site-analysis/code-assistant/status',
    })
    assert.equal(status.status, 200)
    assert.equal(status.body.available, true)
    assert.deepEqual(status.body.files.map(({ path }) => path), ['src/components/Card.jsx'])

    const withoutConsent = await callHandler(handler, {
      path: '/__site-analysis/code-assistant/proposals',
      method: 'POST',
      body: { paths: ['src/components/Card.jsx'], findings, language: 'en' },
    })
    assert.equal(withoutConsent.status, 400)
    assert.equal(calls.length, 1)

    let proposal = await callHandler(handler, {
      path: '/__site-analysis/code-assistant/proposals',
      method: 'POST',
      body: { paths: ['src/components/Card.jsx'], findings, language: 'en', sourceConsent: true },
    })
    assert.equal(proposal.status, 200)
    assert.match(proposal.body.changes[0].diff, /-  return <button>Old<\/button>/)
    assert.match(proposal.body.changes[0].diff, /\+  return <button aria-label="Save">Old<\/button>/)
    const localPrompt = JSON.parse(JSON.parse(calls.find(({ url }) => url.endsWith('/chat/completions')).options.body)
      .messages[1].content)
    assert.equal(localPrompt.files[0].content.includes('<button>Old</button>'), true)
    assert.deepEqual(localPrompt.findings.map(({ specialistId }) => specialistId), specialistIds)
    assert.equal(JSON.stringify(localPrompt).includes('do-not-share'), false)
    assert.ok(calls.every(({ url }) => url.startsWith('http://127.0.0.1:11434/v1/')))

    const discarded = await callHandler(handler, {
      path: '/__site-analysis/code-assistant/discard',
      method: 'POST',
      body: { proposalId: proposal.body.proposalId },
    })
    assert.equal(discarded.status, 200)
    assert.equal(discarded.body.discarded, true)
    const discardedApply = await callHandler(handler, {
      path: '/__site-analysis/code-assistant/apply',
      method: 'POST',
      body: { proposalId: proposal.body.proposalId, approved: true },
    })
    assert.equal(discardedApply.status, 404)
    assert.equal(readFileSync(filePath, 'utf8').includes('aria-label'), false)

    proposal = await callHandler(handler, {
      path: '/__site-analysis/code-assistant/proposals',
      method: 'POST',
      body: { paths: ['src/components/Card.jsx'], findings, language: 'en', sourceConsent: true },
    })
    assert.equal(proposal.status, 200)

    const unapproved = await callHandler(handler, {
      path: '/__site-analysis/code-assistant/apply',
      method: 'POST',
      body: { proposalId: proposal.body.proposalId, approved: false },
    })
    assert.equal(unapproved.status, 400)
    assert.equal(readFileSync(filePath, 'utf8').includes('aria-label'), false)

    const applied = await callHandler(handler, {
      path: '/__site-analysis/code-assistant/apply',
      method: 'POST',
      body: { proposalId: proposal.body.proposalId, approved: true },
    })
    assert.equal(applied.status, 200)
    assert.equal(applied.body.checks.passed, true)
    assert.match(applied.body.checks.output, /project tests run without server credentials/)
    assert.match(applied.body.checks.output, /Vite production build: passed/)
    assert.match(applied.body.checks.output, /Generated page smoke check: passed/)
    assert.equal(readFileSync(filePath, 'utf8').includes('aria-label="Save"'), true)

    const undone = await callHandler(handler, {
      path: '/__site-analysis/code-assistant/undo',
      method: 'POST',
      body: { transactionId: applied.body.transactionId, approved: true },
    })
    assert.equal(undone.status, 200)
    assert.equal(undone.body.undone, true)
    assert.equal(undone.body.checks.passed, true)
    assert.match(undone.body.checks.output, /project tests run without server credentials/)
    assert.equal(readFileSync(filePath, 'utf8').includes('aria-label'), false)
  } finally {
    rmSync(projectRoot, { recursive: true, force: true })
  }
})

test('rejects remote origins and concurrent edits without contacting or overwriting files', async () => {
  const projectRoot = createTemporaryProject()
  const calls = []
  const handler = createLocalCodeAssistant({
    projectRoot,
    env: assistantEnv,
    fetchImpl: mockOllamaFetch(calls, {
      summary: 'Add a label.',
      changes: [{
        path: 'src/components/Card.jsx',
        explanation: 'Adds an accessible name.',
        edits: [{ search: '<button>Old</button>', replace: '<button aria-label="Save">Old</button>' }],
      }],
    }),
    runChecks: async () => ({
      passed: true,
      checks: [],
      output: '',
    }),
  })
  const filePath = join(projectRoot, 'src', 'components', 'Card.jsx')
  try {
    const rejectedOrigin = await callHandler(handler, {
      path: '/__site-analysis/code-assistant/status',
      origin: 'http://attacker.example',
    })
    assert.equal(rejectedOrigin.status, 403)
    assert.equal(calls.length, 0)

    const proposal = await callHandler(handler, {
      path: '/__site-analysis/code-assistant/proposals',
      method: 'POST',
      body: {
        paths: ['src/components/Card.jsx'],
        findings: [{
          specialistId: 'marketing',
          title: 'Add a label.',
          priority: 'medium',
          scope: 'site-wide',
          evidence: 'A label is missing.',
          recommendation: 'Add a concise label.',
        }],
        language: 'en',
        sourceConsent: true,
      },
    })
    writeFileSync(filePath, 'export function Card() { return <button>Edited by user</button> }\n')
    const apply = await callHandler(handler, {
      path: '/__site-analysis/code-assistant/apply',
      method: 'POST',
      body: { proposalId: proposal.body.proposalId, approved: true },
    })
    assert.equal(apply.status, 409)
    assert.match(readFileSync(filePath, 'utf8'), /Edited by user/)
  } finally {
    rmSync(projectRoot, { recursive: true, force: true })
  }
})

test('Ollama provider enforces loopback URLs and returns structured JSON without API credentials', async () => {
  const requestCalls = []
  const provider = createAiProvider({
    name: 'ollama',
    baseUrl: 'http://127.0.0.1:11434/v1',
    model: assistantEnv.OLLAMA_MODEL,
    fetchImpl: async (url, options) => {
      requestCalls.push({ url, options })
      return {
        ok: true,
        json: async () => ({ choices: [{ message: { content: '{"summary":"ready"}' } }] }),
      }
    },
  })
  const result = await provider.generateJson({
    instructions: 'Return JSON.',
    input: '{"task":"test"}',
    maxOutputTokens: 100,
  })
  assert.deepEqual(result, { summary: 'ready' })
  assert.equal(requestCalls[0].url, 'http://127.0.0.1:11434/v1/chat/completions')
  assert.equal(Object.hasOwn(requestCalls[0].options.headers, 'Authorization'), false)
  assert.throws(() => createAiProvider({
    name: 'ollama',
    baseUrl: 'https://remote.example/v1',
    model: assistantEnv.OLLAMA_MODEL,
  }), /loopback URL/)
})
