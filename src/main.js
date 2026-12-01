import './style.css'

const currencies = [
  { code: 'JPY', names: { fr: 'Yen japonais', en: 'Japanese yen', ja: '日本円', zh: '日元' }, flag: '🇯🇵' },
  { code: 'EUR', names: { fr: 'Euro', en: 'Euro', ja: 'ユーロ', zh: '欧元' }, flag: '🇪🇺' },
  { code: 'USD', names: { fr: 'Dollar américain', en: 'US dollar', ja: '米ドル', zh: '美元' }, flag: '🇺🇸' },
  { code: 'GBP', names: { fr: 'Livre sterling', en: 'British pound', ja: '英ポンド', zh: '英镑' }, flag: '🇬🇧' },
  { code: 'CHF', names: { fr: 'Franc suisse', en: 'Swiss franc', ja: 'スイスフラン', zh: '瑞士法郎' }, flag: '🇨🇭' },
  { code: 'CAD', names: { fr: 'Dollar canadien', en: 'Canadian dollar', ja: 'カナダドル', zh: '加拿大元' }, flag: '🇨🇦' },
  { code: 'AUD', names: { fr: 'Dollar australien', en: 'Australian dollar', ja: '豪ドル', zh: '澳大利亚元' }, flag: '🇦🇺' },
  { code: 'CNY', names: { fr: 'Yuan chinois', en: 'Chinese yuan', ja: '人民元', zh: '人民币' }, flag: '🇨🇳' },
  { code: 'XOF', names: { fr: 'Franc CFA d’Afrique de l’Ouest', en: 'West African CFA franc', ja: '西アフリカCFAフラン', zh: '西非法郎' }, flag: '🌍' },
  { code: 'XAF', names: { fr: 'Franc CFA d’Afrique centrale', en: 'Central African CFA franc', ja: '中部アフリカCFAフラン', zh: '中非法郎' }, flag: '🌍' },
]

