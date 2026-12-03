import { useEffect, useState } from 'react'
import { useLocale } from 'react-intlayer'
import { toJpeg } from 'html-to-image'
import { isSupabaseConfigured, supabase } from '../supabase.js'
import projectContext from 'virtual:yenly-site-analysis-context'
import {
  createScreenshotSpecs,
  isPublicPagePath,
  maxPublicPages,
  maxScreenshotDataUrlLength,
} from '../../shared/site-analysis.js'
const preferenceStorageKeys = ['yenly-theme-mode', 'yenly-result-currency', 'yenly-language']

const translations = {
  fr: {
    eyebrow: 'PHASE 4 · TESTS ET VÉRIFICATION',
    title: 'Une analyse croisée de Yenly',
    description: 'Cinq spécialistes évaluent le site ; le rapport inclut aussi les tests automatiques des liens, interactions, formulaires, affichages et chargements.',
    analyze: 'Lancer l’analyse du site',
    analyzing: 'Analyse en cours…',
    privacy: 'Après votre confirmation, les captures, textes publics, métadonnées et résultats des contrôles sont envoyés à OpenAI. Seuls les liens HTTP(S) publics sont testés, sans cookies, référent ni paramètres d’URL ; les hôtes locaux ou privés ne sont pas contactés et le statut HTTP peut rester inaccessible au navigateur. Les fichiers source restent locaux : seuls les noms de fichiers, composants, technologies et constats techniques ciblés sont transmis, jamais leur contenu. Les valeurs des formulaires, comptes, avis dynamiques et photos séparées sont exclus. Les captures simulent des vues, pas un appareil mobile réel.',
    consent: 'J’accepte les contrôles du site, y compris les requêtes vers les liens externes, et l’envoi de leurs résultats à OpenAI.',
    consentRequired: 'Confirmez l’envoi des captures et des contrôles pour continuer.',
    checksTitle: 'Contrôles du site exécutés',
    visualEvidence: 'Captures d’écran transmises',
    linkChecks: 'Liens internes vérifiés',
    externalLinkChecks: 'Liens externes publics testés (40 URL uniques maximum)',
    interactionChecks: 'Boutons et interactions',
    formChecks: 'Formulaires',
    navigationChecks: 'Navigation des pages',
    responsiveChecks: 'Affichage responsive',
    performanceChecks: 'Chargement et performances',
    issues: 'problèmes',
    noFormsVisible: 'Aucun formulaire public visible à tester.',
    passed: 'Réussi',
    failed: 'Échec',
    skipped: 'Non vérifié',
    noDetails: 'Aucun détail supplémentaire.',
    signIn: 'Connectez-vous ou créez un compte dans l’annuaire pour lancer une analyse.',
    signInLink: 'Ouvrir l’annuaire et se connecter',
    setup: 'L’analyse nécessite la configuration de Supabase et du service IA.',
    success: 'Analyse terminée.',
    failure: 'L’analyse a échoué. Vérifiez la configuration ou réessayez plus tard.',
    quota: 'La limite de trois analyses par jour et par compte est atteinte.',
    pageLimit: `Le plan du site dépasse ${maxPublicPages} pages. L’analyse accepte au maximum ${maxPublicPages} pages.`,
    coordinator: 'Synthèse du coordinateur',
    strengths: 'Points forts',
    actions: 'Actions recommandées',
    visualAssessment: 'Évaluation visuelle',
    visualConsistency: 'Cohérence entre les pages',
    scope: 'Périmètre',
    scopes: {
      desktop: 'Ordinateur',
      mobile: 'Mobile',
      'cross-page': 'Entre les pages',
      'site-wide': 'Tout le site',
    },
    disagreements: 'Points de vue à arbitrer',
    nextSteps: 'Étapes suivantes',
    evidence: 'Éléments observés',
    recommendation: 'Recommandation',
    priority: { high: 'Priorité haute', medium: 'Priorité moyenne', low: 'Priorité basse' },
    viewport: 'Analyse lancée depuis',
    desktop: 'ordinateur',
    mobile: 'mobile',
    codeAssistantTitle: 'Propositions de code locales',
    codeAssistantDescription: 'Choisissez les fichiers à analyser avec Ollama sur cet ordinateur. Leur contenu ne sera pas envoyé à OpenAI.',
    codeAssistantDisabled: 'Assistant désactivé. Activez LOCAL_CODE_ASSISTANT_ENABLED dans .env.local pour le configurer.',
    codeAssistantChecking: 'Vérification du modèle local…',
    codeAssistantModel: 'Modèle local',
    codeAssistantRecommendations: 'Recommandations à traiter',
    codeAssistantSelectRecommendations: 'Sélectionnez les recommandations des spécialistes à transmettre au générateur local.',
    codeAssistantNoRecommendations: 'Aucune recommandation disponible.',
    codeAssistantFiles: 'Fichiers source autorisés',
    codeAssistantFileConsent: 'J’autorise l’envoi des fichiers et recommandations sélectionnés à Ollama local sur cet ordinateur.',
    codeAssistantGenerate: 'Générer une proposition',
    codeAssistantGenerating: 'Génération locale en cours…',
    codeAssistantProposal: 'Proposition locale',
    codeAssistantReview: 'Diff proposé',
    codeAssistantApplyConsent: 'J’ai relu les fichiers, différences et explications, et j’approuve leur application.',
    codeAssistantApply: 'Appliquer les modifications',
    codeAssistantApplying: 'Application et tests en cours…',
    codeAssistantReject: 'Refuser la proposition',
    codeAssistantRejecting: 'Refus en cours…',
    codeAssistantUndoConsent: 'Je confirme l’annulation de cette modification.',
    codeAssistantUndo: 'Annuler la modification',
    codeAssistantUndoing: 'Annulation et tests en cours…',
    codeAssistantTestResult: 'Vérifications automatiques après modification',
    codeAssistantPassed: 'Tests réussis',
    codeAssistantFailed: 'Échec des tests',
    codeAssistantOutput: 'Détails des vérifications',
    codeAssistantNoFiles: 'Aucun fichier source autorisé à proposer.',
    codeAssistantTooLarge: 'Dépasse la limite de taille de sélection',
  },
  en: {
    eyebrow: 'PHASE 4 · SITE TESTING & VERIFICATION',
    title: 'A cross-functional review of Yenly',
    description: 'Five specialists review the site; the report also checks links, interactions, forms, responsive layouts and loading.',
    analyze: 'Run site analysis',
    analyzing: 'Analysis in progress…',
    privacy: 'After you confirm, screenshots, public page text, metadata and check results are sent to OpenAI. Only public HTTP(S) links are tested, without cookies, a referrer, or URL query parameters; local/private hosts are not contacted, and the browser may hide HTTP status. Source files stay local: only file names, components, technologies and targeted technical findings are shared, never source contents. Form values, accounts, dynamic reviews and separate photos are excluded. Screenshots emulate viewports, not real devices.',
    consent: 'I agree to the site checks, including requests to external links, and to sending their results to OpenAI.',
    consentRequired: 'Confirm screenshot and check sharing before continuing.',
    checksTitle: 'Site checks performed',
    visualEvidence: 'Screenshots sent',
    linkChecks: 'Internal links checked',
    externalLinkChecks: 'Public external links tested (up to 40 unique URLs)',
    interactionChecks: 'Buttons and interactions',
    formChecks: 'Forms',
    navigationChecks: 'Page navigation',
    responsiveChecks: 'Responsive layouts',
    performanceChecks: 'Loading and performance',
    issues: 'issues',
    noFormsVisible: 'No visible public forms to test.',
    passed: 'Passed',
    failed: 'Failed',
    skipped: 'Not checked',
    noDetails: 'No additional details.',
    signIn: 'Sign in or create an account in the directory to run an analysis.',
    signInLink: 'Open the directory and sign in',
    setup: 'Analysis requires Supabase and the AI service to be configured.',
    success: 'Analysis complete.',
    failure: 'Analysis failed. Check the configuration or try again later.',
    quota: 'The limit of three analyses per account per day has been reached.',
    pageLimit: `The sitemap exceeds ${maxPublicPages} pages. Analysis currently supports at most ${maxPublicPages}.`,
    coordinator: 'Coordinator summary',
    strengths: 'Strengths',
    actions: 'Recommended actions',
    visualAssessment: 'Visual assessment',
    visualConsistency: 'Cross-page consistency',
    scope: 'Scope',
    scopes: {
      desktop: 'Desktop',
      mobile: 'Mobile',
      'cross-page': 'Cross-page',
      'site-wide': 'Site-wide',
    },
    disagreements: 'Points to resolve',
    nextSteps: 'Next steps',
    evidence: 'Observed evidence',
    recommendation: 'Recommendation',
    priority: { high: 'High priority', medium: 'Medium priority', low: 'Low priority' },
    viewport: 'Analysis started on',
    desktop: 'desktop',
    mobile: 'mobile',
    codeAssistantTitle: 'Local code proposals',
    codeAssistantDescription: 'Choose files to analyze with Ollama on this computer. Their contents are not sent to OpenAI.',
    codeAssistantDisabled: 'Assistant disabled. Set LOCAL_CODE_ASSISTANT_ENABLED in .env.local to configure it.',
    codeAssistantChecking: 'Checking the local model…',
    codeAssistantModel: 'Local model',
    codeAssistantRecommendations: 'Recommendations to address',
    codeAssistantSelectRecommendations: 'Select specialist recommendations to send to the local generator.',
    codeAssistantNoRecommendations: 'No recommendations are available.',
    codeAssistantFiles: 'Allowed source files',
    codeAssistantFileConsent: 'I authorize sending the selected files and recommendations to local Ollama on this computer.',
    codeAssistantGenerate: 'Generate proposal',
    codeAssistantGenerating: 'Generating locally…',
    codeAssistantProposal: 'Local proposal',
    codeAssistantReview: 'Proposed diff',
    codeAssistantApplyConsent: 'I reviewed the files, diffs, and explanations and approve applying them.',
    codeAssistantApply: 'Apply changes',
    codeAssistantApplying: 'Applying changes and running tests…',
    codeAssistantReject: 'Reject proposal',
    codeAssistantRejecting: 'Rejecting…',
    codeAssistantUndoConsent: 'I confirm undoing this change.',
    codeAssistantUndo: 'Undo change',
    codeAssistantUndoing: 'Undoing changes and running tests…',
    codeAssistantTestResult: 'Automated checks after changes',
    codeAssistantPassed: 'Tests passed',
    codeAssistantFailed: 'Tests failed',
    codeAssistantOutput: 'Check details',
    codeAssistantNoFiles: 'No allowed source files are available for proposals.',
    codeAssistantTooLarge: 'Exceeds the selection size limit',
  },
  ja: {
    eyebrow: 'フェーズ4 · サイトのテストと検証',
    title: 'Yenlyを多角的に分析',
    description: '5人の専門エージェントがサイトを分析し、リンク、操作、フォーム、レスポンシブ表示、読み込みも検証します。',
    analyze: 'サイト分析を開始',
    analyzing: '分析中…',
    privacy: '確認後、スクリーンショット、公開テキスト、メタデータ、チェック結果をOpenAIに送信します。公開HTTP(S)リンクのみCookie、リファラー、URLパラメーターなしでテストし、ローカルやプライベートホストには接続しません。ブラウザーの制約によりHTTPステータスを取得できない場合があります。ソースファイルはローカルに保持し、ファイル名、コンポーネント、技術情報、技術的な所見のみ共有します。フォームの入力値、アカウント、動的なレビュー、個別の写真は送信しません。スクリーンショットは画面幅を模擬したものです。',
    consent: '外部リンクへのリクエストを含むサイトチェックと、その結果のOpenAIへの送信に同意します。',
    consentRequired: '続行するには、スクリーンショットとチェック結果の送信に同意してください。',
    checksTitle: '実行したサイトチェック',
    visualEvidence: '送信したスクリーンショット',
    linkChecks: '確認した内部リンク',
    externalLinkChecks: 'テストした公開外部リンク（URLは最大40件）',
    interactionChecks: 'ボタンと操作',
    formChecks: 'フォーム',
    navigationChecks: 'ページナビゲーション',
    responsiveChecks: 'レスポンシブ表示',
    performanceChecks: '読み込みとパフォーマンス',
    issues: '件の問題',
    noFormsVisible: 'テスト可能な公開フォームはありません。',
    passed: '成功',
    failed: '失敗',
    skipped: '未確認',
    noDetails: '追加情報はありません。',
    signIn: '分析を開始するには、ディレクトリでログインまたはアカウントを作成してください。',
    signInLink: 'ディレクトリを開いてログイン',
    setup: '分析にはSupabaseとAIサービスの設定が必要です。',
    success: '分析が完了しました。',
    failure: '分析に失敗しました。設定を確認するか、後でもう一度お試しください。',
    quota: '1アカウントあたり1日3回の分析上限に達しました。',
    pageLimit: `サイトマップが${maxPublicPages}ページを超えています。分析できるページは最大${maxPublicPages}件です。`,
    coordinator: 'コーディネーターの総括',
    strengths: '強み',
    actions: '推奨アクション',
    visualAssessment: '視覚評価',
    visualConsistency: 'ページ間の一貫性',
    scope: '対象',
    scopes: {
      desktop: 'デスクトップ',
      mobile: 'モバイル',
      'cross-page': 'ページ間',
      'site-wide': 'サイト全体',
    },
    disagreements: '要検討の相違点',
    nextSteps: '次のステップ',
    evidence: '確認された根拠',
    recommendation: '推奨事項',
    priority: { high: '優先度：高', medium: '優先度：中', low: '優先度：低' },
    viewport: '分析環境',
    desktop: 'デスクトップ',
    mobile: 'モバイル',
    codeAssistantTitle: 'ローカルコード提案',
    codeAssistantDescription: 'このコンピューターのOllamaで分析するファイルを選択してください。内容はOpenAIに送信されません。',
    codeAssistantDisabled: '.env.localでLOCAL_CODE_ASSISTANT_ENABLEDを有効にして設定してください。',
    codeAssistantChecking: 'ローカルモデルを確認中…',
    codeAssistantModel: 'ローカルモデル',
    codeAssistantRecommendations: '対応する推奨事項',
    codeAssistantSelectRecommendations: 'ローカル生成モデルに送信する専門家の推奨事項を選択してください。',
    codeAssistantNoRecommendations: '利用可能な推奨事項はありません。',
    codeAssistantFiles: '利用可能なソースファイル',
    codeAssistantFileConsent: '選択したファイルと推奨事項をこのコンピューターのローカルOllamaに送信することを許可します。',
    codeAssistantGenerate: '提案を生成',
    codeAssistantGenerating: 'ローカルで生成中…',
    codeAssistantProposal: 'ローカル提案',
    codeAssistantReview: '変更差分',
    codeAssistantApplyConsent: 'ファイル、差分、説明を確認し、適用を承認します。',
    codeAssistantApply: '変更を適用',
    codeAssistantApplying: '変更を適用してテスト中…',
    codeAssistantReject: '提案を拒否',
    codeAssistantRejecting: '拒否中…',
    codeAssistantUndoConsent: 'この変更を取り消すことを確認します。',
    codeAssistantUndo: '変更を取り消す',
    codeAssistantUndoing: '変更を取り消してテスト中…',
    codeAssistantTestResult: '変更後の自動検証',
    codeAssistantPassed: 'テスト成功',
    codeAssistantFailed: 'テスト失敗',
    codeAssistantOutput: '検証の詳細',
    codeAssistantNoFiles: '提案に利用できるソースファイルがありません。',
    codeAssistantTooLarge: '選択サイズの上限を超えています',
  },
  'zh-CN': {
    eyebrow: '阶段 4 · 网站测试与验证',
    title: '多角色协同评估 Yenly',
    description: '五位专业代理分别评估网站；报告还会检查链接、交互、表单、响应式布局和加载表现。',
    analyze: '开始分析网站',
    analyzing: '正在分析…',
    privacy: '确认后，截图、公开文本、元数据和检查结果将发送给 OpenAI。仅测试公开 HTTP(S) 链接，且不携带 Cookie、来源页或 URL 查询参数；不会请求本地或私有主机，浏览器也可能无法读取 HTTP 状态。源文件保留在本地；仅共享文件名、组件、技术信息和针对性的技术发现，不发送源代码内容。表单值、账户、动态评论和单独的照片不会发送。截图仅模拟视口。',
    consent: '我同意执行网站检查（包括请求外部链接）并将检查结果发送给 OpenAI。',
    consentRequired: '继续前请确认同意发送截图和检查结果。',
    checksTitle: '已执行的网站检查',
    visualEvidence: '已发送截图',
    linkChecks: '已检查的站内链接',
    externalLinkChecks: '已测试的公开外部链接（最多 40 个唯一网址）',
    interactionChecks: '按钮与交互',
    formChecks: '表单',
    navigationChecks: '页面导航',
    responsiveChecks: '响应式布局',
    performanceChecks: '加载与性能',
    issues: '个问题',
    noFormsVisible: '没有可测试的公开表单。',
    passed: '通过',
    failed: '失败',
    skipped: '未检查',
    noDetails: '没有其他详情。',
    signIn: '请先在目录中登录或创建账户，然后开始分析。',
    signInLink: '打开目录并登录',
    setup: '分析需要配置 Supabase 和 AI 服务。',
    success: '分析已完成。',
    failure: '分析失败。请检查配置或稍后重试。',
    quota: '已达到每个账户每天三次的分析上限。',
    pageLimit: `站点地图超过 ${maxPublicPages} 个页面。当前最多分析 ${maxPublicPages} 个页面。`,
    coordinator: '协调员总结',
    strengths: '优势',
    actions: '建议行动',
    visualAssessment: '视觉评估',
    visualConsistency: '页面间一致性',
    scope: '范围',
    scopes: {
      desktop: '桌面端',
      mobile: '移动端',
      'cross-page': '跨页面',
      'site-wide': '全站',
    },
    disagreements: '需要协调的观点',
    nextSteps: '后续步骤',
    evidence: '观察依据',
    recommendation: '建议',
    priority: { high: '高优先级', medium: '中优先级', low: '低优先级' },
    viewport: '分析设备',
    desktop: '桌面设备',
    mobile: '移动设备',
    codeAssistantTitle: '本地代码建议',
    codeAssistantDescription: '选择要由此电脑上的 Ollama 分析的文件。文件内容不会发送给 OpenAI。',
    codeAssistantDisabled: '助手已禁用。请在 .env.local 中启用 LOCAL_CODE_ASSISTANT_ENABLED 进行配置。',
    codeAssistantChecking: '正在检查本地模型…',
    codeAssistantModel: '本地模型',
    codeAssistantRecommendations: '待处理的建议',
    codeAssistantSelectRecommendations: '选择要发送给本地生成器的专业建议。',
    codeAssistantNoRecommendations: '没有可用的建议。',
    codeAssistantFiles: '允许访问的源文件',
    codeAssistantFileConsent: '我授权将所选文件和建议发送给此电脑上的本地 Ollama。',
    codeAssistantGenerate: '生成建议',
    codeAssistantGenerating: '正在本地生成…',
    codeAssistantProposal: '本地建议',
    codeAssistantReview: '建议的差异',
    codeAssistantApplyConsent: '我已查看文件、差异和说明，并批准应用这些修改。',
    codeAssistantApply: '应用修改',
    codeAssistantApplying: '正在应用修改并运行测试…',
    codeAssistantReject: '拒绝建议',
    codeAssistantRejecting: '正在拒绝…',
    codeAssistantUndoConsent: '我确认撤销此修改。',
    codeAssistantUndo: '撤销修改',
    codeAssistantUndoing: '正在撤销并运行测试…',
    codeAssistantTestResult: '修改后的自动检查',
    codeAssistantPassed: '测试通过',
    codeAssistantFailed: '测试失败',
    codeAssistantOutput: '检查详情',
    codeAssistantNoFiles: '没有可用于生成建议的源文件。',
    codeAssistantTooLarge: '超出所选文件大小限制',
  },
}

