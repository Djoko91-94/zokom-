import { t, type Dictionary } from 'intlayer'
import copyDirectory from './guide-copy-directory.js'
import copyOne from './guide-copy-one.js'
import copyTwo from './guide-copy-two.js'

function frenchSourceCopy(copy) {
  const sourceKeys = new Set([
    ...Object.keys(copy.en),
    ...Object.keys(copy.ja),
    ...Object.keys(copy.zh),
  ])
  return Object.fromEntries(
    [...sourceKeys]
      .filter((key) => !key.startsWith('@'))
      .map((key) => [key, key]),
  )
}

function localizeGuidePage(copy, metadata) {
  return t({
    en: copy.en,
    fr: { ...frenchSourceCopy(copy), ...metadata },
    ja: copy.ja,
    'zh-CN': copy.zh,
  })
}

const frenchMetadata = {
  '/guide/': {
    '@title': 'Guide de voyage au Japon : Tokyo | Yenly',
    '@description': 'Trouvez des restaurants, boutiques, services pratiques et lieux à visiter à Tokyo. Comparez les avis et convertissez les budgets en yens.',
    '@og:title': 'Guide de voyage au Japon : Tokyo | Yenly',
    '@og:description': 'Restaurants, shopping, services pratiques et lieux à visiter à Tokyo : les adresses utiles aux voyageurs.',
  },
  '/guide/restaurants-halal-tokyo.html': {
    '@title': 'Restaurants halal à Tokyo : guide et adresses | Yenly',
    '@description': 'Où trouver les meilleurs restaurants halal à Tokyo ? Consultez les annuaires spécialisés et vérifiez certification, ingrédients et cuisine avant de réserver.',
    '@og:title': 'Restaurants halal à Tokyo : guide et adresses | Yenly',
    '@og:description': 'Adresses halal à Tokyo, annuaires spécialisés et conseils pour vérifier certification, ingrédients et préparation.',
  },
  '/guide/change-yens-shibuya.html': {
    '@title': 'Où changer ses yens à Shibuya ? | Yenly',
    '@description': 'Où changer ses yens à Shibuya ? Comparez bureaux de change, distributeurs et frais de retrait avec ces conseils pratiques pour Tokyo.',
    '@og:title': 'Où changer ses yens à Shibuya ? | Yenly',
    '@og:description': 'Comparez bureaux de change, distributeurs et frais de retrait avec ces conseils pratiques pour Tokyo.',
  },
  '/guide/chargespot-konbini.html': {
    '@title': 'ChargeSPOT au Japon : mode d’emploi en konbini | Yenly',
    '@description': 'Comment louer une batterie ChargeSPOT dans un konbini au Japon ? Trouvez une borne, scannez son QR code, payez dans l’application et rendez la batterie ailleurs.',
    '@og:title': 'ChargeSPOT au Japon : mode d’emploi en konbini | Yenly',
    '@og:description': 'Localisez une batterie portable ChargeSPOT et découvrez comment la louer et la rendre au Japon.',
  },
  '/guide/premiers-reflexes-japon.html': {
    '@title': 'Premiers réflexes et codes culturels au Japon | Yenly',
    '@description': 'Les premiers réflexes au Japon : règles de politesse dans les trains, pourboires, déchets et numéros utiles en cas d’urgence.',
    '@og:title': 'Premiers réflexes et codes culturels au Japon | Yenly',
    '@og:description': 'Trains, pourboires, déchets et numéros d’urgence : des repères simples pour voyager au Japon.',
  },
  '/guide/phrases-japon-voyage.html': {
    '@title': 'Phrases japonaises utiles en voyage : romaji et traduction | Yenly',
    '@description': 'Phrases japonaises utiles en voyage avec romaji et traduction : commander au restaurant, payer au konbini, demander son chemin et régler par carte ou en espèces.',
    '@og:title': 'Phrases japonaises utiles en voyage : romaji et traduction | Yenly',
    '@og:description': 'Un aide-mémoire japonais express pour le restaurant, le konbini, les directions et le paiement.',
  },
}

const guidesContent = {
  key: 'guide-pages',
  content: {
    pages: {
      '/guide/': localizeGuidePage(copyDirectory['/guide/'], frenchMetadata['/guide/']),
      '/guide/restaurants-halal-tokyo.html': localizeGuidePage(
        copyOne['/guide/restaurants-halal-tokyo.html'],
        frenchMetadata['/guide/restaurants-halal-tokyo.html'],
      ),
      '/guide/change-yens-shibuya.html': localizeGuidePage(
        copyOne['/guide/change-yens-shibuya.html'],
        frenchMetadata['/guide/change-yens-shibuya.html'],
      ),
      '/guide/premiers-reflexes-japon.html': localizeGuidePage(
        copyOne['/guide/premiers-reflexes-japon.html'],
        frenchMetadata['/guide/premiers-reflexes-japon.html'],
      ),
      '/guide/chargespot-konbini.html': localizeGuidePage(
        copyTwo['/guide/chargespot-konbini.html'],
        frenchMetadata['/guide/chargespot-konbini.html'],
      ),
      '/guide/phrases-japon-voyage.html': localizeGuidePage(
        copyTwo['/guide/phrases-japon-voyage.html'],
        frenchMetadata['/guide/phrases-japon-voyage.html'],
      ),
    },
    ui: t({
      en: {
        language: 'Language',
        mapApple: 'Open in Apple Maps',
        mapGoogle: 'Open in Google Maps',
      },
      fr: {
        language: 'Langue',
        mapApple: 'Ouvrir dans Apple Plans',
        mapGoogle: 'Ouvrir dans Google Maps',
      },
      ja: {
        language: '言語',
        mapApple: 'Appleマップで開く',
        mapGoogle: 'Google マップで開く',
      },
      'zh-CN': {
        language: '语言',
        mapApple: '在 Apple 地图中打开',
        mapGoogle: '在 Google 地图中打开',
      },
    }),
    commonAria: t({
      en: {
        'Navigation principale': 'Main navigation',
        'Fil d’Ariane': 'Breadcrumb',
        'Thèmes du guide': 'Guide topics',
        'Catégories de l’annuaire': 'Directory categories',
        'Connexion ou création de compte': 'Sign in or create an account',
        'Actions ChargeSPOT': 'ChargeSPOT actions',
      },
      fr: {
        'Navigation principale': 'Navigation principale',
        'Fil d’Ariane': 'Fil d’Ariane',
        'Thèmes du guide': 'Thèmes du guide',
        'Catégories de l’annuaire': 'Catégories de l’annuaire',
        'Connexion ou création de compte': 'Connexion ou création de compte',
        'Actions ChargeSPOT': 'Actions ChargeSPOT',
      },
      ja: {
        'Navigation principale': 'メインナビゲーション',
        'Fil d’Ariane': 'パンくずリスト',
        'Thèmes du guide': 'ガイドのテーマ',
        'Catégories de l’annuaire': 'ディレクトリのカテゴリ',
        'Connexion ou création de compte': 'ログインまたはアカウント作成',
        'Actions ChargeSPOT': 'ChargeSPOTの操作',
      },
      'zh-CN': {
        'Navigation principale': '主导航',
        'Fil d’Ariane': '面包屑导航',
        'Thèmes du guide': '指南主题',
        'Catégories de l’annuaire': '目录分类',
        'Connexion ou création de compte': '登录或创建账户',
        'Actions ChargeSPOT': 'ChargeSPOT 操作',
      },
    }),
  },
} satisfies Dictionary

export default guidesContent