const translations = {
  fr: {
    pageTitle: 'Yenly — Convertisseur de yen japonais',
    description: 'Convertissez le yen japonais en euros et autres devises avec des taux de change actualisés.',
    brand: 'Yenly, accueil',
    headerNote: 'Le change, en toute simplicité',
    convert: 'Convertir',
    heroEyebrow: 'VOTRE COMPAGNON DE VOYAGE',
    heroTitle: 'Le Japon, à portée<br />de <span>conversion.</span>',
    heroDescription: 'Un taux clair, un calcul instantané. Préparez votre prochain départ l’esprit léger.',
    heroTrust: 'Taux de change actualisés chaque jour',
    artLocation: "JAPON · 35° 41' N",
    artStamp: 'VOYAGE',
    converterEyebrow: 'CONVERTISSEUR DE DEVISES',
    converterTitle: 'Combien vaut votre yen ?',
    sending: 'Vous envoyez',
    receiving: 'Vous recevez environ',
    amountAccessible: 'Montant à convertir',
    receivedAmountAccessible: 'Montant dans la devise d’arrivée',
    fromCurrency: 'Devise de départ',
    toCurrency: 'Devise d’arrivée',
    swap: 'Inverser les devises',
    loading: 'Récupération des taux…',
    unavailable: 'Taux indisponibles',
    refreshed: 'Taux actualisés',
    cachedRates: 'Derniers taux enregistrés',
    cachedError: 'Connexion indisponible. Le dernier taux enregistré est utilisé. ({detail})',
    amountInvalid: 'Saisissez un montant valide pour voir la conversion.',
    rateLoading: 'Chargement du taux…',
    rateUnavailable: 'Le taux sera affiché dès que le service sera disponible.',
    error: 'Impossible de récupérer les taux de change. Vérifiez votre connexion puis réessayez. ({detail})',
    update: 'Actualiser',
    tryWith: 'Essayez avec',
    footerMade: 'Fait avec soin pour vos voyages.',
    footerDisclaimer: 'Les taux sont indicatifs et peuvent varier.',
    languages: 'Langue',
    quickAmounts: 'Montants rapides',
    themeDark: 'Activer le mode sombre',
    themeLight: 'Activer le mode clair',
    themeSystem: 'Suivre le thème de l’appareil',
    themeCurrentSystem: 'Thème automatique',
    themeCurrentLight: 'Thème clair',
    themeCurrentDark: 'Thème sombre',
    install: 'Installer',
    installHelp: 'Pour installer Yenly, appuyez sur Partager dans Safari, puis sur « Sur l’écran d’accueil ».',
    guideEyebrow: 'LE GUIDE YENLY',
    guideTitle: 'Tokyo, côté pratique.',
    guideDescription: 'Des repères utiles et des adresses à vérifier avant de partir.',
    guideHalalTitle: 'Restaurants halal à Tokyo',
    guideHalalDescription: 'Trouver une table et vérifier les options halal avant de réserver.',
    guideMoneyTitle: 'Changer ses yens à Shibuya',
    guideMoneyDescription: 'Comparer bureaux de change, retraits et frais avant de payer.',
    guideChargeSpotTitle: 'Louer une batterie ChargeSPOT',
    guideChargeSpotDescription: 'Trouver un point dans un konbini et comprendre comment emprunter puis rendre la batterie.',
    guideEssentialsTitle: 'Essentiels à proximité',
    guideEssentialsDescription: 'Trouver des consignes, distributeurs, pharmacies, konbini et toilettes proches.',
    guideBasicsTitle: 'Premiers réflexes au Japon',
    guideBasicsDescription: 'Trains, pourboires, déchets et numéros utiles en cas de problème.',
    guidePhrasesTitle: 'Le japonais utile en voyage',
    guidePhrasesDescription: 'Restaurant, konbini, directions et paiement : phrases, romaji et traductions.',
    guideDirectoryTitle: 'Annuaire des bonnes adresses',
    guideDirectoryDescription: 'Restaurants, shopping, services pratiques et lieux à visiter.',
    guideNav: 'Voir tous les guides',
    alertEnable: 'M’alerter si le yen monte',
    alertDisable: 'Désactiver l’alerte',
    alertEnabledMessage: 'Alerte activée face au franc CFA (XOF et XAF). Elle fonctionne quand Yenly est ouvert.',
    alertDisabledMessage: 'Alerte désactivée.',
    alertPermissionDenied: 'Autorisez les notifications dans votre navigateur pour recevoir l’alerte.',
    alertUnsupported: 'Les notifications ne sont pas disponibles dans ce navigateur.',
    alertStorageError: 'Impossible d’enregistrer ce réglage sur cet appareil.',
    alertNotificationTitle: 'Le yen monte face au franc CFA',
    alertNotificationBody: 'Nouveau taux indicatif : {rates}',
  },
  en: {
    pageTitle: 'Yenly — Japanese Yen Converter',
    description: 'Convert Japanese yen to euros and other currencies using updated exchange rates.',
    brand: 'Yenly, home',
    headerNote: 'Currency exchange, made simple',
    convert: 'Convert',
    heroEyebrow: 'YOUR TRAVEL COMPANION',
    heroTitle: 'Japan, just a<br />conversion <span>away.</span>',
    heroDescription: 'Clear rates, instant calculations. Get ready for your next trip with peace of mind.',
    heroTrust: 'Exchange rates updated daily',
    artLocation: "JAPAN · 35° 41' N",
    artStamp: 'TRAVEL',
    converterEyebrow: 'CURRENCY CONVERTER',
    converterTitle: 'What’s your yen worth?',
    sending: 'You send',
    receiving: 'You receive approx.',
    amountAccessible: 'Amount to convert',
    receivedAmountAccessible: 'Amount in destination currency',
    fromCurrency: 'From currency',
    toCurrency: 'To currency',
    swap: 'Swap currencies',
    loading: 'Fetching exchange rates…',
    unavailable: 'Rates unavailable',
    refreshed: 'Rates updated',
    cachedRates: 'Saved rates',
    cachedError: 'Connection unavailable. Using the last saved rate. ({detail})',
    amountInvalid: 'Enter a valid amount to see the conversion.',
    rateLoading: 'Loading exchange rate…',
    rateUnavailable: 'The rate will appear when the service is available.',
    error: 'Unable to retrieve exchange rates. Check your connection and try again. ({detail})',
    update: 'Refresh',
    tryWith: 'Try with',
    footerMade: 'Made with care for your travels.',
    footerDisclaimer: 'Rates are indicative and may vary.',
    languages: 'Language',
    quickAmounts: 'Quick amounts',
    themeDark: 'Enable dark mode',
    themeLight: 'Enable light mode',
    themeSystem: 'Follow device theme',
    themeCurrentSystem: 'Automatic theme',
    themeCurrentLight: 'Light theme',
    themeCurrentDark: 'Dark theme',
    install: 'Install',
    installHelp: 'To install Yenly, tap Share in Safari, then choose “Add to Home Screen”.',
    guideEyebrow: 'THE YENLY GUIDE',
    guideTitle: 'Tokyo, made practical.',
    guideDescription: 'Useful travel tips and places to check before you go.',
    guideHalalTitle: 'Halal restaurants in Tokyo',
    guideHalalDescription: 'Find a place to eat and check halal options before booking.',
    guideMoneyTitle: 'Exchanging yen in Shibuya',
    guideMoneyDescription: 'Compare exchange counters, cash withdrawals and fees.',
    guideChargeSpotTitle: 'Rent a ChargeSPOT battery',
    guideChargeSpotDescription: 'Find a convenience-store station and learn how to rent and return a battery.',
    guideEssentialsTitle: 'Nearby essentials',
    guideEssentialsDescription: 'Find lockers, ATMs, pharmacies, convenience stores and public toilets nearby.',
    guideBasicsTitle: 'Japan travel basics',
    guideBasicsDescription: 'Train manners, tipping, rubbish and useful emergency numbers.',
    guidePhrasesTitle: 'Useful Japanese for travelers',
    guidePhrasesDescription: 'Phrases, romaji and translations for restaurants, shops, directions and payments.',
    guideDirectoryTitle: 'Tokyo places directory',
    guideDirectoryDescription: 'Restaurants, shopping, practical services and places to visit.',
    guideNav: 'Browse all guides',
    alertEnable: 'Alert me when the yen rises',
    alertDisable: 'Turn off yen alert',
    alertEnabledMessage: 'Alert enabled against the CFA franc (XOF and XAF). It works while Yenly is open.',
    alertDisabledMessage: 'Alert disabled.',
    alertPermissionDenied: 'Allow browser notifications to receive the alert.',
    alertUnsupported: 'Notifications are not available in this browser.',
    alertStorageError: 'This setting could not be saved on this device.',
    alertNotificationTitle: 'The yen is rising against the CFA franc',
    alertNotificationBody: 'New indicative rate: {rates}',
  },
  ja: {
    pageTitle: 'Yenly — 日本円の通貨換算',
    description: '最新の為替レートで、日本円をユーロや各国の通貨に換算できます。',
    brand: 'Yenly ホーム',
    headerNote: 'かんたん、シンプルな通貨換算',
    convert: '換算する',
    heroEyebrow: '旅のおともに',
    heroTitle: '日本旅行を、<br /><span>もっと身近に。</span>',
    heroDescription: 'わかりやすい為替レートで、すぐに換算。次の旅の準備を気軽に始めましょう。',
    heroTrust: '為替レートは毎日更新',
    artLocation: '日本 · 北緯35°41′',
    artStamp: '旅行',
    converterEyebrow: '通貨換算',
    converterTitle: '円はいくらになる？',
    sending: '換算する金額',
    receiving: '換算後の金額（目安）',
    amountAccessible: '換算する金額',
    receivedAmountAccessible: '換算後の通貨での金額',
    fromCurrency: '換算前の通貨',
    toCurrency: '換算後の通貨',
    swap: '通貨を入れ替える',
    loading: '為替レートを取得中…',
    unavailable: 'レートを取得できません',
    refreshed: 'レート更新',
    cachedRates: '保存済みレート',
    cachedError: '接続できません。保存済みのレートを使用しています。（{detail}）',
    amountInvalid: '換算する金額を正しく入力してください。',
    rateLoading: '為替レートを読み込み中…',
    rateUnavailable: 'サービスが利用可能になるとレートが表示されます。',
    error: '為替レートを取得できません。接続を確認して、もう一度お試しください。（{detail}）',
    update: '更新',
    tryWith: '金額を選ぶ',
    footerMade: '旅のために心を込めて。',
    footerDisclaimer: '表示レートは目安です。実際のレートと異なる場合があります。',
    languages: '言語',
    quickAmounts: '金額を選ぶ',
    themeDark: 'ダークモードにする',
    themeLight: 'ライトモードにする',
    themeSystem: '端末のテーマに合わせる',
    themeCurrentSystem: '自動テーマ',
    themeCurrentLight: 'ライトテーマ',
    themeCurrentDark: 'ダークテーマ',
    install: 'インストール',
    installHelp: 'Yenlyをインストールするには、Safariの共有ボタンをタップし、「ホーム画面に追加」を選択してください。',
    guideEyebrow: 'YENLY ガイド',
    guideTitle: '東京旅行を、もっと便利に。',
    guideDescription: '出発前に知っておきたい実用情報とスポット。',
    guideHalalTitle: '東京のハラールレストラン',
    guideHalalDescription: '予約前にハラール対応を確認して、お店を探しましょう。',
    guideMoneyTitle: '渋谷で円を両替するには',
    guideMoneyDescription: '両替所、ATM、手数料を比べてから利用しましょう。',
    guideChargeSpotTitle: 'ChargeSPOTのバッテリーを借りる',
    guideChargeSpotDescription: 'コンビニなどの設置場所と、借り方・返し方を確認できます。',
    guideEssentialsTitle: '近くの便利な場所',
    guideEssentialsDescription: 'コインロッカー、ATM、薬局、コンビニ、公衆トイレを探せます。',
    guideBasicsTitle: '日本旅行の基本マナー',
    guideBasicsDescription: '電車のマナー、チップ、ごみの分別、緊急時の電話番号。',
    guidePhrasesTitle: '旅行で使える日本語',
    guidePhrasesDescription: 'レストラン、コンビニ、道案内、支払いに使えるフレーズとローマ字訳。',
    guideDirectoryTitle: '東京のおすすめスポット',
    guideDirectoryDescription: 'レストラン、ショッピング、便利なサービス、観光スポット。',
    guideNav: 'すべてのガイドを見る',
    alertEnable: '円高の通知を受け取る',
    alertDisable: '円高アラートを停止',
    alertEnabledMessage: 'CFAフラン（XOF・XAF）に対する通知を設定しました。Yenlyを開いている間に通知します。',
    alertDisabledMessage: '通知を停止しました。',
    alertPermissionDenied: '通知を受け取るには、ブラウザーの通知を許可してください。',
    alertUnsupported: 'このブラウザーでは通知を利用できません。',
    alertStorageError: 'この端末に設定を保存できませんでした。',
    alertNotificationTitle: 'CFAフランに対して円高になりました',
    alertNotificationBody: '新しい参考レート：{rates}',
  },
  zh: {
    pageTitle: 'Yenly — 日元换算器',
    description: '使用每日更新的汇率，将日元换算成欧元及其他货币。',
    brand: 'Yenly 首页',
    headerNote: '轻松换汇，简单出行',
    convert: '开始换算',
    heroEyebrow: '您的旅行好帮手',
    heroTitle: '让日本之旅<br /><span>轻松换算。</span>',
    heroDescription: '汇率清晰，换算即时。轻松准备下一次日本之旅。',
    heroTrust: '汇率每日更新',
    artLocation: '日本 · 北纬35°41′',
    artStamp: '旅行',
    converterEyebrow: '货币换算器',
    converterTitle: '日元值多少钱？',
    sending: '您支付',
    receiving: '预计可兑换',
    amountAccessible: '要换算的金额',
    receivedAmountAccessible: '兑换后的金额',
    fromCurrency: '原货币',
    toCurrency: '目标货币',
    swap: '交换货币',
    loading: '正在获取汇率…',
    unavailable: '汇率暂不可用',
    refreshed: '汇率已更新',
    cachedRates: '已保存的汇率',
    cachedError: '网络不可用，正在使用上次保存的汇率。（{detail}）',
    amountInvalid: '请输入有效金额以查看换算结果。',
    rateLoading: '正在加载汇率…',
    rateUnavailable: '服务恢复后将显示汇率。',
    error: '无法获取汇率。请检查网络连接后重试。（{detail}）',
    update: '刷新',
    tryWith: '试试这些金额',
    footerMade: '用心为您的旅程打造。',
    footerDisclaimer: '汇率仅供参考，实际汇率可能有所不同。',
    languages: '语言',
    quickAmounts: '快捷金额',
    themeDark: '切换到深色模式',
    themeLight: '切换到浅色模式',
    themeSystem: '跟随设备主题',
    themeCurrentSystem: '自动主题',
    themeCurrentLight: '浅色主题',
    themeCurrentDark: '深色主题',
    install: '安装',
    installHelp: '在 Safari 中轻点“分享”，然后选择“添加到主屏幕”即可安装 Yenly。',
    guideEyebrow: 'YENLY 旅行指南',
    guideTitle: '让东京旅行更方便。',
    guideDescription: '出发前了解实用信息和旅行建议。',
    guideHalalTitle: '东京清真餐厅',
    guideHalalDescription: '寻找餐厅，并在预订前确认清真选项。',
    guideMoneyTitle: '在涩谷兑换日元',
    guideMoneyDescription: '比较兑换柜台、ATM取款和手续费。',
    guideChargeSpotTitle: '租用 ChargeSPOT 充电宝',
    guideChargeSpotDescription: '查找便利店里的租借点，了解如何借用和归还充电宝。',
    guideEssentialsTitle: '附近实用地点',
    guideEssentialsDescription: '查找储物柜、ATM、药店、便利店和公共厕所。',
    guideBasicsTitle: '日本旅行基本礼仪',
    guideBasicsDescription: '列车礼仪、小费、垃圾分类和紧急联系电话。',
    guidePhrasesTitle: '旅行实用日语',
    guidePhrasesDescription: '餐厅、便利店、问路和付款常用语，附罗马字和翻译。',
    guideDirectoryTitle: '东京实用地点指南',
    guideDirectoryDescription: '餐厅、购物、实用服务和观光地点。',
    guideNav: '查看全部旅行指南',
    alertEnable: '日元升值时提醒我',
    alertDisable: '关闭日元提醒',
    alertEnabledMessage: '已开启日元兑西非法郎和中非法郎提醒。Yenly 打开时会检查汇率。',
    alertDisabledMessage: '提醒已关闭。',
    alertPermissionDenied: '请在浏览器中允许通知，以接收提醒。',
    alertUnsupported: '此浏览器不支持通知。',
    alertStorageError: '无法在此设备上保存此设置。',
    alertNotificationTitle: '日元兑 CFA 法郎升值',
    alertNotificationBody: '最新参考汇率：{rates}',
  },
}

