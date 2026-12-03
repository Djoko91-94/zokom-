import { readdirSync, readFileSync, statSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'

const virtualModuleId = 'virtual:yenly-site-analysis-context'
const resolvedVirtualModuleId = `\0${virtualModuleId}`
const sourceExtensions = new Set(['.js', '.jsx', '.ts', '.tsx', '.css'])

function listSourceFiles(root) {
  const files = []
  const visit = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules') continue
      const path = resolve(directory, entry.name)
      if (entry.isDirectory()) visit(path)
      else if (sourceExtensions.has(path.slice(path.lastIndexOf('.')))) files.push(path)
    }
  }
  visit(root)
  return files
}

function moduleKind(path) {
  if (path.startsWith('src/components/')) return 'ui-component'
  if (path.startsWith('src/hooks/')) return 'react-hook'
  if (path.startsWith('src/guides/')) return 'guide-module'
  if (path.startsWith('src/')) return 'application-module'
  if (path.startsWith('server/providers/')) return 'ai-provider'
  if (path.startsWith('server/site-analysis/')) return 'analysis-backend'
  if (path.startsWith('server/')) return 'server-module'
  if (path.startsWith('api/')) return 'api-handler'
  return 'build-configuration'
}

function exportedSymbols(source) {
  const pattern = /export\s+(?:default\s+)?(?:async\s+)?(?:function|class)\s+([\w$]+)|export\s+(?:const|let|var|class)\s+([\w$]+)/g
  const symbols = new Set()
  for (const match of source.matchAll(pattern)) {
    symbols.add(match[1] || match[2])
  }
  return [...symbols].sort()
}

export function collectSiteAnalysisContext(projectRoot) {
  const packageJson = JSON.parse(readFileSync(resolve(projectRoot, 'package.json'), 'utf8'))
  const technologies = [
    ...Object.entries(packageJson.dependencies || {}).map(([name, version]) => ({
      name,
      version,
      scope: 'runtime',
    })),
    ...Object.entries(packageJson.devDependencies || {}).map(([name, version]) => ({
      name,
      version,
      scope: 'development',
    })),
  ].sort((first, second) => first.name.localeCompare(second.name))

  const sourceRoots = [
    resolve(projectRoot, 'src'),
    resolve(projectRoot, 'server'),
    resolve(projectRoot, 'api'),
  ].filter((path) => statSync(path, { throwIfNoEntry: false })?.isDirectory())
  const sourceFiles = sourceRoots.flatMap(listSourceFiles)
  sourceFiles.push(resolve(projectRoot, 'vite.config.js'))
  const modules = sourceFiles.map((absolutePath) => {
    const path = relative(projectRoot, absolutePath).split(sep).join('/')
    const source = readFileSync(absolutePath, 'utf8')
    return {
      path,
      kind: moduleKind(path),
      exports: exportedSymbols(source),
    }
  }).sort((first, second) => first.path.localeCompare(second.path))

  const components = modules.flatMap((module) => module.exports
    .filter((name) => /^[A-Z]/.test(name) && module.path.startsWith('src/'))
    .map((name) => ({ name, file: module.path })))

  return {
    project: packageJson.name,
    technologies,
    components,
    modules,
    buildTools: {
      scripts: Object.fromEntries(
        Object.entries(packageJson.scripts || {})
          .filter(([name]) => ['build', 'dev', 'test'].includes(name)),
      ),
    },
  }
}

export function siteAnalysisContextPlugin(projectRoot) {
  const watchedRoots = [
    resolve(projectRoot, 'src'),
    resolve(projectRoot, 'server'),
    resolve(projectRoot, 'api'),
    resolve(projectRoot, 'package.json'),
    resolve(projectRoot, 'vite.config.js'),
  ]
  const isWatchedPath = (path) => watchedRoots.some((root) => {
    const relativePath = relative(root, path)
    return relativePath === '' || (!relativePath.startsWith(`..${sep}`) && relativePath !== '..')
  })

  return {
    name: 'yenly-site-analysis-context',
    resolveId(id) {
      if (id === virtualModuleId) return resolvedVirtualModuleId
    },
    load(id) {
      if (id === resolvedVirtualModuleId) {
        return `export default ${JSON.stringify(collectSiteAnalysisContext(projectRoot))}`
      }
    },
    configureServer(server) {
      server.watcher.add(watchedRoots)
      let contextSnapshot = JSON.stringify(collectSiteAnalysisContext(projectRoot))
      const refreshContext = (path) => {
        if (!isWatchedPath(resolve(path))) return
        const nextSnapshot = JSON.stringify(collectSiteAnalysisContext(projectRoot))
        if (nextSnapshot === contextSnapshot) return
        contextSnapshot = nextSnapshot
        const module = server.moduleGraph.getModuleById(resolvedVirtualModuleId)
        if (module) server.moduleGraph.invalidateModule(module)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', refreshContext)
      server.watcher.on('change', refreshContext)
      server.watcher.on('unlink', refreshContext)
    },
  }
}
