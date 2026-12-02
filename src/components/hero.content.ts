import { t, type Dictionary } from 'intlayer'

const heroContent = {
  key: 'hero',
  content: {
    copy: t({
      en: {
        eyebrow: 'YOUR TRAVEL COMPANION',
        titlePrefix: 'Japan, just a conversion',
        titleHighlight: 'away.',
        description: 'Clear rates, instant calculations. Get ready for your next trip with peace of mind.',
        trust: 'Exchange rates updated daily',
        artLocation: "JAPAN · 35° 41' N",
        artStamp: 'TRAVEL',
      },
      fr: {
        eyebrow: 'VOTRE COMPAGNON DE VOYAGE',
        titlePrefix: 'Le Japon, à portée de',
        titleHighlight: 'conversion.',
        description: 'Un taux clair, un calcul instantané. Préparez votre prochain départ l’esprit léger.',
        trust: 'Taux de change actualisés chaque jour',
        artLocation: "JAPON · 35° 41' N",
        artStamp: 'VOYAGE',
      },
      ja: {
        eyebrow: '旅のおともに',
        titlePrefix: '日本旅行を、',
        titleHighlight: 'もっと身近に。',
        description: 'わかりやすい為替レートで、すぐに換算。次の旅の準備を気軽に始めましょう。',
        trust: '為替レートは毎日更新',
        artLocation: '日本 · 北緯35°41′',
        artStamp: '旅行',
      },
      'zh-CN': {
        eyebrow: '您的旅行好帮手',
        titlePrefix: '让日本之旅',
        titleHighlight: '轻松换算。',
        description: '汇率清晰，换算即时。轻松准备下一次日本之旅。',
        trust: '汇率每日更新',
        artLocation: '日本 · 北纬35°41′',
        artStamp: '旅行',
      },
    }),
  },
} satisfies Dictionary

export default heroContent
