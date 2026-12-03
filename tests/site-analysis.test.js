import assert from 'node:assert/strict'
import test from 'node:test'
import { createScreenshotSpecs, maxPublicPages } from '../shared/site-analysis.js'
import { processSiteAnalysis } from '../server/site-analysis.js'
import { validateSpecialistResult } from '../server/site-analysis/validation.js'

const sitePaths = ['/', '/guide/new-feature.html']

const env = {
  SITE_ANALYSIS_ALLOWED_ORIGINS: 'https://zokom.vercel.app',
  SUPABASE_URL: 'https://project.supabase.co',
  SUPABASE_ANON_KEY: 'public-key',
  SUPABASE_SERVICE_ROLE_KEY: 'server-only-key',
  OPENAI_API_KEY: 'openai-server-key',
  OPENAI_ANALYSIS_MODEL: 'gpt-4.1-mini',
  OPENAI_COORDINATOR_MODEL: 'gpt-4.1',
}
const event = {
  httpMethod: 'POST',
  headers: {
    origin: 'https://zokom.vercel.app',
    authorization: 'Bearer user-session-token',
  },
  body: {
    locale: 'fr',
    viewport: { width: 1280, height: 800, touch: false },
    projectContext: {
      project: 'yenly',
      technologies: [{ name: 'react', version: '19.3.1', scope: 'runtime' }],
      components: [{ name: 'SiteAnalysis', file: 'src/components/SiteAnalysis.jsx' }],
      modules: [{
        path: 'src/hooks/useYenly.js',
        kind: 'react-hook',
        exports: ['useYenly'],
      }],
      buildTools: { scripts: { build: 'vite build', dev: 'vite', test: 'node --test' } },
    },
    pages: sitePaths.map((path) => ({
      path,
      title: `Title ${path}`,
      description: 'Public page description',
      canonical: `https://zokom.vercel.app${path}`,
      seo: { language: 'fr', metadata: [{ key: 'robots', value: 'index,follow' }] },
      headings: [{ level: 'h1', text: `Heading ${path}` }],
      links: path === '/'
        ? [{ label: 'External example', target: 'https://example.com/', internal: false }]
        : [],
      controls: [],
      images: [{ alt: 'Yenly mark', source: '/yenly.svg', altProvided: true, decorative: false }],
      text: `Public page content ${path}`,
    })),
    screenshots: createScreenshotSpecs(sitePaths).map((spec) => ({
      ...spec,
      dataUrl: 'data:image/jpeg;base64,/9j/2Q==',
    })),
    functionalChecks: {
      links: [{
        sourcePath: '/',
        target: '/guide/',
        status: 'passed',
        detail: 'HTTP 200',
      }],
      externalLinks: [{
        sourcePath: '/',
        target: 'https://example.com/',
        status: 'skipped',
        detail: 'Browser security hides the HTTP status.',
      }],
      interactions: [
        {
          name: 'Theme control updates the active theme',
          status: 'passed',
          detail: 'mode=dark',
        },
        {
          name: 'Converter swaps and restores currency pairs',
          status: 'failed',
          detail: 'swapped=false',
        },
        {
          name: 'Converter calculates from the current exchange rate',
          status: 'skipped',
          detail: 'A live rate was not available.',
        },
      ],
      forms: [{
        name: 'Visible public forms',
        status: 'skipped',
        detail: 'No visible public form was available to test.',
      }],
      navigation: sitePaths.map((path) => ({
        name: path,
        status: 'passed',
        detail: 'HTTP 200; main=true; title=true.',
      })),
      responsive: sitePaths.flatMap((path) => [390, 768, 1280].map((width) => ({
        name: `${path} at ${width}px`,
        status: 'passed',
        detail: `viewport=${width}px; content=${width}px; mainVisible=true.`,
      }))),
      performance: sitePaths.map((path) => ({
        name: path,
        status: 'passed',
        detail: 'Main content ready in 100ms; load=100ms.',
      })),
      externalLinkCount: 1,
    },
  },
}

function jsonResponse(status, value) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => value,
  }
}

