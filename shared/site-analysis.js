export const maxPublicPages = 10
export const maxRequestBytes = 4 * 1024 * 1024
export const maxScreenshotDataUrlLength = 280_000

export function isPublicPagePath(path) {
  if (typeof path !== 'string' || path.length > 200 || !path.startsWith('/')) return false
  if (path.includes('//') || path.includes('\\') || path.includes('?') || path.includes('#')) return false
  if (path.split('/').includes('..')) return false
  return path === '/' || path.endsWith('/') || path.endsWith('.html')
}

export function createScreenshotSpecs(paths) {
  const guidePath = paths.find((path) => path.startsWith('/guide/'))
  return [
    ...paths.map((path) => ({ path, device: 'desktop', width: 1280, height: 800 })),
    { path: '/', device: 'mobile', width: 390, height: 844 },
    ...(guidePath && guidePath !== '/'
      ? [{ path: guidePath, device: 'mobile', width: 390, height: 844 }]
      : []),
  ]
}