const localeByLanguage = { fr: 'fr-FR', en: 'en-GB', ja: 'ja-JP', zh: 'zh-CN' }
const htmlLanguageByLanguage = { fr: 'fr', en: 'en', ja: 'ja', zh: 'zh-CN' }
const currencyOptions = (language) => currencies
  .map(({ code, names }) => `<option value="${code}">${code} — ${names[language]}</option>`)
  .join('')

const app = document.querySelector('#app')

app.innerHTML = `
  <div class="page-shell">
    <header class="topbar">
      <a class="brand" href="#" aria-label="Yenly, accueil">
        <span class="brand-mark" aria-hidden="true">¥</span>
        <span>yenly<span class="brand-dot">.</span></span>
      </a>
      <div class="topbar-note"><span class="live-dot"></span> <span data-i18n="headerNote">Le change, en toute simplicité</span></div>
      <div class="topbar-actions">
        <button class="install-button" id="install" type="button" hidden><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span data-i18n="install">Installer</span></button>
        <button class="theme-toggle" id="theme-toggle" type="button" aria-label="Thème automatique" title="Thème automatique">
          <svg class="sun-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.7"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
          <svg class="moon-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.2 15.1A8.6 8.6 0 0 1 8.9 3.8 8.7 8.7 0 1 0 20.2 15.1Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <svg class="system-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M8 21h8m-4-4v4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
        </button>
        <div class="language-menu">
          <button class="language-menu-trigger" id="language-menu-trigger" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="language-menu-list">
            <span data-i18n="languages">Language</span>
            <span class="language-current" id="language-current">EN</span>
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <div class="language-menu-list" id="language-menu-list" role="menu" aria-labelledby="language-menu-trigger" hidden>
            <button type="button" class="language-button is-active" data-language="en" role="menuitemradio" aria-checked="true">English</button>
            <button type="button" class="language-button" data-language="fr" role="menuitemradio" aria-checked="false">Français</button>
            <button type="button" class="language-button" data-language="ja" role="menuitemradio" aria-checked="false">日本語</button>
            <button type="button" class="language-button" data-language="zh" role="menuitemradio" aria-checked="false">中文</button>
          </div>
        </div>
      </div>
    </header>

    <main class="home-main">
      <section class="hero" aria-labelledby="page-title">
        <div class="hero-copy">
          <p class="eyebrow"><span class="eyebrow-line"></span> <span data-i18n="heroEyebrow">VOTRE COMPAGNON DE VOYAGE</span></p>
          <h1 id="page-title" data-i18n="heroTitle">Le Japon, à portée<br />de <span>conversion.</span></h1>
          <p class="hero-description" data-i18n="heroDescription">Un taux clair, un calcul instantané. Préparez votre prochain départ l’esprit léger.</p>
          <div class="hero-trust"><span aria-hidden="true">✦</span> <span data-i18n="heroTrust">Taux de change mis à jour en temps réel</span></div>
        </div>

        <div class="hero-art" aria-hidden="true">
          <div class="sun"></div>
          <div class="art-caption"><span>日本</span><span data-i18n="artLocation">JAPON · 35° 41' N</span></div>
          <svg class="mountain-art" viewBox="0 0 560 390" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M37 328 205 113l41 52 68-96 212 259H37Z" fill="#F8F3E9"/>
            <path d="m205 113 41 52 38-54-29-8-19-24-31 34Z" fill="#fffdf8"/>
            <path d="M0 328h560v62H0z" fill="#D9E7DD"/>
            <path d="M75 328c57-23 119-25 185-3 72 24 141 17 229-5" stroke="#B4CABB" stroke-width="2"/>
            <path d="M46 355c89-24 168-26 236-7 80 22 161 17 237-6" stroke="#B4CABB" stroke-width="2"/>
            <path d="M374 328c4-48 18-73 43-73s38 25 43 73" fill="#6D887A"/>
            <path d="M360 288c36-18 83-18 116 0M370 275c27-15 69-15 96 0M384 261c19-12 47-12 68 0" stroke="#F8F3E9" stroke-width="7" stroke-linecap="round"/>
            <path d="M421 255v73" stroke="#6D887A" stroke-width="3"/>
            <path d="M402 328c4-35 11-50 20-50s16 15 20 50" fill="#6D887A"/>
          </svg>
          <div class="art-stamp">旅<br /><span data-i18n="artStamp">VOYAGE</span></div>
        </div>
      </section>

      <section class="converter-section" id="convertisseur" aria-labelledby="converter-title">
        <div class="section-heading">
          <div>
            <p class="eyebrow"><span class="eyebrow-line"></span> <span data-i18n="converterEyebrow">CONVERTISSEUR DE DEVISES</span></p>
            <h2 id="converter-title" data-i18n="converterTitle">Combien vaut votre yen ?</h2>
          </div>
          <div class="update-chip"><span class="live-dot"></span><span id="rate-status">Récupération des taux…</span></div>
        </div>

        <div class="converter-card">
          <div class="conversion-fields">
            <div class="currency-field">
              <label for="amount" data-i18n="sending">Vous envoyez</label>
              <div class="amount-row">
                <input id="amount" type="text" value="10000" inputmode="decimal" enterkeyhint="done" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="Montant à convertir" />
                <span class="currency-flag" id="from-flag" aria-hidden="true">🇯🇵</span>
                <select id="from-currency" aria-label="Devise de départ"></select>
              </div>
              <p class="field-hint" id="from-name">Yen japonais</p>
            </div>

            <button class="swap-button" id="swap" type="button" aria-label="Inverser les devises" title="Inverser les devises">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 7h12m0 0-3-3m3 3-3 3M17 17H5m0 0 3 3m-3-3 3-3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>

            <div class="currency-field result-field">
              <label for="result" data-i18n="receiving">Vous recevez environ</label>
              <div class="amount-row">
                <input id="result" type="text" inputmode="decimal" placeholder="—" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Montant dans la devise d’arrivée" />
                <span class="currency-flag" id="to-flag" aria-hidden="true">🇪🇺</span>
                <select id="to-currency" aria-label="Devise d’arrivée"></select>
              </div>
              <p class="field-hint" id="to-name">Euro</p>
            </div>
          </div>

          <div class="converter-divider"></div>
          <div class="converter-bottom">
            <div class="rate-line"><span class="rate-icon" aria-hidden="true">↗</span><span id="rate-line">Chargement du taux…</span></div>
            <div class="converter-actions">
              <button class="refresh-button" id="refresh" type="button"><span aria-hidden="true">↻</span> <span data-i18n="update">Actualiser</span></button>
              <button class="alert-toggle" id="yen-alert-toggle" type="button" aria-pressed="false">M’alerter si le yen monte</button>
            </div>
          </div>
          <p class="alert-status" id="yen-alert-status" role="status" aria-live="polite"></p>
          <p class="error-message" id="error-message" role="alert" hidden></p>
        </div>

        <div class="quick-amounts" aria-label="Montants rapides">
          <span data-i18n="tryWith">Essayez avec</span>
          <button type="button" data-amount="10000">¥10 000</button>
          <button type="button" data-amount="50000">¥50 000</button>
          <button type="button" data-amount="100000">¥100 000</button>
        </div>
      </section>

      <section class="guide-preview" aria-labelledby="guide-title">
        <p class="eyebrow"><span class="eyebrow-line"></span> <span data-i18n="guideEyebrow">LE GUIDE YENLY</span></p>
        <h2 id="guide-title" data-i18n="guideTitle">Tokyo, côté pratique.</h2>
        <p class="guide-preview-description" data-i18n="guideDescription">Des repères utiles et des adresses à vérifier avant de partir.</p>
        <div class="guide-preview-grid">
          <a class="guide-preview-card" href="/guide/restaurants-halal-tokyo.html">
            <span class="guide-card-icon" aria-hidden="true">食</span>
            <span class="guide-card-copy">
              <strong data-i18n="guideHalalTitle">Restaurants halal à Tokyo</strong>
              <span data-i18n="guideHalalDescription">Trouver une table et vérifier les options halal avant de réserver.</span>
            </span>
            <span class="guide-card-arrow" aria-hidden="true">↗</span>
          </a>
          <a class="guide-preview-card" href="/guide/change-yens-shibuya.html">
            <span class="guide-card-icon" aria-hidden="true">¥</span>
            <span class="guide-card-copy">
              <strong data-i18n="guideMoneyTitle">Changer ses yens à Shibuya</strong>
              <span data-i18n="guideMoneyDescription">Comparer bureaux de change, retraits et frais avant de payer.</span>
            </span>
            <span class="guide-card-arrow" aria-hidden="true">↗</span>
          </a>
          <a class="guide-preview-card" href="/guide/chargespot-konbini.html">
            <span class="guide-card-icon" aria-hidden="true">充</span>
            <span class="guide-card-copy">
              <strong data-i18n="guideChargeSpotTitle">Louer une batterie ChargeSPOT</strong>
              <span data-i18n="guideChargeSpotDescription">Trouver un point dans un konbini et comprendre comment emprunter puis rendre la batterie.</span>
            </span>
            <span class="guide-card-arrow" aria-hidden="true">↗</span>
          </a>
          <a class="guide-preview-card" href="/guide/premiers-reflexes-japon.html">
            <span class="guide-card-icon" aria-hidden="true">礼</span>
            <span class="guide-card-copy">
              <strong data-i18n="guideBasicsTitle">Premiers réflexes au Japon</strong>
              <span data-i18n="guideBasicsDescription">Trains, pourboires, déchets et numéros utiles en cas de problème.</span>
            </span>
            <span class="guide-card-arrow" aria-hidden="true">↗</span>
          </a>
          <a class="guide-preview-card" href="/guide/phrases-japon-voyage.html">
            <span class="guide-card-icon" aria-hidden="true">あ</span>
            <span class="guide-card-copy">
              <strong data-i18n="guidePhrasesTitle">Le japonais utile en voyage</strong>
              <span data-i18n="guidePhrasesDescription">Restaurant, konbini, directions et paiement : phrases, romaji et traductions.</span>
            </span>
            <span class="guide-card-arrow" aria-hidden="true">↗</span>
          </a>
          <a class="guide-preview-card" href="/guide/#essentiels">
            <span class="guide-card-icon" aria-hidden="true">⌖</span>
            <span class="guide-card-copy">
              <strong data-i18n="guideEssentialsTitle">Essentiels à proximité</strong>
              <span data-i18n="guideEssentialsDescription">Trouver des consignes, distributeurs, pharmacies, konbini et toilettes proches.</span>
            </span>
            <span class="guide-card-arrow" aria-hidden="true">↗</span>
          </a>
          <a class="guide-preview-card home-guide-feature" href="/guide/#annuaire">
            <span class="guide-card-icon" aria-hidden="true">⌖</span>
            <span class="guide-card-copy">
              <strong data-i18n="guideDirectoryTitle">Annuaire des bonnes adresses</strong>
              <span data-i18n="guideDirectoryDescription">Restaurants, shopping, services pratiques et lieux à visiter.</span>
            </span>
            <span class="guide-card-arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      </section>

      <footer class="footer"><span data-i18n="footerMade">Fait avec soin pour vos voyages.</span><a href="/guide/" data-i18n="guideNav">Voir tous les guides</a><span data-i18n="footerDisclaimer">Les taux sont indicatifs et peuvent varier.</span></footer>
    </main>
  </div>
`

