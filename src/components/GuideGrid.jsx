import { useIntlayer } from 'react-intlayer'

const guides = [
  { icon: '食', title: 'halalTitle', description: 'halalDescription', href: '/guide/restaurants-halal-tokyo.html' },
  { icon: '¥', title: 'moneyTitle', description: 'moneyDescription', href: '/guide/change-yens-shibuya.html' },
  { icon: '充', title: 'chargeSpotTitle', description: 'chargeSpotDescription', href: '/guide/chargespot-konbini.html' },
  { icon: '礼', title: 'basicsTitle', description: 'basicsDescription', href: '/guide/premiers-reflexes-japon.html' },
  { icon: 'あ', title: 'phrasesTitle', description: 'phrasesDescription', href: '/guide/phrases-japon-voyage.html' },
  { icon: '⌖', title: 'essentialsTitle', description: 'essentialsDescription', href: '/guide/#essentiels' },
  { icon: '⌖', title: 'directoryTitle', description: 'directoryDescription', href: '/guide/#annuaire', featured: true },
]

export default function GuideGrid() {
  const copy = useIntlayer('guides').copy

  return (
    <section className="guide-preview" aria-labelledby="guide-title">
      <p className="eyebrow"><span className="eyebrow-line" /> <span>{copy.eyebrow}</span></p>
      <h2 id="guide-title">{copy.title}</h2>
      <p className="guide-preview-description">{copy.description}</p>
      <div className="guide-preview-grid">
        {guides.map((guide) => (
          <a
            key={guide.title}
            className={`guide-preview-card${guide.featured ? ' home-guide-feature' : ''}`}
            href={guide.href}
          >
            <span className="guide-card-icon" aria-hidden="true">{guide.icon}</span>
            <span className="guide-card-copy">
              <strong>{copy[guide.title]}</strong>
              <span>{copy[guide.description]}</span>
            </span>
            <span className="guide-card-arrow" aria-hidden="true">↗</span>
          </a>
        ))}
      </div>
    </section>
  )
}
