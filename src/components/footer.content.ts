import { t, type Dictionary } from 'intlayer'

const footerContent = {
  key: 'footer',
  content: {
    copy: t({
      en: {
        made: 'Made with care for your travels.',
        disclaimer: 'Rates are indicative and may vary.',
      },
      fr: {
        made: 'Fait avec soin pour vos voyages.',
        disclaimer: 'Les taux sont indicatifs et peuvent varier.',
      },
      ja: {
        made: '旅のために心を込めて。',
        disclaimer: '表示レートは目安です。実際のレートと異なる場合があります。',
      },
      'zh-CN': {
        made: '用心为您的旅程打造。',
        disclaimer: '汇率仅供参考，实际汇率可能有所不同。',
      },
    }),
  },
} satisfies Dictionary

export default footerContent