const amountInput = document.querySelector('#amount')
const fromSelect = document.querySelector('#from-currency')
const toSelect = document.querySelector('#to-currency')
const resultInput = document.querySelector('#result')
const fromFlag = document.querySelector('#from-flag')
const toFlag = document.querySelector('#to-flag')
const fromName = document.querySelector('#from-name')
const toName = document.querySelector('#to-name')
const rateLine = document.querySelector('#rate-line')
const rateStatus = document.querySelector('#rate-status')
const errorMessage = document.querySelector('#error-message')
const refreshButton = document.querySelector('#refresh')
const yenAlertToggle = document.querySelector('#yen-alert-toggle')
const yenAlertStatus = document.querySelector('#yen-alert-status')
const swapButton = document.querySelector('#swap')
const quickAmountButtons = document.querySelectorAll('[data-amount]')
const languageButtons = document.querySelectorAll('[data-language]')
const translatableElements = document.querySelectorAll('[data-i18n]')
const languageMenu = document.querySelector('.language-menu')
const languageMenuTrigger = document.querySelector('#language-menu-trigger')
const languageMenuList = document.querySelector('#language-menu-list')
const languageCurrent = document.querySelector('#language-current')
const metaDescription = document.querySelector('meta[name="description"]')
const brandLink = document.querySelector('.brand')
const quickAmounts = document.querySelector('.quick-amounts')
const themeToggle = document.querySelector('#theme-toggle')
const installButton = document.querySelector('#install')
const themeColorMeta = document.querySelector('meta[name="theme-color"]')
const appleStatusMeta = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')
let rates = null
let ratesDate = null
let ratesBase = null
const storedLanguage = localStorage.getItem('yenly-language')
let currentLanguage = Object.prototype.hasOwnProperty.call(translations, storedLanguage) ? storedLanguage : 'en'
let ratesError = null
let activeRateRequest = null
let rateRequestId = 0
let installPrompt = null
let themePreference = 'system'
let ratesAreCached = false
let activeAmountSide = 'from'
let resultCurrencyCode = 'EUR'
let yenAlertEnabled = false
let yenAlertStatusKey = null
let lastRateRequestAt = 0
const yenAlertPreferenceKey = 'yenly-yen-cfa-alert-enabled'
const yenAlertSnapshotKey = 'yenly-yen-cfa-alert-snapshot'
const cfaCurrencies = ['XOF', 'XAF']
const rateRefreshIntervalMs = 6 * 60 * 60 * 1000

