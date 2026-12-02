import { useIntlayer } from 'react-intlayer'

export default function Hero() {
  const copy = useIntlayer('hero').copy

  return (
    <section className="hero" aria-labelledby="page-title">
      <div className="hero-copy">
        <p className="eyebrow"><span className="eyebrow-line" /> <span>{copy.eyebrow}</span></p>
        <h1 id="page-title">
          <span className="hero-title-prefix">{copy.titlePrefix}</span><br />
          <span>{copy.titleHighlight}</span>
        </h1>
        <p className="hero-description">{copy.description}</p>
        <div className="hero-trust"><span aria-hidden="true">✦</span> <span>{copy.trust}</span></div>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="sun" />
        <div className="art-caption"><span>日本</span><span>{copy.artLocation}</span></div>
        <svg className="mountain-art" viewBox="0 0 560 390" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M37 328 205 113l41 52 68-96 212 259H37Z" fill="#F8F3E9" />
          <path d="m205 113 41 52 38-54-29-8-19-24-31 34Z" fill="#fffdf8" />
          <path d="M0 328h560v62H0z" fill="#D9E7DD" />
          <path d="M75 328c57-23 119-25 185-3 72 24 141 17 229-5" stroke="#B4CABB" strokeWidth="2" />
          <path d="M46 355c89-24 168-26 236-7 80 22 161 17 237-6" stroke="#B4CABB" strokeWidth="2" />
          <path d="M374 328c4-48 18-73 43-73s38 25 43 73" fill="#6D887A" />
          <path d="M360 288c36-18 83-18 116 0M370 275c27-15 69-15 96 0M384 261c19-12 47-12 68 0" stroke="#F8F3E9" strokeWidth="7" strokeLinecap="round" />
          <path d="M421 255v73" stroke="#6D887A" strokeWidth="3" />
          <path d="M402 328c4-35 11-50 20-50s16 15 20 50" fill="#6D887A" />
        </svg>
        <div className="art-stamp">旅<br /><span>{copy.artStamp}</span></div>
      </div>
    </section>
  )
}
