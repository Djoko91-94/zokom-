import { t, type Dictionary } from 'intlayer'

const appContent = {
  key: 'yenly-app',
  content: {
    headerNote: t({
      en: 'Currency exchange, made simple',
      fr: 'Le change, en toute simplicité',
      ja: 'かんたん、シンプルな通貨換算',
      'zh-CN': '轻松换汇，简单出行',
    }),
    converterTitle: t({
      en: 'What’s your yen worth?',
      fr: 'Combien vaut votre yen ?',
      ja: '円はいくらになる？',
      'zh-CN': '日元值多少钱？',
    }),
  },
} satisfies Dictionary

export default appContent