try {
  yenAlertEnabled = localStorage.getItem(yenAlertPreferenceKey) === 'true'
} catch (error) {
  console.warn('Yenly could not read the yen alert preference.', error)
}

function updateYenAlertControl() {
  const copy = translations[currentLanguage]
  yenAlertToggle.textContent = yenAlertEnabled ? copy.alertDisable : copy.alertEnable
  yenAlertToggle.setAttribute('aria-pressed', String(yenAlertEnabled))
  let statusKey = yenAlertStatusKey || (yenAlertEnabled ? 'alertEnabledMessage' : 'alertDisabledMessage')
  if (yenAlertEnabled && typeof Notification === 'undefined') statusKey = 'alertUnsupported'
  else if (yenAlertEnabled && Notification.permission !== 'granted') statusKey = 'alertPermissionDenied'
  yenAlertStatus.textContent = copy[statusKey]
}

function saveYenAlertSnapshot(rateData, date) {
  const jpyRate = rateData.JPY
  const snapshotRates = Object.fromEntries(
    cfaCurrencies.map((code) => [code, rateData[code] / jpyRate]),
  )

  if (!Number.isFinite(jpyRate) || jpyRate <= 0
    || cfaCurrencies.some((code) => !Number.isFinite(snapshotRates[code]) || snapshotRates[code] <= 0)) {
    return false
  }

  try {
    localStorage.setItem(yenAlertSnapshotKey, JSON.stringify({
      updatedAt: date.toISOString(),
      rates: snapshotRates,
    }))
    return true
  } catch (error) {
    console.warn('Yenly could not save the yen alert baseline.', error)
    return false
  }
}

function checkForYenIncrease(rateData, date) {
  if (!yenAlertEnabled) return

  const jpyRate = rateData.JPY
  const currentRates = Object.fromEntries(
    cfaCurrencies.map((code) => [code, rateData[code] / jpyRate]),
  )
  if (!Number.isFinite(jpyRate) || jpyRate <= 0
    || cfaCurrencies.some((code) => !Number.isFinite(currentRates[code]) || currentRates[code] <= 0)) {
    return
  }

  let previousSnapshot
  try {
    previousSnapshot = JSON.parse(localStorage.getItem(yenAlertSnapshotKey) || 'null')
  } catch (error) {
    console.warn('Yenly found an invalid yen alert baseline.', error)
  }

  const previousDate = new Date(previousSnapshot?.updatedAt)
  if (!previousSnapshot?.rates || !Number.isFinite(previousDate.getTime())) {
    saveYenAlertSnapshot(rateData, date)
    return
  }
  if (date <= previousDate) return

  const increasedCurrencies = cfaCurrencies.filter((code) =>
    Number.isFinite(previousSnapshot.rates[code]) && currentRates[code] > previousSnapshot.rates[code],
  )
  if (increasedCurrencies.length > 0 && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    const formattedRates = increasedCurrencies
      .map((code) => `1 JPY = ${formatAmount(currentRates[code], currentLanguage, true, 4)} ${code}`)
      .join(' · ')
    try {
      new Notification(translations[currentLanguage].alertNotificationTitle, {
        body: translations[currentLanguage].alertNotificationBody.replace('{rates}', formattedRates),
        tag: 'yenly-jpy-cfa-increase',
      })
    } catch (error) {
      console.warn('Yenly could not display a yen alert notification.', error)
    }
  }

  saveYenAlertSnapshot(rateData, date)
}

function getInitialThemePreference() {
  try {
    const savedPreference = localStorage.getItem('yenly-theme-mode')
    if (savedPreference === 'light' || savedPreference === 'dark' || savedPreference === 'system') {
      return savedPreference
    }
  } catch (error) {
    console.warn('Yenly could not read the saved theme preference.', error)
  }

  return 'system'
}

function setThemePreference(preference, persist = false) {
  themePreference = preference
  const followsDarkScheme = colorSchemePreference.matches
  const theme = preference === 'system'
    ? (followsDarkScheme ? 'dark' : 'light')
    : preference

  document.documentElement.dataset.themeMode = preference
  document.documentElement.dataset.theme = theme
  themeColorMeta.content = theme === 'dark' ? '#171d19' : '#f8f8f5'
  appleStatusMeta.content = theme === 'dark' ? 'black-translucent' : 'default'

  const copy = translations[currentLanguage]
  const currentLabelKey = preference === 'system'
    ? 'themeCurrentSystem'
    : preference === 'dark'
      ? 'themeCurrentDark'
      : 'themeCurrentLight'
  const appearanceLabelKey = theme === 'dark' ? 'themeCurrentDark' : 'themeCurrentLight'
  const label = preference === 'system'
    ? `${copy[currentLabelKey]} (${copy[appearanceLabelKey]})`
    : copy[currentLabelKey]
  themeToggle.setAttribute('aria-label', label)
  themeToggle.title = `${label} · ${copy.themeSystem}`

  if (persist) {
    try {
      localStorage.setItem('yenly-theme-mode', preference)
    } catch (error) {
      console.warn('Yenly could not save the theme preference.', error)
    }
  }
}