function cleanText(value) {
  return (value || '')
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[email redacted]')
    .replace(/\s+/g, ' ')
    .trim()
}

function collectSeoMetadata(documentCopy) {
  return [...documentCopy.querySelectorAll('meta[name],meta[property]')]
    .map((element) => ({
      key: cleanText(element.getAttribute('property') || element.getAttribute('name')).toLowerCase(),
      value: cleanText(element.getAttribute('content')),
    }))
    .filter(({ key, value }) =>
      /^(description|keywords|robots|googlebot|bingbot|og:|twitter:|article:)/i.test(key) && value)
    .slice(0, 30)
    .map(({ key, value }) => {
      if (/(?:image|:url)$/i.test(key)) {
        try {
          const url = new URL(value, window.location.origin)
          if (!['http:', 'https:'].includes(url.protocol)) return null
          return {
            key,
            value: url.origin === window.location.origin
              ? url.pathname
              : `${url.hostname}${url.pathname}`,
          }
        } catch {
          return null
        }
      }
      return { key, value: value.slice(0, 360) }
    })
    .filter(Boolean)
}

function sleep(milliseconds) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds))
}

class PublicPageLimitError extends Error {}

async function discoverPublicPaths() {
  const response = await fetch('/sitemap.xml', {
    cache: 'no-store',
    credentials: 'same-origin',
    redirect: 'error',
  })
  if (!response.ok || new URL(response.url).origin !== window.location.origin) {
    throw new Error('Could not read the public sitemap.')
  }
  const sitemap = new DOMParser().parseFromString(await response.text(), 'application/xml')
  if (sitemap.querySelector('parsererror')) throw new Error('The public sitemap is invalid.')

  const paths = ['/']
  const locations = [...sitemap.getElementsByTagNameNS('*', 'loc')]
  if (locations.length === 0) throw new Error('The public sitemap contains no pages.')
  locations.forEach((location) => {
    const url = new URL(location.textContent.trim())
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) return
    if (isPublicPagePath(url.pathname) && !paths.includes(url.pathname)) paths.push(url.pathname)
  })
  if (paths.length > maxPublicPages) {
    throw new PublicPageLimitError(`The public sitemap contains more than ${maxPublicPages} pages.`)
  }
  return paths
}