function validAiResponse(requestBody) {
  const isCoordinator = requestBody.model === env.OPENAI_COORDINATOR_MODEL
  const specialistInput = isCoordinator
    ? null
    : JSON.parse(requestBody.input[0].content[0].text)
  const isUx = Boolean(specialistInput?.visualReview)
  const result = isCoordinator
    ? {
      summary: 'Résumé coordonné.',
      strengths: ['Guides structurés.'],
      priorityActions: [{
        title: 'Améliorer les pages.',
        priority: 'high',
        scope: 'site-wide',
        reason: 'Les métadonnées sont incomplètes.',
        action: 'Compléter les descriptions.',
      }],
      disagreements: [],
      nextSteps: ['Vérifier après publication.'],
    }
    : {
      summary: 'Analyse spécialiste.',
      findings: [{
        title: 'Amélioration ciblée.',
        priority: 'medium',
        scope: isUx ? 'desktop' : 'site-wide',
        evidence: 'Constat visible.',
        recommendation: 'Ajouter une précision utile.',
      }],
      visualAssessment: isUx
        ? {
          desktop: 'La hiérarchie est claire sur ordinateur.',
          mobile: 'Les espacements restent lisibles sur mobile.',
          crossPageConsistency: 'Les styles sont cohérents entre les pages.',
        }
        : null,
    }
  return jsonResponse(200, {
    output: [{
      type: 'message',
      content: [{ type: 'output_text', text: JSON.stringify(result) }],
    }],
  })
}