function getPreferredResultCurrency() {
  try {
    const savedCurrency = localStorage.getItem('yenly-result-currency')
    if (currencies.some(({ code }) => code === savedCurrency)) return savedCurrency
  } catch (error) {
    console.warn('Yenly could not read the preferred result currency.', error)
  }

  return 'EUR'
}

function savePreferredResultCurrency(currency) {
  try {
    localStorage.setItem('yenly-result-currency', currency)
  } catch (error) {
    console.warn('Yenly could not save the preferred result currency.', error)
  }
}

fromSelect.value = 'JPY'
toSelect.value = getPreferredResultCurrency()

function getCurrency(code) {
  return currencies.find((currency) => currency.code === code)
}

function formatNumber(
  value,
  currency,
  maximumFractionDigits = new Intl.NumberFormat(localeByLanguage[currentLanguage], {
    style: 'currency',
    currency,
  }).resolvedOptions().maximumFractionDigits,
) {
  return new Intl.NumberFormat(localeByLanguage[currentLanguage], {
    style: 'currency',
    currency,
    minimumFractionDigits: Math.min(2, maximumFractionDigits),
    maximumFractionDigits,
  }).format(value)
}

function getNumberSymbols(language) {
  const parts = new Intl.NumberFormat(localeByLanguage[language]).formatToParts(12345.6)
  return {
    group: parts.find((part) => part.type === 'group')?.value,
    decimal: parts.find((part) => part.type === 'decimal')?.value || '.',
  }
}