function saveYenlyStorage() {
  try {
    const snapshot = new Map()
    preferenceStorageKeys.forEach((key) => snapshot.set(key, localStorage.getItem(key)))
    return snapshot
  } catch (error) {
    console.warn('Yenly could not snapshot local preferences before browser checks.', error)
    return null
  }
}

function restoreYenlyStorage(snapshot) {
  if (!snapshot) return
  try {
    snapshot.forEach((value, key) => {
      if (value === null) localStorage.removeItem(key)
      else localStorage.setItem(key, value)
    })
  } catch (error) {
    console.error('Yenly could not restore local preferences after browser checks.', error)
  }
}

async function loadAnalysisFrame(path, width, height) {
  const startedAt = performance.now()
  const frame = document.createElement('iframe')
  frame.title = `Yenly analysis preview ${path}`
  frame.tabIndex = -1
  frame.setAttribute('aria-hidden', 'true')
  Object.assign(frame.style, {
    position: 'fixed',
    left: '-20000px',
    top: '0',
    width: `${width}px`,
    height: `${height}px`,
    border: '0',
    opacity: '0',
    pointerEvents: 'none',
  })

  try {
    await new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => reject(new Error(`Timed out loading ${path}.`)), 15000)
      frame.addEventListener('load', () => {
        window.clearTimeout(timer)
        resolve()
      }, { once: true })
      frame.addEventListener('error', () => {
        window.clearTimeout(timer)
        reject(new Error(`Could not load ${path} for analysis.`))
      }, { once: true })
      const frameUrl = new URL(path, window.location.origin)
      frameUrl.searchParams.set('_yenly_analysis', '1')
      frame.src = frameUrl.href
      document.body.append(frame)
    })
  } catch (error) {
    frame.remove()
    throw error
  }

  for (let attempt = 0; attempt < 120; attempt += 1) {
    if (frame.contentDocument?.querySelector('main')) {
      frame.analysisReadyMs = Math.round(performance.now() - startedAt)
      return frame
    }
    await sleep(100)
  }
  frame.remove()
  throw new Error(`The page ${path} did not finish rendering.`)
}