function createFetch({ quota = true, userStatus = 200 } = {}) {
  const calls = []
  const fetchImpl = async (url, options = {}) => {
    calls.push({ url: String(url), options })
    if (String(url).endsWith('/auth/v1/user')) {
      return jsonResponse(userStatus, { id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11' })
    }
    if (String(url).endsWith('/rpc/consume_site_analysis_quota')) {
      return jsonResponse(200, quota)
    }
    return validAiResponse(JSON.parse(options.body))
  }
  return { calls, fetchImpl }
}

test('rejects a foreign origin before contacting authentication or AI services', async () => {
  const { calls, fetchImpl } = createFetch()
  await assert.rejects(
    processSiteAnalysis({
      ...event,
      headers: { ...event.headers, origin: 'https://attacker.example' },
    }, env, fetchImpl),
    (error) => error.statusCode === 403,
  )
  assert.equal(calls.length, 0)
})

test('rejects an oversized request before consuming quota', async () => {
  const { calls, fetchImpl } = createFetch()
  await assert.rejects(
    processSiteAnalysis({ ...event, body: 'x'.repeat(4 * 1024 * 1024 + 1) }, env, fetchImpl),
    (error) => error.statusCode === 413,
  )
  assert.equal(calls.length, 0)
})

test('rejects missing visual evidence before contacting authenticated services', async () => {
  const { calls, fetchImpl } = createFetch()
  const invalidBody = structuredClone(event.body)
  invalidBody.screenshots.pop()
  await assert.rejects(
    processSiteAnalysis({ ...event, body: invalidBody }, env, fetchImpl),
    (error) => error.statusCode === 400,
  )
  assert.equal(calls.length, 0)
})

test('rejects a sitemap context over the supported page limit', async () => {
  const { calls, fetchImpl } = createFetch()
  const invalidBody = structuredClone(event.body)
  invalidBody.pages = [
    ...event.body.pages,
    ...Array.from({ length: maxPublicPages }, (_, index) => ({
      ...event.body.pages[1],
      path: `/guide/extra-${index}.html`,
    })),
  ]
  await assert.rejects(
    processSiteAnalysis({ ...event, body: invalidBody }, env, fetchImpl),
    (error) => error.statusCode === 400,
  )
  assert.equal(calls.length, 0)
})

test('rejects oversized screenshots before contacting authenticated services', async () => {
  const { calls, fetchImpl } = createFetch()
  const invalidBody = structuredClone(event.body)
  invalidBody.screenshots[0].dataUrl = `data:image/jpeg;base64,${'A'.repeat(320_000)}`
  await assert.rejects(
    processSiteAnalysis({ ...event, body: invalidBody }, env, fetchImpl),
    (error) => error.statusCode === 400,
  )
  assert.equal(calls.length, 0)
})

test('rejects invalid interaction results before contacting authenticated services', async () => {
  const { calls, fetchImpl } = createFetch()
  const invalidBody = structuredClone(event.body)
  invalidBody.functionalChecks.interactions[0].status = 'unknown'
  await assert.rejects(
    processSiteAnalysis({ ...event, body: invalidBody }, env, fetchImpl),
    (error) => error.statusCode === 400,
  )
  assert.equal(calls.length, 0)
})

test('rejects external-link check URLs containing credentials or query data', async () => {
  for (const target of [
    'https://user:secret@example.com/',
    'https://example.com/?token=private',
  ]) {
    const { calls, fetchImpl } = createFetch()
    const invalidBody = structuredClone(event.body)
    invalidBody.functionalChecks.externalLinks[0].target = target
    await assert.rejects(
      processSiteAnalysis({ ...event, body: invalidBody }, env, fetchImpl),
      (error) => error.statusCode === 400,
    )
    assert.equal(calls.length, 0)
  }
})

test('stops when the authenticated account reaches its daily analysis quota', async () => {
  const { calls, fetchImpl } = createFetch({ quota: false })
  await assert.rejects(
    processSiteAnalysis(event, env, fetchImpl),
    (error) => error.statusCode === 429,
  )
  assert.equal(calls.filter(({ url }) => url.includes('api.openai.com')).length, 0)
})

test('rejects invalid Supabase sessions before checking quota or calling the AI provider', async () => {
  const { calls, fetchImpl } = createFetch({ userStatus: 401 })
  await assert.rejects(
    processSiteAnalysis(event, env, fetchImpl),
    (error) => error.statusCode === 401,
  )
  assert.equal(calls.filter(({ url }) => url.endsWith('/rpc/consume_site_analysis_quota')).length, 0)
  assert.equal(calls.filter(({ url }) => url.includes('api.openai.com')).length, 0)
})

test('rejects incomplete specialist output rather than returning an empty report', async () => {
  const { fetchImpl } = createFetch()
  const incompleteFetch = async (url, options = {}) => {
    if (String(url).includes('api.openai.com')) {
      return jsonResponse(200, {
        output: [{
          type: 'message',
          content: [{ type: 'output_text', text: JSON.stringify({ summary: '', findings: [] }) }],
        }],
      })
    }
    return fetchImpl(url, options)
  }
  await assert.rejects(
    processSiteAnalysis(event, env, incompleteFetch),
    /missing a specialist summary/,
  )
})

test('requires UI/UX findings to identify a viewport or cross-page scope', () => {
  assert.throws(() => validateSpecialistResult({
    summary: 'Visual review.',
    findings: [{
      title: 'Unscoped layout issue.',
      priority: 'medium',
      scope: 'site-wide',
      evidence: 'Observed on a page.',
      recommendation: 'Adjust the layout.',
    }],
    visualAssessment: {
      desktop: 'Desktop review.',
      mobile: 'Mobile review.',
      crossPageConsistency: 'Consistent styles.',
    },
  }, 'ux'), /without a viewport or cross-page scope/)
})

test('runs five specialist reviews before returning the coordinated report', async () => {
  const { calls, fetchImpl } = createFetch()
  const result = await processSiteAnalysis(event, env, fetchImpl)

  assert.equal(result.specialists.length, 5)
  assert.deepEqual(result.specialists.map(({ id }) => id), ['marketing', 'ux', 'tourism', 'seo', 'developer'])
  assert.ok(result.specialists.every((specialist) =>
    Object.keys(specialist).sort().join(',') === 'findings,id,name,summary,visualAssessment'))
  assert.deepEqual(Object.keys(result.coordinator).sort(), [
    'disagreements',
    'nextSteps',
    'priorityActions',
    'strengths',
    'summary',
  ])
  assert.equal(result.coordinator.priorityActions[0].priority, 'high')
  assert.equal(result.coordinator.priorityActions[0].scope, 'site-wide')
  const uxReview = result.specialists.find(({ id }) => id === 'ux')
  assert.deepEqual(uxReview.visualAssessment, {
    desktop: 'La hiérarchie est claire sur ordinateur.',
    mobile: 'Les espacements restent lisibles sur mobile.',
    crossPageConsistency: 'Les styles sont cohérents entre les pages.',
  })
  assert.equal(uxReview.findings[0].scope, 'desktop')
  assert.equal(result.screenshotCount, createScreenshotSpecs(sitePaths).length)
  assert.equal(result.functionalChecks.links[0].status, 'passed')
  assert.equal(result.functionalChecks.externalLinks[0].status, 'skipped')
  assert.equal(result.functionalChecks.externalLinks[0].target, 'https://example.com/')
  assert.equal(result.functionalChecks.forms[0].status, 'skipped')
  assert.equal(result.functionalChecks.navigation.length, sitePaths.length)
  assert.equal(result.functionalChecks.responsive.length, sitePaths.length * 3)
  assert.equal(result.functionalChecks.performance.length, sitePaths.length)
  assert.deepEqual(result.functionalChecks.interactions, event.body.functionalChecks.interactions)
  assert.equal(calls.filter(({ url }) => url.includes('api.openai.com')).length, 6)
  assert.equal(calls.filter(({ url }) => url.endsWith('/auth/v1/user')).length, 1)
  assert.equal(calls.filter(({ url }) => url.endsWith('/rpc/consume_site_analysis_quota')).length, 1)
  const providerRequests = calls
    .filter(({ url }) => url.includes('api.openai.com'))
    .map(({ options }) => JSON.parse(options.body))
  assert.equal(providerRequests.filter(({ model }) => model === env.OPENAI_ANALYSIS_MODEL).length, 5)
  assert.equal(providerRequests.filter(({ model }) => model === env.OPENAI_COORDINATOR_MODEL).length, 1)
  assert.ok(providerRequests.every(({ store }) => store === false))
  const analysisInputs = providerRequests
    .filter(({ model }) => model === env.OPENAI_ANALYSIS_MODEL)
    .map(({ input }) => JSON.parse(input[0].content[0].text))
  assert.deepEqual(analysisInputs.map(({ projectContext: context }) => Boolean(context)), [
    false,
    true,
    false,
    false,
    true,
  ])
  assert.ok(!Object.hasOwn(analysisInputs[0].pages[0], 'seo'))
  assert.ok(!Object.hasOwn(analysisInputs[0].pages[0], 'images'))
  assert.ok(!Object.hasOwn(analysisInputs[2], 'functionalChecks'))
  assert.ok(!Object.hasOwn(analysisInputs[2], 'projectContext'))
  assert.equal(analysisInputs[3].pages[0].seo.metadata[0].key, 'robots')
  assert.ok(!Object.hasOwn(analysisInputs[3], 'functionalChecks'))
  assert.ok(analysisInputs[1].projectContext.components.some(({ name }) => name === 'SiteAnalysis'))
  assert.ok(analysisInputs[4].projectContext.modules.some(({ path }) => path === 'src/hooks/useYenly.js'))
  const uxRequest = providerRequests.find(({ model, input }) =>
    model === env.OPENAI_ANALYSIS_MODEL
    && Boolean(JSON.parse(input[0].content[0].text).visualReview))
  const uxInput = JSON.parse(uxRequest.input[0].content[0].text)
  assert.deepEqual(uxInput.visualReview.criteria, [
    'layout',
    'color and contrast',
    'spacing',
    'text legibility',
    'cross-page consistency',
  ])
  assert.ok(uxInput.visualReview.desktop.length > 0)
  assert.ok(uxInput.visualReview.mobile.length > 0)
  assert.ok(uxRequest.input[0].content.some(({ type, text }) =>
    type === 'input_text' && /Visual evidence \d+: page .*desktop viewport/.test(text)))
  assert.ok(uxRequest.input[0].content.some(({ type, text }) =>
    type === 'input_text' && /Visual evidence \d+: page .*mobile viewport/.test(text)))
  assert.deepEqual(providerRequests
    .filter(({ model }) => model === env.OPENAI_ANALYSIS_MODEL)
    .map(({ input }) => input[0].content.filter((item) => item.type === 'input_image').length), [
    4,
    4,
    1,
    0,
    4,
  ])
  const coordinatorInput = JSON.parse(providerRequests.find(({ model }) =>
    model === env.OPENAI_COORDINATOR_MODEL).input[0].content[0].text)
  assert.equal(coordinatorInput.pages.length, sitePaths.length)
  const quotaRequest = calls.find(({ url }) => url.endsWith('/rpc/consume_site_analysis_quota'))
  assert.equal(JSON.parse(quotaRequest.options.body).p_global_daily_limit, 10)
})
