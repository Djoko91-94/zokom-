import { t, type Dictionary } from 'intlayer'

const helloTestContent = {
  key: 'hello-test',
  content: {
    title: t({
      en: 'Quick guide to Japan',
      fr: 'Guide rapide du Japon',
      ja: '日本旅行クイックガイド',
      'zh-CN': '日本旅行快速指南',
    }),
  },
} satisfies Dictionary

export default helloTestContent
