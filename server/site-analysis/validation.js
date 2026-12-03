import {
  checkStatuses,
  priorities,
} from './constants.js'
import { AnalysisError } from './errors.js'
import {
  createScreenshotSpecs,
  isPublicPagePath,
  maxPublicPages,
  maxRequestBytes,
  maxScreenshotDataUrlLength,
} from '../../shared/site-analysis.js'

const findingScopes = new Set(['desktop', 'mobile', 'cross-page', 'site-wide'])

export function readRequestBody(body) {
  if (typeof body === 'string') {
    if (Buffer.byteLength(body, 'utf8') > maxRequestBytes) {
      throw new AnalysisError(413, 'Request is too large.')
    }
    try {
      return JSON.parse(body)
    } catch {
      throw new AnalysisError(400, 'Request body must be valid JSON.')
    }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AnalysisError(400, 'Request body must be a JSON object.')
  }
  if (Buffer.byteLength(JSON.stringify(body), 'utf8') > maxRequestBytes) {
    throw new AnalysisError(413, 'Request is too large.')
  }
  return body
}

export function boundedText(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function requiredText(value, maxLength, label) {
  const text = boundedText(value, maxLength)
  if (!text) throw new Error(`The AI response is missing ${label}.`)
  return text
}

function requiredScope(value, label) {
  const scope = boundedText(value, 40)
  if (!findingScopes.has(scope)) throw new Error(`The AI response contains an invalid ${label} scope.`)
  return scope
}

export function validateAnalysisRequest(body) {
  const locale = ['fr', 'en', 'ja', 'zh-CN'].includes(body.locale) ? body.locale : null
  if (!locale || !Array.isArray(body.pages) || body.pages.length === 0 || body.pages.length > maxPublicPages) {
    throw new AnalysisError(400, 'The site context is incomplete.')
  }
  if (!body.viewport || !Number.isInteger(body.viewport.width) || !Number.isInteger(body.viewport.height)
    || body.viewport.width < 200 || body.viewport.width > 10000
    || body.viewport.height < 200 || body.viewport.height > 10000) {
    throw new AnalysisError(400, 'The browser viewport is invalid.')
  }

  const pages = body.pages.map((page) => {
    if (!page || typeof page !== 'object' || !isPublicPagePath(page.path)) {
      throw new AnalysisError(400, 'The site context contains an invalid page.')
    }
    const headings = Array.isArray(page.headings)
      ? page.headings.slice(0, 12).map((heading) => ({
        level: boundedText(heading?.level, 2),
        text: boundedText(heading?.text, 180),
      }))
      : []
    const links = Array.isArray(page.links)
      ? page.links.slice(0, 16).map((link) => ({
        label: boundedText(link?.label, 100),
        target: boundedText(link?.target, 200),
        internal: link?.internal === true,
      }))
      : []
    const controls = Array.isArray(page.controls)
      ? page.controls.slice(0, 40).map((control) => ({
        kind: boundedText(control?.kind, 20),
        label: boundedText(control?.label, 100),
        role: boundedText(control?.role, 40),
        type: boundedText(control?.type, 30),
        disabled: control?.disabled === true,
      }))
      : []
    const images = Array.isArray(page.images)
      ? page.images.slice(0, 12).map((image) => ({
        alt: boundedText(image?.alt, 160),
        source: boundedText(image?.source, 200),
        altProvided: image?.altProvided === true,
        decorative: image?.decorative === true,
      }))
      : []
    return {
      path: page.path,
      title: boundedText(page.title, 220),
      description: boundedText(page.description, 360),
      canonical: boundedText(page.canonical, 240),
      seo: {
        language: boundedText(page.seo?.language, 20),
        metadata: Array.isArray(page.seo?.metadata)
          ? page.seo.metadata.slice(0, 30).map((tag) => ({
            key: boundedText(tag?.key, 100),
            value: boundedText(tag?.value, 360),
          })).filter((tag) => tag.key && tag.value)
          : [],
      },
      headings,
      links,
      controls,
      images,
      text: boundedText(page.text, 1800),
    }
  })

  const pagePaths = pages.map((page) => page.path)
  if (new Set(pagePaths).size !== pagePaths.length || !pagePaths.includes('/')) {
    throw new AnalysisError(400, 'The site context is incomplete.')
  }

  const projectContext = validateProjectContext(body.projectContext)
  return {
    locale,
    pages,
    screenshots: validateScreenshots(body.screenshots, pagePaths),
    functionalChecks: validateFunctionalChecks(body.functionalChecks, pagePaths),
    projectContext,
    viewport: {
      width: body.viewport.width,
      height: body.viewport.height,
      touch: body.viewport.touch === true,
    },
  }
}

function validateProjectContext(value) {
  if (!value || typeof value !== 'object'
    || !Array.isArray(value.technologies) || value.technologies.length > 50
    || !Array.isArray(value.components) || value.components.length > 200
    || !Array.isArray(value.modules) || value.modules.length > 250
    || !value.buildTools || typeof value.buildTools !== 'object') {
    throw new AnalysisError(400, 'The technical project context is invalid.')
  }
  const projectFile = (file) => {
    const path = boundedText(file, 240)
    if (!path || path.startsWith('/') || path.includes('\\') || path.split('/').includes('..')
      || !(path.startsWith('src/') || path.startsWith('server/') || path.startsWith('api/')
        || path === 'vite.config.js')) {
      throw new AnalysisError(400, 'The technical project context contains an invalid file.')
    }
    return path
  }
  const technologies = value.technologies.map((technology) => ({
    name: boundedText(technology?.name, 100),
    version: boundedText(technology?.version, 40),
    scope: ['runtime', 'development'].includes(technology?.scope) ? technology.scope : 'runtime',
  })).filter((technology) => technology.name)
  const components = value.components.map((component) => ({
    name: boundedText(component?.name, 80),
    file: projectFile(component?.file),
  })).filter((component) => component.name)
  const modules = value.modules.map((module) => ({
    path: projectFile(module?.path),
    kind: boundedText(module?.kind, 50),
    exports: Array.isArray(module?.exports)
      ? module.exports.slice(0, 30).map((name) => boundedText(name, 80)).filter(Boolean)
      : [],
  }))
  const scripts = {}
  for (const name of ['build', 'dev', 'test']) {
    if (typeof value.buildTools.scripts?.[name] === 'string') {
      scripts[name] = boundedText(value.buildTools.scripts[name], 120)
    }
  }
  return {
    project: boundedText(value.project, 100),
    technologies,
    components,
    modules,
    buildTools: { scripts },
  }
}

function validateScreenshots(value, pagePaths) {
  const screenshotSpecs = createScreenshotSpecs(pagePaths)
  if (!Array.isArray(value) || value.length !== screenshotSpecs.length) {
    throw new AnalysisError(400, 'The visual evidence is incomplete.')
  }
  const screenshots = value.map((screenshot) => {
    const expected = screenshotSpecs.find((spec) =>
      spec.path === screenshot?.path && spec.device === screenshot?.device)
    if (!expected
      || screenshot.width !== expected.width
      || screenshot.height !== expected.height
      || typeof screenshot.dataUrl !== 'string'
      || screenshot.dataUrl.length > maxScreenshotDataUrlLength
      || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(screenshot.dataUrl)) {
      throw new AnalysisError(400, 'A screenshot is invalid or too large.')
    }
    return {
      ...expected,
      dataUrl: screenshot.dataUrl,
    }
  })
  const identifiers = screenshots.map(({ path, device }) => `${path}:${device}`)
  if (new Set(identifiers).size !== screenshotSpecs.length
    || screenshotSpecs.some(({ path, device }) => !identifiers.includes(`${path}:${device}`))) {
    throw new AnalysisError(400, 'The visual evidence is incomplete.')
  }
  return screenshots
}

function validateFunctionalChecks(value, pagePaths) {
  if (!value || !Array.isArray(value.links) || value.links.length > 40
    || !Array.isArray(value.externalLinks) || value.externalLinks.length > 40
    || !Array.isArray(value.interactions) || value.interactions.length > 20
    || !Array.isArray(value.forms) || value.forms.length > 20
    || !Array.isArray(value.navigation) || value.navigation.length > maxPublicPages
    || !Array.isArray(value.responsive) || value.responsive.length > maxPublicPages * 3
    || !Array.isArray(value.performance) || value.performance.length > maxPublicPages
    || !Number.isInteger(value.externalLinkCount)
    || value.externalLinkCount < 0 || value.externalLinkCount > 500
    || value.externalLinkCount < value.externalLinks.length) {
    throw new AnalysisError(400, 'The functional test results are invalid.')
  }
  const validateStatus = (check, label) => {
    if (!checkStatuses.has(check?.status)) {
      throw new AnalysisError(400, `A ${label} test result is invalid.`)
    }
    return {
      status: check.status,
      detail: boundedText(check.detail, 180),
    }
  }
  const validateNamedChecks = (checks, label) => checks.map((check) => ({
    name: requiredText(check?.name, 120, `${label} check name`),
    ...validateStatus(check, label),
  }))
  const validatePageChecks = (checks, label) => checks.map((check) => {
    if (!checkStatuses.has(check?.status) || !pagePaths.includes(check?.sourcePath)) {
      throw new AnalysisError(400, `A ${label} test result is invalid.`)
    }
    return {
      sourcePath: check.sourcePath,
      target: boundedText(check.target, 360),
      ...validateStatus(check, label),
    }
  })
  const externalLinks = validatePageChecks(value.externalLinks, 'external link').map((check) => {
    let url
    try {
      url = new URL(check.target)
    } catch {
      throw new AnalysisError(400, 'An external link test result has an invalid URL.')
    }
    if (!['http:', 'https:'].includes(url.protocol)
      || url.username || url.password || url.search || url.hash) {
      throw new AnalysisError(400, 'An external link test result has an unsafe URL.')
    }
    return { ...check, target: `${url.origin}${url.pathname}` }
  })
  return {
    links: value.links.map((check) => {
      if (!checkStatuses.has(check?.status) || !pagePaths.includes(check?.sourcePath)) {
        throw new AnalysisError(400, 'A link test result is invalid.')
      }
      return {
        sourcePath: check.sourcePath,
        target: requiredText(check.target, 240, 'an internal link target'),
        status: check.status,
        detail: boundedText(check.detail, 180),
      }
    }),
    externalLinks,
    interactions: validateNamedChecks(value.interactions, 'interaction'),
    forms: validateNamedChecks(value.forms, 'form'),
    navigation: validateNamedChecks(value.navigation, 'navigation'),
    responsive: validateNamedChecks(value.responsive, 'responsive'),
    performance: validateNamedChecks(value.performance, 'performance'),
    externalLinkCount: value.externalLinkCount,
  }
}

function validateFindings(value, agentId) {
  if (!Array.isArray(value)) throw new Error('The AI response is missing findings.')
  return value.slice(0, 5).map((finding) => {
    if (!priorities.has(finding?.priority)) throw new Error('The AI response contains an invalid priority.')
    const scope = requiredScope(finding?.scope, 'finding')
    if (agentId === 'ux' && !['desktop', 'mobile', 'cross-page'].includes(scope)) {
      throw new Error('The UI/UX response contains a finding without a viewport or cross-page scope.')
    }
    return {
      title: requiredText(finding?.title, 180, 'a finding title'),
      priority: finding.priority,
      scope,
      evidence: requiredText(finding?.evidence, 420, 'finding evidence'),
      recommendation: requiredText(finding?.recommendation, 500, 'a finding recommendation'),
    }
  })
}

export function validateSpecialistResult(result, agentId) {
  const visualAssessment = agentId === 'ux'
    ? {
      desktop: requiredText(result?.visualAssessment?.desktop, 360, 'a desktop visual assessment'),
      mobile: requiredText(result?.visualAssessment?.mobile, 360, 'a mobile visual assessment'),
      crossPageConsistency: requiredText(
        result?.visualAssessment?.crossPageConsistency,
        360,
        'a cross-page visual assessment',
      ),
    }
    : null
  return {
    summary: requiredText(result?.summary, 700, 'a specialist summary'),
    findings: validateFindings(result?.findings, agentId),
    visualAssessment,
  }
}

export function validateCoordinatorResult(result) {
  if (!Array.isArray(result?.priorityActions)) {
    throw new Error('The AI response is missing priority actions.')
  }
  if (result.priorityActions.length === 0) {
    throw new Error('The AI response contains no priority actions.')
  }
  const priorityActions = result.priorityActions.slice(0, 7).map((action) => {
    if (!priorities.has(action?.priority)) throw new Error('The AI response contains an invalid priority.')
    return {
      title: requiredText(action?.title, 180, 'an action title'),
      priority: action.priority,
      scope: requiredScope(action?.scope, 'action'),
      reason: requiredText(action?.reason, 420, 'an action rationale'),
      action: requiredText(action?.action, 500, 'an action recommendation'),
    }
  })
  const requiredList = (value, label) => {
    if (!Array.isArray(value)) throw new Error(`The AI response is missing ${label}.`)
    return value.slice(0, 5).map((item) => requiredText(item, 300, label))
  }
  return {
    summary: requiredText(result?.summary, 900, 'a coordinator summary'),
    strengths: requiredList(result?.strengths, 'a strength'),
    priorityActions,
    disagreements: requiredList(result?.disagreements, 'a point of disagreement'),
    nextSteps: requiredList(result?.nextSteps, 'a next step'),
  }
}
