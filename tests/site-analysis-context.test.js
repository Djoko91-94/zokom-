import assert from 'node:assert/strict'
import test from 'node:test'
import { collectSiteAnalysisContext } from '../vite-plugins/site-analysis-context.js'

test('builds a refreshed technical inventory without embedding source contents', () => {
  const context = collectSiteAnalysisContext(process.cwd())

  assert.ok(context.technologies.some(({ name }) => name === 'react'))
  assert.ok(context.components.some(({ name }) => name === 'SiteAnalysis'))
  assert.ok(context.modules.some(({ path, exports }) =>
    path === 'src/hooks/useYenly.js' && exports.includes('useYenly')))
  assert.ok(context.modules.every((module) => !Object.hasOwn(module, 'source')))
})