function parseLocalizedNumber(value, language, currency = null) {
  const trimmedValue = value.trim()
  if (!trimmedValue) return Number.NaN

  const { group, decimal } = getNumberSymbols(language)
  let normalized = trimmedValue.replace(/[\s\u00a0\u202f\u2009']/g, '')
  if (currency) {
    const currencySymbol = new Intl.NumberFormat(localeByLanguage[language], {
      style: 'currency',
      currency,
    }).formatToParts(0).find((part) => part.type === 'currency')?.value
    if (currencySymbol) normalized = normalized.split(currencySymbol).join('')
  }
  if (group && group !== decimal) normalized = normalized.split(group).join('')

  if (decimal !== '.') {
    if (normalized.includes(decimal)) {
      normalized = normalized.replace(decimal, '.')
    }
  }

  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(normalized)) return Number.NaN
  return Number(normalized)
}

function formatAmount(value, language, useGrouping = true, maximumFractionDigits = 6) {
  return new Intl.NumberFormat(localeByLanguage[language], {
    useGrouping,
    maximumFractionDigits,
  }).format(value)
}

function renderConversion() {
  const from = fromSelect.value
  const to = toSelect.value
  const isFromAmount = activeAmountSide === 'from'
  const activeInput = isFromAmount ? amountInput : resultInput
  const amount = parseLocalizedNumber(
    activeInput.value,
    currentLanguage,
    isFromAmount ? null : resultCurrencyCode,
  )
  const fromCurrency = getCurrency(from)
  const toCurrency = getCurrency(to)

  fromFlag.textContent = fromCurrency.flag
  toFlag.textContent = toCurrency.flag
  fromName.textContent = fromCurrency.names[currentLanguage]
  toName.textContent = toCurrency.names[currentLanguage]

  if (!Number.isFinite(amount) || amount < 0) {
    if (isFromAmount) resultInput.value = ''
    else amountInput.value = ''
    rateLine.textContent = translations[currentLanguage].amountInvalid
    return
  }

  if (!rates) {
    if (isFromAmount) resultInput.value = ''
    else amountInput.value = ''
    rateLine.textContent = ratesError
      ? translations[currentLanguage].rateUnavailable
      : translations[currentLanguage].rateLoading
    return
  }

  if (ratesBase !== from || !Number.isFinite(rates[to])) {
    if (isFromAmount) resultInput.value = ''
    else amountInput.value = ''
    rateLine.textContent = translations[currentLanguage].rateLoading
    return
  }

  const exchangeRate = rates[to]
  if (isFromAmount) {
    resultInput.value = formatNumber(amount * exchangeRate, to)
    resultCurrencyCode = to
  } else {
    const sourceFractionDigits = new Intl.NumberFormat(localeByLanguage[currentLanguage], {
      style: 'currency',
      currency: from,
    }).resolvedOptions().maximumFractionDigits
    amountInput.value = formatAmount(amount / exchangeRate, currentLanguage, true, sourceFractionDigits)
  }
  rateLine.textContent = `1 ${from} = ${new Intl.NumberFormat(localeByLanguage[currentLanguage], {
    maximumSignificantDigits: 6,
  }).format(exchangeRate)} ${to}`
}

function updateRateStatus() {
  const copy = translations[currentLanguage]
  if (rates && ratesAreCached) {
    rateStatus.textContent = `${copy.cachedRates} · ${new Intl.DateTimeFormat(localeByLanguage[currentLanguage], {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Paris',
    }).format(ratesDate)}`
  } else if (ratesError) {
    rateStatus.textContent = copy.unavailable
  } else if (!rates) {
    rateStatus.textContent = copy.loading
  } else {
    rateStatus.textContent = `${copy.refreshed} · ${new Intl.DateTimeFormat(localeByLanguage[currentLanguage], {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Paris',
    }).format(ratesDate)}`
  }
}

function setLanguage(language) {
  const currentInput = activeAmountSide === 'from' ? amountInput : resultInput
  const currentAmount = parseLocalizedNumber(
    currentInput.value,
    currentLanguage,
    activeAmountSide === 'from' ? null : resultCurrencyCode,
  )
  currentLanguage = language
  localStorage.setItem('yenly-language', language)
  const copy = translations[language]
  if (Number.isFinite(currentAmount) && currentAmount >= 0) {
    if (activeAmountSide === 'from') {
      amountInput.value = formatAmount(currentAmount, language, document.activeElement !== amountInput)
    } else {
      resultInput.value = document.activeElement === resultInput
        ? formatAmount(currentAmount, language, false)
        : formatNumber(currentAmount, resultCurrencyCode)
    }
  }
  document.documentElement.lang = htmlLanguageByLanguage[language]
  amountInput.lang = localeByLanguage[language]
  resultInput.lang = localeByLanguage[language]
  amountInput.inputMode = 'decimal'
  resultInput.inputMode = 'decimal'
  document.title = copy.pageTitle
  metaDescription.content = copy.description
  brandLink.setAttribute('aria-label', copy.brand)
  quickAmounts.setAttribute('aria-label', copy.quickAmounts)

  translatableElements.forEach((element) => {
    const key = element.dataset.i18n
    element.innerHTML = copy[key]
  })

  const selectedFrom = fromSelect.value || 'JPY'
  const selectedTo = toSelect.value || getPreferredResultCurrency()
  fromSelect.innerHTML = currencyOptions(language)
  toSelect.innerHTML = currencyOptions(language)
  fromSelect.value = selectedFrom
  toSelect.value = selectedTo
  resultCurrencyCode = selectedTo
  swapButton.setAttribute('aria-label', copy.swap)
  swapButton.title = copy.swap
  amountInput.setAttribute('aria-label', copy.amountAccessible)
  resultInput.setAttribute('aria-label', copy.receivedAmountAccessible)
  fromSelect.setAttribute('aria-label', copy.fromCurrency)
  toSelect.setAttribute('aria-label', copy.toCurrency)
  languageButtons.forEach((button) => {
    const active = button.dataset.language === language
    button.classList.toggle('is-active', active)
    button.setAttribute('aria-checked', String(active))
  })
  languageCurrent.textContent = { en: 'EN', fr: 'FR', ja: 'JP', zh: '中文' }[language]
  languageMenuTrigger.setAttribute('aria-label', `${copy.languages}: ${languageCurrent.textContent}`)
  quickAmountButtons.forEach((button) => {
    const formattedAmount = formatAmount(Number(button.dataset.amount), language, true)
    button.textContent = language === 'fr' ? `${formattedAmount} ¥` : `¥${formattedAmount}`
  })
  setThemePreference(themePreference)
  if (ratesError) {
    const errorCopy = rates ? copy.cachedError : copy.error
    errorMessage.textContent = errorCopy.replace('{detail}', ratesError)
  }
  updateYenAlertControl()
  updateRateStatus()
  renderConversion()
}

function readCachedRates(base) {
  const storageKey = `yenly-rates-${base}`
  let serializedRates

  try {
    serializedRates = localStorage.getItem(storageKey)
  } catch (error) {
    console.warn('Yenly could not read saved exchange rates.', error)
    return null
  }

  if (!serializedRates) return null

  try {
    const cachedData = JSON.parse(serializedRates)
    const date = new Date(cachedData.updatedAt)
    const isValid = cachedData.base === base
      && Number.isFinite(date.getTime())
      && currencies.every(({ code }) => Number.isFinite(cachedData.rates?.[code]) && cachedData.rates[code] > 0)

    if (isValid) return { rates: cachedData.rates, date }

    localStorage.removeItem(storageKey)
  } catch (error) {
    console.warn('Yenly found invalid saved exchange rates.', error)
    try {
      localStorage.removeItem(storageKey)
    } catch (storageError) {
      console.warn('Yenly could not remove invalid saved exchange rates.', storageError)
    }
  }

  return null
}

function saveRatesCache(base, savedRates, date) {
  try {
    localStorage.setItem(`yenly-rates-${base}`, JSON.stringify({
      base,
      rates: savedRates,
      updatedAt: date.toISOString(),
    }))
  } catch (error) {
    console.warn('Yenly could not save exchange rates for offline use.', error)
  }
}

async function loadRates() {
  if (activeRateRequest) activeRateRequest.abort()
  const controller = new AbortController()
  activeRateRequest = controller
  const requestId = ++rateRequestId
  const requestedBase = fromSelect.value
  lastRateRequestAt = Date.now()

  const cachedRates = readCachedRates(requestedBase)
  rates = cachedRates?.rates ?? null
  ratesDate = cachedRates?.date ?? null
  ratesBase = cachedRates ? requestedBase : null
  ratesAreCached = Boolean(cachedRates)
  ratesError = null
  refreshButton.disabled = true
  errorMessage.hidden = true
  updateRateStatus()
  renderConversion()

  try {
    const response = await fetch(`https://open.er-api.com/v6/latest/${requestedBase}`, {
      signal: controller.signal,
    })
    if (!response.ok) {
      throw new Error(`Le service a répondu avec le statut ${response.status}.`)
    }

    const data = await response.json()
    if (
      data.result !== 'success'
      || data.base_code !== requestedBase
      || !data.rates
      || !data.time_last_update_utc
    ) {
      throw new Error('Le service de taux a renvoyé une réponse invalide.')
    }

    const newRates = data.rates
    if (!currencies.every(({ code }) => Number.isFinite(newRates[code]) && newRates[code] > 0)) {
      throw new Error('Le service ne fournit pas tous les taux nécessaires.')
    }

    if (requestId !== rateRequestId) return
    rates = newRates
    ratesDate = new Date(data.time_last_update_utc)
    ratesBase = requestedBase
    ratesAreCached = false
    saveRatesCache(requestedBase, newRates, ratesDate)
    checkForYenIncrease(newRates, ratesDate)
    updateRateStatus()
    renderConversion()
  } catch (error) {
    if (requestId !== rateRequestId || error.name === 'AbortError') return
    ratesError = error.message
    if (!ratesAreCached) {
      rates = null
      ratesDate = null
      ratesBase = null
    }
    updateRateStatus()
    const errorCopy = rates ? translations[currentLanguage].cachedError : translations[currentLanguage].error
    errorMessage.textContent = errorCopy.replace('{detail}', ratesError)
    errorMessage.hidden = false
    if (rates) {
      renderConversion()
    } else {
      renderConversion()
    }
  } finally {
    if (requestId === rateRequestId) {
      activeRateRequest = null
      refreshButton.disabled = false
    }
  }
}

async function toggleYenAlert() {
  if (yenAlertEnabled) {
    try {
      localStorage.removeItem(yenAlertPreferenceKey)
      localStorage.removeItem(yenAlertSnapshotKey)
    } catch (error) {
      console.warn('Yenly could not disable the yen alert.', error)
      yenAlertStatusKey = 'alertStorageError'
      updateYenAlertControl()
      return
    }

    yenAlertEnabled = false
    yenAlertStatusKey = 'alertDisabledMessage'
    updateYenAlertControl()
    return
  }

  if (!window.isSecureContext || typeof Notification === 'undefined') {
    yenAlertStatusKey = 'alertUnsupported'
    updateYenAlertControl()
    return
  }

  let permission
  try {
    permission = Notification.permission === 'granted'
      ? 'granted'
      : await Notification.requestPermission()
  } catch (error) {
    console.warn('Yenly could not request notification permission.', error)
    yenAlertStatusKey = 'alertPermissionDenied'
    updateYenAlertControl()
    return
  }

  if (permission !== 'granted') {
    yenAlertStatusKey = 'alertPermissionDenied'
    updateYenAlertControl()
    return
  }

  try {
    localStorage.setItem(yenAlertPreferenceKey, 'true')
  } catch (error) {
    console.warn('Yenly could not save the yen alert preference.', error)
    yenAlertStatusKey = 'alertStorageError'
    updateYenAlertControl()
    return
  }

  yenAlertEnabled = true
  yenAlertStatusKey = 'alertEnabledMessage'
  if (rates && ratesDate && !saveYenAlertSnapshot(rates, ratesDate)) {
    yenAlertStatusKey = 'alertStorageError'
  }
  updateYenAlertControl()
}

function refreshRatesIfStale() {
  if (!document.hidden && Date.now() - lastRateRequestAt >= rateRefreshIntervalMs) {
    loadRates()
  }
}

themeToggle.addEventListener('click', () => {
  const currentTheme = document.documentElement.dataset.theme
  const nextPreference = themePreference === 'system'
    ? (currentTheme === 'dark' ? 'light' : 'dark')
    : themePreference === 'light'
      ? 'dark'
      : 'system'
  setThemePreference(nextPreference, true)
})

const colorSchemePreference = window.matchMedia('(prefers-color-scheme: dark)')
const handleColorSchemeChange = () => {
  if (themePreference === 'system') setThemePreference('system')
}
if (colorSchemePreference.addEventListener) {
  colorSchemePreference.addEventListener('change', handleColorSchemeChange)
} else {
  colorSchemePreference.addListener(handleColorSchemeChange)
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  installPrompt = event
  installButton.hidden = false
})

window.addEventListener('appinstalled', () => {
  installPrompt = null
  installButton.hidden = true
})

const isIosDevice = /iPhone|iPad|iPod/.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
if (isIosDevice && !window.matchMedia('(display-mode: standalone)').matches) {
  installButton.hidden = false
}