function removePersonalizedContent(frameDocument) {
  frameDocument.querySelectorAll(
    '#review-app,#review-setup-message,.account-panel,.review-list,.review-form,.selected-place-panel,.moderator-panel,.site-analysis,form',
  ).forEach((node) => node.remove())
  frameDocument.querySelectorAll('input,textarea').forEach((input) => {
    if (input.id === 'amount') input.value = '10000'
    else if (input.id === 'result') input.value = ''
    else input.remove()
  })
}

async function captureScreenshots(paths) {
  const screenshots = []
  const navigationChecks = []
  const responsiveChecks = []
  const performanceChecks = []
  for (const spec of createScreenshotSpecs(paths)) {
    const frame = await loadAnalysisFrame(spec.path, spec.width, spec.height)
    try {
      const frameDocument = frame.contentDocument
      if (spec.device === 'desktop') {
        const title = cleanText(frameDocument.title)
        navigationChecks.push({
          name: spec.path,
          status: title ? 'passed' : 'failed',
          detail: `Rendered main content; title=${Boolean(title)}.`,
        })
        performanceChecks.push(measurePagePerformance(frame, spec.path))
        responsiveChecks.push(...await checkResponsiveViewports(frame, spec.path))
      }
      removePersonalizedContent(frameDocument)
      await Promise.race([
        frameDocument.fonts?.ready || Promise.resolve(),
        sleep(2500),
      ])
      const dataUrl = await toJpeg(frameDocument.documentElement, {
        backgroundColor: '#f8f8f5',
        cacheBust: true,
        height: spec.height,
        pixelRatio: 0.7,
        quality: 0.55,
        style: {
          height: `${spec.height}px`,
          overflow: 'hidden',
          width: `${spec.width}px`,
        },
        width: spec.width,
      })
      if (dataUrl.length > maxScreenshotDataUrlLength) {
        throw new Error(`The ${spec.device} screenshot for ${spec.path} exceeds the upload limit.`)
      }
      screenshots.push({ ...spec, dataUrl })
    } finally {
      frame.remove()
    }
  }
  return { screenshots, navigationChecks, responsiveChecks, performanceChecks }
}

function collectPage(path) {
  const pageHtml = path === '/'
    ? Promise.resolve(document.documentElement.outerHTML)
    : fetch(path, { credentials: 'same-origin', redirect: 'error' }).then(async (response) => {
      if (!response.ok || new URL(response.url).origin !== window.location.origin) {
        throw new Error(`Could not read ${path}.`)
      }
      return response.text()
    })
  return pageHtml
    .then(async (response) => {
      const documentCopy = new DOMParser().parseFromString(response, 'text/html')
      const content = documentCopy.querySelector('main') || documentCopy.body
      const controls = [...content.querySelectorAll('button,input,select,textarea,[role="button"]')]
        .slice(0, 40)
        .map((control) => {
          const label = [...content.querySelectorAll('label')]
            .find((candidate) => candidate.htmlFor === control.id || candidate.contains(control))
          return {
            kind: control.tagName.toLowerCase(),
            label: cleanText(
              control.getAttribute('aria-label')
              || control.getAttribute('title')
              || label?.textContent
              || control.textContent,
            ).slice(0, 100),
            role: cleanText(control.getAttribute('role')).slice(0, 40),
            type: cleanText(control.getAttribute('type')).slice(0, 30),
            disabled: control.disabled === true,
          }
        })
      content.querySelectorAll(
        'script,style,noscript,form,input,textarea,select,#review-app,#review-setup-message,.account-panel,.review-list,.review-form,.selected-place-panel,.site-analysis',
      ).forEach((node) => node.remove())
      const links = [...content.querySelectorAll('a[href]')].slice(0, 16).map((link) => {
        const target = new URL(link.getAttribute('href'), window.location.origin)
        const isInternal = target.origin === window.location.origin
        return {
          label: cleanText(link.textContent).slice(0, 100),
          target: isInternal
            ? `${target.pathname}${target.hash}`
            : ['http:', 'https:'].includes(target.protocol)
              ? `${target.origin}${target.pathname}`
              : target.protocol,
          internal: isInternal,
        }
      })
      const images = [...content.querySelectorAll('img')].slice(0, 12).map((image) => {
        const source = new URL(image.getAttribute('src') || '', window.location.origin)
        const altProvided = image.hasAttribute('alt')
        const alt = cleanText(image.getAttribute('alt')).slice(0, 160)
        return {
          alt,
          source: source.origin === window.location.origin
            ? source.pathname
            : ['http:', 'https:'].includes(source.protocol)
              ? `${source.hostname}${source.pathname}`
              : source.protocol,
          altProvided,
          decorative: altProvided && !alt,
        }
      })
      return {
        path,
        title: cleanText(documentCopy.title),
        description: cleanText(documentCopy.querySelector('meta[name="description"]')?.content),
        canonical: cleanText(documentCopy.querySelector('link[rel="canonical"]')?.getAttribute('href')),
        seo: {
          language: cleanText(documentCopy.documentElement.lang),
          metadata: collectSeoMetadata(documentCopy),
        },
        headings: [...content.querySelectorAll('h1,h2,h3')].slice(0, 12).map((heading) => ({
          level: heading.tagName.toLowerCase(),
          text: cleanText(heading.textContent).slice(0, 180),
        })),
        links,
        controls,
        images,
        text: cleanText(content.textContent).slice(0, 1800),
      }
    })
}

async function checkInternalLinks(pages) {
  const targets = new Map()
  pages.forEach((page) => page.links.forEach((link) => {
    if (!link.internal) return
    if (!targets.has(link.target)) targets.set(link.target, page.path)
  }))

  const checks = []
  for (const [target, sourcePath] of [...targets].slice(0, 40)) {
    try {
      const url = new URL(target, window.location.origin)
      const response = await fetch(url.pathname, {
        cache: 'no-store',
        credentials: 'same-origin',
        redirect: 'error',
      })
      let detail = `HTTP ${response.status}`
      let isValid = response.ok && new URL(response.url).origin === window.location.origin
      if (isValid) {
        const documentCopy = new DOMParser().parseFromString(await response.text(), 'text/html')
        isValid = Boolean(documentCopy.querySelector('main'))
        if (!isValid) detail = 'The destination did not render a main content region.'
        if (isValid && url.hash) {
          const anchor = decodeURIComponent(url.hash.slice(1))
          isValid = Boolean(documentCopy.getElementById(anchor))
          if (!isValid) detail = `Missing anchor ${url.hash}.`
        }
      }
      checks.push({
        sourcePath,
        target,
        status: isValid ? 'passed' : 'failed',
        detail,
      })
    } catch (error) {
      checks.push({
        sourcePath,
        target,
        status: 'failed',
        detail: error instanceof Error ? error.message.slice(0, 180) : 'Navigation request failed.',
      })
    }
  }
  return checks
}

async function mapWithConcurrency(items, concurrency, callback) {
  const results = new Array(items.length)
  let nextIndex = 0
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (nextIndex < items.length) {
      const index = nextIndex
      nextIndex += 1
      results[index] = await callback(items[index])
    }
  }))
  return results
}

async function checkExternalLinks(pages) {
  const targets = new Map()
  pages.forEach((page) => page.links.forEach((link) => {
    if (link.internal || !/^https?:\/\//i.test(link.target)) return
    const target = link.target
    if (!targets.has(target)) targets.set(target, page.path)
  }))

  return mapWithConcurrency([...targets].slice(0, 40), 4, async ([target, sourcePath]) => {
    let url
    try {
      url = new URL(target)
    } catch {
      return {
        sourcePath,
        target,
        status: 'skipped',
        detail: 'This link is not an HTTP(S) page and was not requested.',
      }
    }
    if (!['http:', 'https:'].includes(url.protocol)) {
      return {
        sourcePath,
        target,
        status: 'skipped',
        detail: 'This link is not an HTTP(S) page and was not requested.',
      }
    }
    const hostname = url.hostname.toLowerCase().replace(/\.$/, '')
    if (!hostname.includes('.')
      || hostname.startsWith('[')
      || /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname)
      || ['.localhost', '.local', '.internal', '.test', '.lan', '.home', '.intranet'].some((suffix) =>
        hostname === suffix.slice(1) || hostname.endsWith(suffix))) {
      return {
        sourcePath,
        target,
        status: 'skipped',
        detail: 'Local, private, or non-public hosts are not requested.',
      }
    }

    url.search = ''
    url.hash = ''
    url.username = ''
    url.password = ''
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 5000)
    try {
      const response = await fetch(url.href, {
        cache: 'no-store',
        credentials: 'omit',
        method: 'HEAD',
        redirect: 'follow',
        referrerPolicy: 'no-referrer',
        signal: controller.signal,
      })
      const cannotVerifyStatus = [401, 403, 405, 429, 501].includes(response.status)
      return {
        sourcePath,
        target: `${url.origin}${url.pathname}`,
        status: response.ok ? 'passed' : cannotVerifyStatus ? 'skipped' : 'failed',
        detail: `HTTP ${response.status}`,
      }
    } catch (error) {
      return {
        sourcePath,
        target: `${url.origin}${url.pathname}`,
        status: 'skipped',
        detail: error?.name === 'AbortError'
          ? 'External request timed out; HTTP status could not be confirmed.'
          : 'Browser could not read the cross-origin response; CORS or network failure is possible.',
      }
    } finally {
      window.clearTimeout(timer)
    }
  })
}

