import { useIntlayer } from 'react-intlayer'
import { useIntlayer as useGuides } from 'react-intlayer'

export default function Footer() {
  const copy = useIntlayer('footer').copy
  const guides = useGuides('guides').copy

  return (
    <footer className="footer">
      <span>{copy.made}</span>
      <a href="/guide/">{guides.browse}</a>
      <span>{copy.disclaimer}</span>
    </footer>
  )
}
