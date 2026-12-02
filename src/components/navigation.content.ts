import { t, type Dictionary } from 'intlayer'

const navigationContent = {
  key: 'navigation',
  content: {
    copy: t({
      en: {
        pageTitle: 'Yenly — Japanese Yen Converter',
        description: 'Convert Japanese yen to euros and other currencies using updated exchange rates.',
        brand: 'Yenly, home',
        headerNote: 'Currency exchange, made simple',
        languages: 'Language',
        install: 'Install',
        installHelp: 'To install Yenly, tap Share in Safari, then choose “Add to Home Screen”.',
        themeSystem: 'Follow device theme',
        themeCurrentSystem: 'Automatic theme',
        themeCurrentLight: 'Light theme',
        themeCurrentDark: 'Dark theme',
      },
      fr: {
        pageTitle: 'Yenly — Convertisseur de yen japonais',
        description: 'Convertissez le yen japonais en euros et autres devises avec des taux de change actualisés.',
        brand: 'Yenly, accueil',
        headerNote: 'Le change, en toute simplicité',
        languages: 'Langue',
        install: 'Installer',
        installHelp: 'Pour installer Yenly, appuyez sur Partager dans Safari, puis sur « Sur l’écran d’accueil ».',
        themeSystem: 'Suivre le thème de l’appareil',
        themeCurrentSystem: 'Thème automatique',
        themeCurrentLight: 'Thème clair',
        themeCurrentDark: 'Thème sombre',
      },
      ja: {
        pageTitle: 'Yenly — 日本円の通貨換算',
        description: '最新の為替レートで、日本円をユーロや各国の通貨に換算できます。',
        brand: 'Yenly ホーム',
        headerNote: 'かんたん、シンプルな通貨換算',
        languages: '言語',
        install: 'インストール',
        installHelp: 'Yenlyをインストールするには、Safariの共有ボタンをタップし、「ホーム画面に追加」を選択してください。',
        themeSystem: '端末のテーマに合わせる',
        themeCurrentSystem: '自動テーマ',
        themeCurrentLight: 'ライトテーマ',
        themeCurrentDark: 'ダークテーマ',
      },
      'zh-CN': {
        pageTitle: 'Yenly — 日元换算器',
        description: '使用每日更新的汇率，将日元换算成欧元及其他货币。',
        brand: 'Yenly 首页',
        headerNote: '轻松换汇，简单出行',
        languages: '语言',
        install: '安装',
        installHelp: '在 Safari 中轻点“分享”，然后选择“添加到主屏幕”即可安装 Yenly。',
        themeSystem: '跟随设备主题',
        themeCurrentSystem: '自动主题',
        themeCurrentLight: '浅色主题',
        themeCurrentDark: '深色主题',
      },
    }),
  },
} satisfies Dictionary

export default navigationContent