function settleFrame(frame) {
  return new Promise((resolve) => frame.contentWindow.requestAnimationFrame(() =>
    frame.contentWindow.requestAnimationFrame(resolve)))
}

async function checkResponsiveViewports(frame, path) {
  const checks = []
  const previousSize = { width: frame.style.width, height: frame.style.height }
  const viewports = [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1280, height: 800 },
  ]
  try {
    for (const viewport of viewports) {
      frame.style.width = `${viewport.width}px`
      frame.style.height = `${viewport.height}px`
      await settleFrame(frame)
      const frameDocument = frame.contentDocument
      const main = frameDocument.querySelector('main')
      const frameWidth = frame.contentWindow.innerWidth
      const contentWidth = Math.max(
        frameDocument.documentElement.scrollWidth,
        frameDocument.body?.scrollWidth || 0,
        main?.scrollWidth || 0,
      )
      const mainStyle = main && frame.contentWindow.getComputedStyle(main)
      const mainVisible = Boolean(
        main
        && main.getBoundingClientRect().width > 0
        && mainStyle.display !== 'none'
        && mainStyle.visibility !== 'hidden',
      )
      const overflows = contentWidth > frameWidth + 2
      checks.push({
        name: `${path} at ${viewport.width}px`,
        status: mainVisible && !overflows ? 'passed' : 'failed',
        detail: `viewport=${frameWidth}px; content=${contentWidth}px; mainVisible=${mainVisible}.`,
      })
    }
  } finally {
    frame.style.width = previousSize.width
    frame.style.height = previousSize.height
  }
  return checks
}

function measurePagePerformance(frame, path) {
  const framePerformance = frame.contentWindow.performance
  const navigation = framePerformance.getEntriesByType('navigation')[0]
  const resources = framePerformance.getEntriesByType('resource')
  const readyMs = frame.analysisReadyMs
  const transferBytes = [
    navigation?.transferSize || 0,
    ...resources.map((resource) => resource.transferSize || 0),
  ].reduce((total, size) => total + size, 0)
  const loadMs = navigation?.loadEventEnd > 0
    ? Math.round(navigation.loadEventEnd)
    : readyMs
  return {
    name: path,
    status: loadMs <= 3000 ? 'passed' : 'failed',
    detail: `Main content ready in ${readyMs}ms; load=${loadMs}ms (3,000ms target); ${resources.length} resources; ${transferBytes} observable bytes.`,
  }
}

async function checkForms(paths) {
  const checks = []
  let visibleForms = 0
  const formPaths = ['/', '/guide/'].filter((path) => paths.includes(path))

  for (const path of formPaths) {
    let frame
    try {
      frame = await loadAnalysisFrame(path, 1280, 800)
      const frameDocument = frame.contentDocument
      const frameWindow = frame.contentWindow
      const forms = [...frameDocument.querySelectorAll('form')].filter((form) =>
        form.getClientRects().length > 0
        && frameWindow.getComputedStyle(form).visibility !== 'hidden')

      for (const form of forms) {
        visibleForms += 1
        const formName = cleanText(
          form.getAttribute('aria-label')
          || form.querySelector('legend,h2,h3')?.textContent
          || form.id
          || `Form ${visibleForms}`,
        ).slice(0, 80)
        const controls = [...form.querySelectorAll('input,select,textarea')]
          .filter((control) => control.type !== 'hidden' && !control.disabled)
        const unlabeled = controls.filter((control) =>
          !(control.labels?.length)
          && !control.getAttribute('aria-label')
          && !control.getAttribute('aria-labelledby'))
        checks.push({
          name: `${path} ${formName} labels`,
          status: unlabeled.length === 0 ? 'passed' : 'failed',
          detail: unlabeled.length === 0
            ? `${controls.length} visible fields have labels.`
            : `${unlabeled.length} field(s) have no accessible label.`,
        })

        const requiredControl = controls.find((control) => control.required)
        if (requiredControl) {
          const group = requiredControl.type === 'radio' && requiredControl.name
            ? controls.filter((control) =>
              control.type === 'radio' && control.name === requiredControl.name)
            : [requiredControl]
          const previousStates = group.map((control) => ({
            checked: control.checked,
            value: control.value,
          }))
          try {
            if (['checkbox', 'radio'].includes(requiredControl.type)) {
              group.forEach((control) => { control.checked = false })
            } else {
              requiredControl.value = ''
            }
            const rejectsInvalid = !form.checkValidity()
            checks.push({
              name: `${path} ${formName} required fields`,
              status: rejectsInvalid ? 'passed' : 'failed',
              detail: rejectsInvalid
                ? 'The browser rejects an empty required field; the form was not submitted.'
                : 'The form accepted an empty required field.',
            })
          } finally {
            group.forEach((control, stateIndex) => {
              control.checked = previousStates[stateIndex].checked
              control.value = previousStates[stateIndex].value
            })
          }
        } else {
          checks.push({
            name: `${path} ${formName} required fields`,
            status: 'skipped',
            detail: 'No enabled required field was available to validate.',
          })
        }

        const email = controls.find((control) => control.type === 'email')
        if (email) {
          const previousValue = email.value
          email.value = 'invalid-email'
          const rejectsInvalidEmail = !email.checkValidity()
          email.value = previousValue
          checks.push({
            name: `${path} ${formName} email format`,
            status: rejectsInvalidEmail ? 'passed' : 'failed',
            detail: rejectsInvalidEmail
              ? 'The browser rejects an invalid email address.'
              : 'The email field accepted an invalid address.',
          })
        }
      }

      const signInButton = frameDocument.querySelector('[data-auth-mode="signin"]')
      const signUpButton = frameDocument.querySelector('[data-auth-mode="signup"]')
      const displayNameField = frameDocument.querySelector('#display-name-field')
      if (signInButton && signUpButton && displayNameField
        && signInButton.getClientRects().length > 0) {
        signInButton.click()
        await settleFrame(frame)
        const signInModeWorks = signInButton.getAttribute('aria-pressed') === 'true'
          && displayNameField.hidden
        signUpButton.click()
        await settleFrame(frame)
        checks.push({
          name: `${path} account form mode buttons`,
          status: signInModeWorks
            && signUpButton.getAttribute('aria-pressed') === 'true'
            && !displayNameField.hidden
            ? 'passed'
            : 'failed',
          detail: 'Sign-in and sign-up modes were toggled without submitting the form.',
        })
      }
    } catch (error) {
      checks.push({
        name: `${path} form checks`,
        status: 'failed',
        detail: error instanceof Error ? error.message.slice(0, 180) : 'Form checks failed.',
      })
    } finally {
      frame?.remove()
    }
  }

  if (visibleForms === 0) {
    checks.push({
      name: 'Visible public forms',
      status: 'skipped',
      detail: 'No visible public form was available to test.',
    })
  }
  return checks
}

