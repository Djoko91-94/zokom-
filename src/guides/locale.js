export function getInitialLocale() {
  try {
    const language = localStorage.getItem('yenly-language')
    if (language === 'fr' || language === 'ja') return language
    if (language === 'zh' || language === 'zh-CN') return 'zh-CN'
  } catch (error) {
    console.warn('Yenly could not read the saved language.', error)
  }
  return 'en'
}