installButton.addEventListener('click', async () => {
  if (!installPrompt) {
    window.alert(translations[currentLanguage].installHelp)
    return
  }

  await installPrompt.prompt()
  await installPrompt.userChoice
  installPrompt = null
  installButton.hidden = true
})

setThemePreference(getInitialThemePreference())

if ('serviceWorker' in navigator && import.meta.env.DEV) {
  window.addEventListener('load', async () => {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations()
      const isYenlyWorker = (worker) => worker && new URL(worker.scriptURL).pathname === '/sw.js'
      const yenlyRegistrations = registrations.filter((registration) =>
        [registration.active, registration.waiting, registration.installing].some(isYenlyWorker),
      )
      const hadYenlyController = isYenlyWorker(navigator.serviceWorker.controller)
      const unregistered = await Promise.all(
        yenlyRegistrations.map((registration) => registration.unregister()),
      )

      if (unregistered.some((success) => !success)) {
        throw new Error('Could not unregister Yenly service worker.')
      }

      const cacheNames = await caches.keys()
      await Promise.all(
        cacheNames
          .filter((cacheName) => cacheName.startsWith('yenly-shell-'))
          .map((cacheName) => caches.delete(cacheName)),
      )

      if (hadYenlyController) window.location.reload()
    } catch (error) {
      console.error('Yenly could not disable offline caching during development.', error)
    }
  })
} else if ('serviceWorker' in navigator) {
  let hasActiveController = Boolean(navigator.serviceWorker.controller)
  let isReloadingForUpdate = false

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hasActiveController && !isReloadingForUpdate) {
      isReloadingForUpdate = true
      window.location.reload()
      return
    }
    hasActiveController = true
  })

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        const checkForUpdates = () => registration.update()
          .catch((error) => console.warn('Yenly could not check for app updates.', error))

        checkForUpdates()
        window.addEventListener('focus', checkForUpdates)
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') checkForUpdates()
        })
        window.setInterval(checkForUpdates, 60 * 60 * 1000)
      })
      .catch((error) => console.error('Yenly could not register its offline app service.', error))
  })
}

function closeLanguageMenu(returnFocus = false) {
  languageMenuList.hidden = true
  languageMenuTrigger.setAttribute('aria-expanded', 'false')
  if (returnFocus) languageMenuTrigger.focus()
}

languageMenuTrigger.addEventListener('click', () => {
  const isOpening = languageMenuList.hidden
  languageMenuList.hidden = !isOpening
  languageMenuTrigger.setAttribute('aria-expanded', String(isOpening))
  if (isOpening) {
    const activeOption = [...languageButtons].find((button) => button.dataset.language === currentLanguage)
    activeOption?.focus()
  }
})

languageMenu.addEventListener('focusout', (event) => {
  if (!languageMenu.contains(event.relatedTarget)) closeLanguageMenu()
})

languageButtons.forEach((button, index) => {
  button.addEventListener('click', () => {
    setLanguage(button.dataset.language)
    closeLanguageMenu(true)
  })

  button.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeLanguageMenu(true)
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const direction = event.key === 'ArrowDown' ? 1 : -1
      languageButtons[(index + direction + languageButtons.length) % languageButtons.length].focus()
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      languageButtons[event.key === 'Home' ? 0 : languageButtons.length - 1].focus()
    }
  })
})

document.addEventListener('click', (event) => {
  if (!languageMenu.contains(event.target)) closeLanguageMenu()
})

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !languageMenuList.hidden) closeLanguageMenu(true)
})
function prepareAmountInput(input, side) {
  const amount = parseLocalizedNumber(
    input.value,
    currentLanguage,
    side === 'to' ? resultCurrencyCode : null,
  )
  if (!Number.isFinite(amount)) return

  const selectionStart = input.selectionStart ?? input.value.length
  const selectionEnd = input.selectionEnd ?? selectionStart
  const digitsBeforeStart = (input.value.slice(0, selectionStart).match(/\d/g) || []).length
  const digitsBeforeEnd = (input.value.slice(0, selectionEnd).match(/\d/g) || []).length
  input.value = formatAmount(amount, currentLanguage, false)
  const positionForDigitCount = (digitCount) => {
    if (digitCount === 0) return 0
    let digitsSeen = 0
    for (let index = 0; index < input.value.length; index += 1) {
      if (/\d/.test(input.value[index])) digitsSeen += 1
      if (digitsSeen === digitCount) return index + 1
    }
    return input.value.length
  }

  input.setSelectionRange(positionForDigitCount(digitsBeforeStart), positionForDigitCount(digitsBeforeEnd))
}

function formatAmountInput(input, side) {
  const amount = parseLocalizedNumber(
    input.value,
    currentLanguage,
    side === 'to' ? resultCurrencyCode : null,
  )
  if (Number.isFinite(amount) && amount >= 0) {
    if (side === 'to') {
      input.value = formatNumber(amount, resultCurrencyCode)
    } else {
      const sourceFractionDigits = activeAmountSide === 'to'
        ? new Intl.NumberFormat(localeByLanguage[currentLanguage], {
          style: 'currency',
          currency: fromSelect.value,
        }).resolvedOptions().maximumFractionDigits
        : 6
      input.value = formatAmount(amount, currentLanguage, true, sourceFractionDigits)
    }
  }
}

amountInput.addEventListener('input', () => {
  activeAmountSide = 'from'
  renderConversion()
})
resultInput.addEventListener('input', () => {
  activeAmountSide = 'to'
  renderConversion()
})
amountInput.addEventListener('focus', () => prepareAmountInput(amountInput, 'from'))
resultInput.addEventListener('focus', () => prepareAmountInput(resultInput, 'to'))
amountInput.addEventListener('blur', () => formatAmountInput(amountInput, 'from'))
resultInput.addEventListener('blur', () => formatAmountInput(resultInput, 'to'))
fromSelect.addEventListener('change', loadRates)
toSelect.addEventListener('change', () => {
  if (activeAmountSide === 'to') {
    const amount = parseLocalizedNumber(resultInput.value, currentLanguage, resultCurrencyCode)
    if (Number.isFinite(amount) && amount >= 0) {
      resultInput.value = formatAmount(amount, currentLanguage, false)
    }
  }
  resultCurrencyCode = toSelect.value
  savePreferredResultCurrency(resultCurrencyCode)
  loadRates()
})
swapButton.addEventListener('click', () => {
  swapButton.classList.toggle('is-swapped')
  if (activeAmountSide === 'to') {
    const amount = parseLocalizedNumber(resultInput.value, currentLanguage, resultCurrencyCode)
    if (Number.isFinite(amount) && amount >= 0) {
      resultInput.value = formatAmount(amount, currentLanguage, false)
    }
  }
  const previousFrom = fromSelect.value
  fromSelect.value = toSelect.value
  toSelect.value = previousFrom
  resultCurrencyCode = toSelect.value
  savePreferredResultCurrency(resultCurrencyCode)
  loadRates()
})
quickAmountButtons.forEach((button) => {
  button.addEventListener('click', () => {
    activeAmountSide = 'from'
    amountInput.value = button.dataset.amount
    renderConversion()
  })
})
refreshButton.addEventListener('click', loadRates)
yenAlertToggle.addEventListener('click', toggleYenAlert)
window.setInterval(refreshRatesIfStale, rateRefreshIntervalMs)
document.addEventListener('visibilitychange', refreshRatesIfStale)

const requestedAmount = new URLSearchParams(window.location.search).get('amount')
if (requestedAmount !== null) {
  const amount = Number(requestedAmount)
  if (Number.isFinite(amount) && amount >= 0) amountInput.value = String(amount)
}

setLanguage(currentLanguage)
loadRates()