async function runInteractionChecks(storageAvailable) {
  const checks = []
  let frame
  try {
    frame = await loadAnalysisFrame('/', 1280, 800)
    const frameDocument = frame.contentDocument
    const runtimeErrors = []
    const check = (name, status, detail) => checks.push({
      name,
      status,
      detail,
    })
    frame.contentWindow.addEventListener('error', (event) => {
      runtimeErrors.push(event.message || 'An uncaught browser error occurred.')
    })
    frame.contentWindow.addEventListener('unhandledrejection', (event) => {
      const reason = event.reason
      runtimeErrors.push(reason instanceof Error ? reason.message : String(reason))
    })
    const settle = () => settleFrame(frame)

    const languageTrigger = frameDocument.querySelector('#language-menu-trigger')
    if (languageTrigger) {
      languageTrigger.click()
      await settle()
      const opened = languageTrigger.getAttribute('aria-expanded') === 'true'
      languageTrigger.click()
      await settle()
      const closed = languageTrigger.getAttribute('aria-expanded') === 'false'
      check('Language menu opens and closes', opened && closed ? 'passed' : 'failed', `open=${opened}; closed=${closed}`)
    } else {
      check('Language menu opens and closes', 'failed', 'Language menu trigger was not found.')
    }

    const themeButton = frameDocument.querySelector('.theme-toggle')
    if (themeButton && storageAvailable) {
      const previousMode = frameDocument.documentElement.dataset.themeMode
      themeButton.click()
      await settle()
      const changed = frameDocument.documentElement.dataset.themeMode !== previousMode
      check('Theme control updates the active theme', changed ? 'passed' : 'failed', `mode=${frameDocument.documentElement.dataset.themeMode}`)
    } else {
      check(
        'Theme control updates the active theme',
        storageAvailable ? 'failed' : 'skipped',
        storageAvailable ? 'Theme control was not found.' : 'Local preferences could not be preserved.',
      )
    }

    const currencySelects = [...frameDocument.querySelectorAll('.currency-field select')]
    const swapButton = frameDocument.querySelector('.swap-button')
    if (currencySelects.length === 2 && swapButton && storageAvailable) {
      const original = currencySelects.map((select) => select.value)
      swapButton.click()
      await settle()
      const swapped = currencySelects[0].value === original[1] && currencySelects[1].value === original[0]
      swapButton.click()
      await settle()
      const restored = currencySelects[0].value === original[0] && currencySelects[1].value === original[1]
      check('Converter swaps and restores currency pairs', swapped && restored ? 'passed' : 'failed', `swapped=${swapped}; restored=${restored}`)
    } else {
      check(
        'Converter swaps and restores currency pairs',
        currencySelects.length === 2 && swapButton ? 'skipped' : 'failed',
        storageAvailable ? 'Currency selectors or swap control were not found.' : 'Local preferences could not be preserved.',
      )
    }

    const amountInput = frameDocument.querySelector('#amount')
    const quickAmount = frameDocument.querySelector('.quick-amounts button:last-child')
    if (amountInput && quickAmount) {
      const resultInput = frameDocument.querySelector('#result')
      const previousResult = resultInput?.value || ''
      quickAmount.click()
      await settle()
      const changed = Number(amountInput.value.replace(/[^\d]/g, '')) === 100000
      check('Quick amount updates the converter input', changed ? 'passed' : 'failed', `amount=${amountInput.value}`)
      const rateText = frameDocument.querySelector('.rate-line')?.textContent || ''
      if (rateText.includes('=') && resultInput) {
        const resultChanged = Boolean(resultInput.value) && resultInput.value !== previousResult
        check('Converter calculates from the current exchange rate', resultChanged ? 'passed' : 'failed', rateText.trim())
      } else {
        check('Converter calculates from the current exchange rate', 'skipped', 'A live rate was not available during this browser check.')
      }
    } else {
      check('Quick amount updates the converter input', 'failed', 'Amount input or quick amount button was not found.')
    }
    check(
      'No runtime errors during tested interactions',
      runtimeErrors.length === 0 ? 'passed' : 'failed',
      runtimeErrors.length === 0
        ? 'No uncaught errors were observed.'
        : runtimeErrors.slice(0, 3).map((message) => message.slice(0, 100)).join(' | '),
    )
  } catch (error) {
    checks.push({
      name: 'Browser interaction checks',
      status: 'failed',
      detail: error instanceof Error ? error.message.slice(0, 180) : 'Browser interaction checks failed.',
    })
  } finally {
    frame?.remove()
  }
  return checks
}

function Priority({ value, copy }) {
  return <span className={`analysis-priority is-${value}`}>{copy.priority[value] || copy.priority.medium}</span>
}

function CheckGroup({ title, checks, copy }) {
  const failed = checks.filter((check) => check.status === 'failed').length
  const passed = checks.filter((check) => check.status === 'passed').length
  const skipped = checks.filter((check) => check.status === 'skipped').length
  return (
    <details className="analysis-check-group" open={failed > 0}>
      <summary>
        <strong>{title}</strong>
        <span>{passed} {copy.passed} · {failed} {copy.failed} · {skipped} {copy.skipped}</span>
      </summary>
      <ul>
        {checks.map((check, index) => {
          const detail = check.name === 'Visible public forms' && check.status === 'skipped'
            ? copy.noFormsVisible
            : check.detail
          return (
            <li key={`${index}-${check.name || check.target || check.sourcePath}`}>
              <span className={`analysis-check-status is-${check.status}`}>{copy[check.status]}</span>
              <strong>{check.name || `${check.sourcePath} → ${check.target}`}</strong>
              {detail && <> — {detail}</>}
              {check.name && check.target && <> ({check.sourcePath} → {check.target})</>}
            </li>
          )
        })}
      </ul>
    </details>
  )
}

function Report({ report, copy }) {
  const coordinator = report.coordinator
  const checkGroups = [
    { title: copy.linkChecks, checks: report.functionalChecks.links },
    {
      title: `${copy.externalLinkChecks} (${report.functionalChecks.externalLinks.length}/${report.functionalChecks.externalLinkCount})`,
      checks: report.functionalChecks.externalLinks,
    },
    { title: copy.navigationChecks, checks: report.functionalChecks.navigation },
    { title: copy.interactionChecks, checks: report.functionalChecks.interactions },
    { title: copy.formChecks, checks: report.functionalChecks.forms },
    { title: copy.responsiveChecks, checks: report.functionalChecks.responsive },
    { title: copy.performanceChecks, checks: report.functionalChecks.performance },
  ]
  const issueCount = checkGroups.reduce(
    (total, group) => total + group.checks.filter((check) => check.status === 'failed').length,
    0,
  )
  return (
    <div className="analysis-report">
      <section className="analysis-checks">
        <h3>{copy.checksTitle}</h3>
        <p>{copy.visualEvidence}: {report.screenshotCount}</p>
        <p><strong>{issueCount}</strong> {copy.issues}</p>
        <div className="analysis-check-groups">
          {checkGroups.map((group) => (
            <CheckGroup key={group.title} title={group.title} checks={group.checks} copy={copy} />
          ))}
        </div>
      </section>
      <section className="analysis-coordinator">
        <h3>{copy.coordinator}</h3>
        <p>{coordinator.summary}</p>
        {coordinator.strengths.length > 0 && (
          <>
            <h4>{copy.strengths}</h4>
            <ul>{coordinator.strengths.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
          </>
        )}
        {coordinator.priorityActions.length > 0 && (
          <>
            <h4>{copy.actions}</h4>
            <ol className="analysis-actions">
              {coordinator.priorityActions.map((action, index) => (
                <li key={`${index}-${action.title}`}>
                  <div className="analysis-finding-heading">
                    <strong>{action.title}</strong>
                    <div className="analysis-finding-meta">
                      <span className="analysis-scope" title={copy.scope}>
                        {copy.scopes[action.scope] || action.scope}
                      </span>
                      <Priority value={action.priority} copy={copy} />
                    </div>
                  </div>
                  <p>{action.reason}</p>
                  <p><strong>{copy.recommendation}:</strong> {action.action}</p>
                </li>
              ))}
            </ol>
          </>
        )}
        {coordinator.disagreements.length > 0 && (
          <>
            <h4>{copy.disagreements}</h4>
            <ul>{coordinator.disagreements.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
          </>
        )}
        {coordinator.nextSteps.length > 0 && (
          <>
            <h4>{copy.nextSteps}</h4>
            <ul>{coordinator.nextSteps.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
          </>
        )}
      </section>
      <div className="analysis-specialists">
        {report.specialists.map((specialist) => (
          <details className="analysis-specialist" key={specialist.id}>
            <summary><strong>{specialist.name}</strong><span>{specialist.findings.length}</span></summary>
            <p>{specialist.summary}</p>
            {specialist.visualAssessment && (
              <section className="analysis-visual-assessment" aria-label={copy.visualAssessment}>
                <div>
                  <h4>{copy.desktop}</h4>
                  <p>{specialist.visualAssessment.desktop}</p>
                </div>
                <div>
                  <h4>{copy.mobile}</h4>
                  <p>{specialist.visualAssessment.mobile}</p>
                </div>
                <div>
                  <h4>{copy.visualConsistency}</h4>
                  <p>{specialist.visualAssessment.crossPageConsistency}</p>
                </div>
              </section>
            )}
            {specialist.findings.map((finding, index) => (
              <article className="analysis-finding" key={`${index}-${finding.title}`}>
                <div className="analysis-finding-heading">
                  <strong>{finding.title}</strong>
                  <div className="analysis-finding-meta">
                    <span className="analysis-scope" title={copy.scope}>
                      {copy.scopes[finding.scope] || finding.scope}
                    </span>
                    <Priority value={finding.priority} copy={copy} />
                  </div>
                </div>
                <p><strong>{copy.evidence}:</strong> {finding.evidence}</p>
                <p><strong>{copy.recommendation}:</strong> {finding.recommendation}</p>
              </article>
            ))}
          </details>
        ))}
      </div>
    </div>
  )
}

function CodeProposalWorkspace({ report, copy, locale }) {
  const [assistant, setAssistant] = useState(null)
  const [selectedPaths, setSelectedPaths] = useState([])
  const [selectedFindingKeys, setSelectedFindingKeys] = useState([])
  const [sourceConsent, setSourceConsent] = useState(false)
  const [proposal, setProposal] = useState(null)
  const [approval, setApproval] = useState(false)
  const [undoApproval, setUndoApproval] = useState(false)
  const [transactionId, setTransactionId] = useState('')
  const [testResult, setTestResult] = useState(null)
  const [error, setError] = useState('')
  const [operation, setOperation] = useState('')
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    let active = true
    fetch('/__site-analysis/code-assistant/status')
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || `Local assistant returned ${response.status}.`)
        if (active) setAssistant(result)
      })
      .catch((requestError) => {
        if (active) setError(requestError instanceof Error ? requestError.message : copy.failure)
      })
      .finally(() => {
        if (active) setChecking(false)
      })
    return () => { active = false }
  }, [copy.failure])

  const selectedFiles = assistant?.files?.filter((file) => selectedPaths.includes(file.path)) || []
  const selectedSize = selectedFiles.reduce((total, file) => total + file.sizeBytes, 0)
  const availableFindings = report.specialists.flatMap((specialist) =>
    specialist.findings.map((finding, index) => ({
      ...finding,
      specialistId: specialist.id,
      selectionKey: `${specialist.id}:${index}`,
    })))
  const selectedFindings = availableFindings
    .filter((finding) => selectedFindingKeys.includes(finding.selectionKey))
    .map(({ specialistId, title, priority, scope, evidence, recommendation }) => ({
      specialistId,
      title,
      priority,
      scope,
      evidence,
      recommendation,
    }))
  const request = async (action, body) => {
    const response = await fetch(`/__site-analysis/code-assistant/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || `Local assistant returned ${response.status}.`)
    return result
  }

  const generateProposal = async () => {
    setError('')
    setProposal(null)
    setTestResult(null)
    setTransactionId('')
    setApproval(false)
    setOperation('generating')
    try {
      const result = await request('proposals', {
        paths: selectedPaths,
        language: locale,
        findings: selectedFindings,
        sourceConsent: true,
      })
      setProposal(result)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : copy.failure)
    } finally {
      setOperation('')
    }
  }

  const applyProposal = async () => {
    if (!proposal || !approval) return
    setError('')
    setOperation('applying')
    try {
      const result = await request('apply', { proposalId: proposal.proposalId, approved: true })
      setTransactionId(result.transactionId)
      setTestResult(result.checks)
      setUndoApproval(false)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : copy.failure)
    } finally {
      setOperation('')
    }
  }

  const rejectProposal = async () => {
    if (!proposal || transactionId) return
    setError('')
    setOperation('rejecting')
    try {
      await request('discard', { proposalId: proposal.proposalId })
      setProposal(null)
      setApproval(false)
      setTestResult(null)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : copy.failure)
    } finally {
      setOperation('')
    }
  }

  const undoProposal = async () => {
    if (!transactionId || !undoApproval) return
    setError('')
    setOperation('undoing')
    try {
      const result = await request('undo', { transactionId, approved: true })
      setTransactionId('')
      setTestResult(result.checks)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : copy.failure)
    } finally {
      setOperation('')
    }
  }

  const toggleFile = (file, checked) => {
    setSelectedPaths((current) => checked
      ? [...current, file.path]
      : current.filter((path) => path !== file.path))
    setSourceConsent(false)
    setProposal(null)
    setApproval(false)
  }
  const toggleFinding = (finding, checked) => {
    setSelectedFindingKeys((current) => checked
      ? [...current, finding.selectionKey]
      : current.filter((key) => key !== finding.selectionKey))
    setProposal(null)
    setApproval(false)
  }
  const canAddFile = (file) => selectedPaths.includes(file.path)
    || (selectedPaths.length < (assistant?.maxFiles || 0)
      && selectedSize + file.sizeBytes <= (assistant?.maxSourceBytes || 0))
  const canSelectFinding = (finding) => selectedFindingKeys.includes(finding.selectionKey)
    || selectedFindingKeys.length < (assistant?.maxFindings || 0)
  const busy = Boolean(operation)

  return (
    <section className="code-assistant">
      <h3>{copy.codeAssistantTitle}</h3>
      <p>{copy.codeAssistantDescription}</p>
      {checking && <p role="status">{copy.codeAssistantChecking}</p>}
      {!checking && assistant && !assistant.enabled && (
        <p className="code-assistant-note">{copy.codeAssistantDisabled}</p>
      )}
      {!checking && assistant?.enabled && !assistant.available && (
        <p className="code-assistant-error" role="alert">{assistant.error}</p>
      )}
      {assistant?.enabled && assistant.available && (
        <>
          <p className="code-assistant-model">{copy.codeAssistantModel}: {assistant.model}</p>
          <fieldset className="code-assistant-findings">
            <legend>{copy.codeAssistantRecommendations} ({selectedFindingKeys.length}/{assistant.maxFindings})</legend>
            <p>{copy.codeAssistantSelectRecommendations}</p>
            {availableFindings.length === 0 && <p>{copy.codeAssistantNoRecommendations}</p>}
            {report.specialists.map((specialist) => (
              <div className="code-assistant-specialist-findings" key={specialist.id}>
                <h5>{specialist.name}</h5>
                {specialist.findings.map((finding, index) => {
                  const selectableFinding = {
                    ...finding,
                    specialistId: specialist.id,
                    selectionKey: `${specialist.id}:${index}`,
                  }
                  return (
                    <label className="code-assistant-finding" key={selectableFinding.selectionKey}>
                      <input
                        type="checkbox"
                        checked={selectedFindingKeys.includes(selectableFinding.selectionKey)}
                        disabled={busy || (!canSelectFinding(selectableFinding)
                          && !selectedFindingKeys.includes(selectableFinding.selectionKey))}
                        onChange={(event) => toggleFinding(selectableFinding, event.target.checked)}
                      />
                      <span>
                        <strong>{finding.title}</strong>
                        <small>
                          {copy.scopes[finding.scope] || finding.scope}
                          {' · '}
                          {copy.priority[finding.priority] || finding.priority}
                        </small>
                        <span>{finding.recommendation}</span>
                      </span>
                    </label>
                  )
                })}
              </div>
            ))}
          </fieldset>
          <fieldset className="code-assistant-files">
            <legend>{copy.codeAssistantFiles} ({selectedPaths.length}/{assistant.maxFiles})</legend>
            {assistant.files.length === 0 && <p>{copy.codeAssistantNoFiles}</p>}
            {assistant.files.map((file) => (
              <label className="code-assistant-file" key={file.path}>
                <input
                  type="checkbox"
                  checked={selectedPaths.includes(file.path)}
                  disabled={busy || (!file.selectable && !selectedPaths.includes(file.path))
                    || (!canAddFile(file) && !selectedPaths.includes(file.path))}
                  onChange={(event) => toggleFile(file, event.target.checked)}
                />
                <span>{file.path}</span>
                <small>
                  {Math.ceil(file.sizeBytes / 1024)} KB
                  {!file.selectable && ` · ${copy.codeAssistantTooLarge}`}
                </small>
              </label>
            ))}
          </fieldset>
          <label className="code-assistant-consent">
            <input
              type="checkbox"
              checked={sourceConsent}
              disabled={busy}
              onChange={(event) => setSourceConsent(event.target.checked)}
            />
            <span>{copy.codeAssistantFileConsent}</span>
          </label>
          <button
            className="primary-button"
            type="button"
            disabled={busy || !sourceConsent || selectedPaths.length === 0 || selectedFindings.length === 0}
            onClick={generateProposal}
          >
            {operation === 'generating' ? copy.codeAssistantGenerating : copy.codeAssistantGenerate}
          </button>
        </>
      )}
      {error && <p className="code-assistant-error" role="alert">{error}</p>}
      {proposal && (
        <div className="code-assistant-proposal">
          <h4>{copy.codeAssistantProposal}</h4>
          <p>{proposal.summary}</p>
          {proposal.changes.map((change) => (
            <article className="code-assistant-change" key={change.path}>
              <h5>{change.path}</h5>
              <p>{change.explanation}</p>
              <details open>
                <summary>{copy.codeAssistantReview}</summary>
                <pre><code>{change.diff}</code></pre>
              </details>
            </article>
          ))}
          {!transactionId && (
            <>
              <label className="code-assistant-consent">
                <input
                  type="checkbox"
                  checked={approval}
                  disabled={busy}
                  onChange={(event) => setApproval(event.target.checked)}
                />
                <span>{copy.codeAssistantApplyConsent}</span>
              </label>
              <button
                className="primary-button"
                type="button"
                disabled={busy || !approval}
                onClick={applyProposal}
              >
                {operation === 'applying' ? copy.codeAssistantApplying : copy.codeAssistantApply}
              </button>
              <button
                className="code-assistant-reject"
                type="button"
                disabled={busy}
                onClick={rejectProposal}
              >
                {operation === 'rejecting' ? copy.codeAssistantRejecting : copy.codeAssistantReject}
              </button>
            </>
          )}
        </div>
      )}
      {transactionId && (
        <div className="code-assistant-undo">
          <label className="code-assistant-consent">
            <input
              type="checkbox"
              checked={undoApproval}
              disabled={busy}
              onChange={(event) => setUndoApproval(event.target.checked)}
            />
            <span>{copy.codeAssistantUndoConsent}</span>
          </label>
          <button type="button" disabled={busy || !undoApproval} onClick={undoProposal}>
            {operation === 'undoing' ? copy.codeAssistantUndoing : copy.codeAssistantUndo}
          </button>
        </div>
      )}
      {testResult && (
        <section className={`code-assistant-tests ${testResult.passed ? 'is-passed' : 'is-failed'}`}>
          <h4>{copy.codeAssistantTestResult}: {testResult.passed ? copy.codeAssistantPassed : copy.codeAssistantFailed}</h4>
          {testResult.output && (
            <details>
              <summary>{copy.codeAssistantOutput}</summary>
              <pre><code>{testResult.output}</code></pre>
            </details>
          )}
        </section>
      )}
    </section>
  )
}

export default function SiteAnalysis() {
  const { locale } = useLocale()
  const copy = translations[locale] || translations.en
  const [session, setSession] = useState(null)
  const [checkingSession, setCheckingSession] = useState(isSupabaseConfigured)
  const [isLoading, setIsLoading] = useState(false)
  const [hasConsent, setHasConsent] = useState(false)
  const [status, setStatus] = useState('')
  const [report, setReport] = useState(null)

  useEffect(() => {
    if (!supabase) return undefined
    let active = true
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error('Yenly could not read the analysis session.', error)
        if (active) setStatus(copy.failure)
      } else if (active) {
        setSession(data.session)
      }
      if (active) setCheckingSession(false)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [copy.failure])

  const runAnalysis = async () => {
    setStatus('')
    setReport(null)
    if (!isSupabaseConfigured || !supabase) {
      setStatus(copy.setup)
      return
    }
    if (!hasConsent) {
      setStatus(copy.consentRequired)
      return
    }
    setIsLoading(true)
    try {
      const { data, error } = await supabase.auth.getSession()
      if (error) throw error
      if (!data.session?.access_token) {
        setStatus(copy.signIn)
        return
      }

      const storageSnapshot = saveYenlyStorage()
      try {
        const paths = await discoverPublicPaths()
        const pages = await Promise.all(paths.map(collectPage))
        const [linkChecks, externalLinks] = await Promise.all([
          checkInternalLinks(pages),
          checkExternalLinks(pages),
        ])
        const interactionChecks = await runInteractionChecks(Boolean(storageSnapshot))
        restoreYenlyStorage(storageSnapshot)
        const [formChecks, captureResults] = await Promise.all([
          checkForms(paths),
          captureScreenshots(paths),
        ])
        const response = await fetch('/api/site-analysis', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${data.session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            locale,
            projectContext,
            pages,
            screenshots: captureResults.screenshots,
            functionalChecks: {
              links: linkChecks,
              externalLinks,
              interactions: interactionChecks,
              forms: formChecks,
              navigation: captureResults.navigationChecks,
              responsive: captureResults.responsiveChecks,
              performance: captureResults.performanceChecks,
              externalLinkCount: new Set(pages.flatMap((page) => page.links
                .filter((link) => !link.internal && /^https?:\/\//i.test(link.target))
                .map((link) => link.target))).size,
            },
            viewport: {
              width: window.innerWidth,
              height: window.innerHeight,
              touch: window.matchMedia('(pointer: coarse)').matches,
            },
          }),
        })
        if (response.status === 429) {
          setStatus(copy.quota)
          return
        }
        if (response.status === 401) {
          setSession(null)
          setStatus(copy.signIn)
          return
        }
        if (!response.ok) throw new Error(`Analysis returned ${response.status}.`)
        const result = await response.json()
        setReport(result)
        setStatus(copy.success)
      } finally {
        restoreYenlyStorage(storageSnapshot)
      }
    } catch (error) {
      console.error('Yenly site analysis failed.', error)
      setStatus(error instanceof PublicPageLimitError ? copy.pageLimit : copy.failure)
    } finally {
      setIsLoading(false)
    }
  }

  const isMobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 760

  return (
    <section className="site-analysis" id="analyse-ia" aria-labelledby="site-analysis-title">
      <p className="eyebrow"><span className="eyebrow-line" /> <span>{copy.eyebrow}</span></p>
      <h2 id="site-analysis-title">{copy.title}</h2>
      <p className="site-analysis-description">{copy.description}</p>
      <p className="site-analysis-viewport">
        {copy.viewport}: {isMobile ? copy.mobile : copy.desktop} ({window.innerWidth} × {window.innerHeight})
      </p>
      <label className="site-analysis-consent">
        <input
          type="checkbox"
          checked={hasConsent}
          onChange={(event) => {
            setHasConsent(event.target.checked)
            setStatus('')
          }}
          disabled={isLoading}
        />
        <span>{copy.consent}</span>
      </label>
      <button
        className="primary-button site-analysis-button"
        type="button"
        onClick={runAnalysis}
        disabled={isLoading || checkingSession || !isSupabaseConfigured || !hasConsent}
      >
        {isLoading ? copy.analyzing : copy.analyze}
      </button>
      {!session && isSupabaseConfigured && !checkingSession && (
        <p className="site-analysis-signin">
          {copy.signIn} <a href="/guide/#annuaire">{copy.signInLink}</a>
        </p>
      )}
      {!isSupabaseConfigured && <p className="site-analysis-signin">{copy.setup}</p>}
      <p className="site-analysis-privacy">{copy.privacy}</p>
      <p className="site-analysis-status" role="status" aria-live="polite">{status}</p>
      {report && <Report report={report} copy={copy} />}
      {report && import.meta.env.DEV && (
        <CodeProposalWorkspace report={report} copy={copy} locale={locale} />
      )}
    </section>
  )
}
