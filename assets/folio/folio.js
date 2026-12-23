// The static page owns release data, search metadata and the no-script fallback.
;(() => {
 const skin=document.querySelector('link[data-folio-style]')
 if(!skin || !window.HTMLDialogElement?.prototype.showModal || typeof folioLanguages==='undefined')return
 if(skin.sheet) mount()
 else skin.addEventListener('load',mount,{once:true})
 function mount(){
 const html=document.documentElement, body=document.body
 const old=[...body.childNodes], previous=body.className, originalLang=html.lang
 const existing=Array.from(document.querySelectorAll('link[rel=stylesheet]:not([data-folio-style])'))
 const release={
   version:JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph'].find(x=>x['@type']==='SoftwareApplication').softwareVersion,
   mac:document.querySelector('#download a[href$=".dmg"]').href,
   win:document.querySelector('#download a[href$=".exe"]').href,
   macSize:document.querySelectorAll('#download .ver')[0].textContent.split('·').pop().trim(),
   winSize:document.querySelectorAll('#download .ver')[1].textContent.split('·').pop().trim(),
   faq:Array.from(document.querySelectorAll('#faq details')).slice(0,3).map(el=>[el.querySelector('summary').textContent,el.querySelector('p').textContent])
 }
 try {
  existing.forEach(el=>el.disabled=true)
  old.forEach(el=>el.querySelectorAll?.('video').forEach(v=>v.pause()))
  skin.media='all'
  html.classList.add('H')
  html.dataset.group='fresh'
  body.className=''
  body.innerHTML="<svg width=\"0\" height=\"0\" style=\"position:absolute\" aria-hidden=\"true\"><defs><filter id=\"inkwear\" x=\"-5%\" y=\"-5%\" width=\"110%\" height=\"110%\"><feTurbulence baseFrequency=\".45\" numOctaves=\"3\" result=\"grain\"/><feDisplacementMap in=\"SourceGraphic\" in2=\"grain\" scale=\"1.25\" xChannelSelector=\"R\" yChannelSelector=\"G\"/></filter></defs></svg><main></main><dialog></dialog>"
  const films={
  "rick": "/cases/rubin-doac/02.mp4",
  "amy": "/cases/garfield-poehler/01.mp4",
  "jimmy": "/cases/mrbeast-colin-samir/01.mp4",
  "willem": "/cases/dafoe-hot-ones/01.mp4",
  "altman": "/cases/openai-devday-2026/02.mp4",
  "adam": "/cases/neumann-doac/01.mp4",
  "druski": "/cases/druski-doac/01.mp4",
  "debate": "/cases/ai-labs-debate/01.mp4",
  "keynote": "/cases/openai-devday-2026/01.mp4",
  "dafoe03": "/cases/dafoe-hot-ones/03.mp4",
  "dafoe04": "/cases/dafoe-hot-ones/04.mp4",
  "garfield": "/cases/garfield-poehler/02.mp4",
  "rubinArt": "/cases/rubin-doac/01.mp4",
  "neumann": "/cases/neumann-doac/02.mp4",
  "jensen": "/cases/jensen-dwarkesh/01.mp4",
  "tim": "/cases/tim-luoyonghao/01.mp4",
  "luyu": "/cases/luyu-tongliya/01.mp4",
  "depth_billboard": "/assets/folio/media/depth_billboard.mp4",
  "cinema_letterbox": "/assets/folio/media/cinema_letterbox.mp4",
  "magazine_issue": "/assets/folio/media/magazine_issue.mp4",
  "podcast_dark": "/assets/folio/media/podcast_dark.mp4",
  "streamer_pip": "/assets/folio/media/streamer_pip.mp4",
  "editorial_serif": "/assets/folio/media/editorial_serif.mp4",
  "bilingual_focus": "/assets/folio/media/bilingual_focus.mp4",
  "editorial_pairing": "/assets/folio/media/editorial_pairing.mp4",
  "highlight_note": "/assets/folio/media/highlight_note.mp4",
  "streamer_split": "/assets/folio/media/streamer_split.mp4",
  "lauren": "/assets/folio/media/lauren.mp4",
  "elon": "/assets/folio/media/elon.mp4",
  "yeoh": "/assets/folio/media/yeoh.mp4",
  "marques": "/assets/folio/media/marques.mp4"
}
;
// locale
// This script runs before the page is built. Language preference is separate from the app.
const Languages=(()=>{
 const names=new Map(folioLanguages),key='autoclip.lang'
 function normalize(raw){
  if(!raw)return ''
  const tag=String(raw).toLowerCase().replaceAll('_','-')
  if(/^zh-(tw|hk|mo|hant)(-|$)/.test(tag))return 'zh-TW'
  const base=tag.split('-')[0]
  return base==='in'?'id':names.has(base)?base:''
 }
 const url=new URL(location.href)
 const locale=normalize(url.searchParams.get('lang'))||document.documentElement.dataset.staticLanguage||'en'
 try{localStorage.setItem(key,locale)}catch{}
 const languageTag=({zh:'zh-CN',pt:'pt-BR',fa:'fa-IR'})[locale]||locale
 const direction=['ar','fa'].includes(locale)?'rtl':'ltr'
 const catalog=folioStrings[locale]||{}
 const translate=(en,cn)=>{
  if(locale==='zh')return cn
  if(locale==='zh-TW'){
   if(Array.isArray(cn))return cn.map(s=>folioTraditional[s]||s)
   if(typeof cn!=='string')return cn
   return folioTraditional[cn]||cn.replace(/查看全部 (\d+) 份发布包/,'查看全部 $1 份發布包')
  }
  if(locale==='en'||typeof en!=='string')return en
  if(Object.hasOwn(catalog,en))return catalog[en]
  const count=en.match(/^Show all (\d+) kits$/)
  if(count)return (catalog['Show all']||catalog.All)+' · '+count[1]
  return en
 }
 const page=document.documentElement
 page.lang=languageTag
 page.dir=direction
 page.dataset.locale=locale
 if(!['zh','zh-TW','en'].includes(locale))page.classList.add('localized')
 if(['ja','ko','zh-TW','zh'].includes(locale))page.classList.add('east')
 const label=catalog.Language
 const abbr=({zh:'简', 'zh-TW':'繁'})[locale]||locale.toUpperCase()
 const select=code=>{
  if(!names.has(code))return
  try{localStorage.setItem(key,code)}catch{}
  const dest=new URL(location.href)
  dest.pathname=code==='zh'?'/':code==='es'?'/es/':'/en/'
  if(['zh','es','en'].includes(code))dest.searchParams.delete('lang')
  else dest.searchParams.set('lang',code)
  if(code===locale){history.replaceState(null,'',dest);document.querySelector('dialog').close();return}
  location.assign(dest.href)
 }
 return {locale,label,abbr,translate,names,languageTag,direction,select,normalize}
})()


;
// resources
// Keep web and documentation routes separate. Their published languages differ.
const resources=(()=>{
 const words={
 "zh": [
  "研究",
  "样本来源",
  "案例详解",
  "更新日志",
  "公告",
  "首次出片答疑",
  "想法与路线图",
  "播客转短片",
  "Twitch 回放转短片",
  "对比 OpusClip"
 ],
 "zh-TW": [
  "研究",
  "樣本來源",
  "案例詳解",
  "更新日誌",
  "公告",
  "首次出片問答",
  "建議與路線圖",
  "Podcast 轉短片",
  "Twitch 回放轉短片",
  "比較 OpusClip"
 ],
 "en": [
  "Research",
  "Sources",
  "Case studies",
  "Changelog",
  "Announcements",
  "First clip Q&A",
  "Ideas & roadmap",
  "Podcast to shorts",
  "Twitch to shorts",
  "Compare OpusClip"
 ],
 "ja": [
  "リサーチ",
  "出典",
  "導入事例",
  "更新履歴",
  "お知らせ",
  "初回の質問",
  "提案とロードマップ",
  "ポッドキャストをショートに",
  "Twitch をショートに",
  "OpusClip と比較"
 ],
 "ko": [
  "연구",
  "출처",
  "사례 분석",
  "변경 기록",
  "공지 사항",
  "첫 클립 질문",
  "제안과 로드맵",
  "팟캐스트를 쇼츠로",
  "Twitch를 쇼츠로",
  "OpusClip 비교"
 ],
 "es": [
  "Estudios",
  "Fuentes",
  "Casos de estudio",
  "Historial de cambios",
  "Anuncios",
  "Primer clip",
  "Ideas y hoja de ruta",
  "De pódcast a shorts",
  "De Twitch a shorts",
  "Comparar con OpusClip"
 ],
 "pt": [
  "Pesquisa",
  "Fontes",
  "Estudos de caso",
  "Histórico de alterações",
  "Anúncios",
  "Primeiro clipe",
  "Ideias e planos",
  "Podcast em shorts",
  "Twitch em shorts",
  "Comparar com OpusClip"
 ],
 "ru": [
  "Обзор",
  "Источники",
  "Разборы",
  "Что нового",
  "Объявления",
  "Первый клип",
  "Идеи и планы",
  "Подкаст в шортс",
  "Twitch в шортс",
  "Сравнить с OpusClip"
 ],
 "fr": [
  "Études",
  "Sources",
  "Études de cas",
  "Nouveautés",
  "Annonces",
  "Premier clip",
  "Idées et projets",
  "Du podcast aux shorts",
  "De Twitch aux shorts",
  "Comparer avec OpusClip"
 ],
 "id": [
  "Riset",
  "Sumber",
  "Studi kasus",
  "Riwayat perubahan",
  "Pengumuman",
  "Klip pertama",
  "Ide dan peta jalan",
  "Podcast ke Shorts",
  "Twitch ke Shorts",
  "Bandingkan OpusClip"
 ],
 "tr": [
  "Araştırma",
  "Kaynaklar",
  "Örnek çalışmalar",
  "Sürüm geçmişi",
  "Duyurular",
  "İlk klip",
  "Fikirler ve yol haritası",
  "Podcast’ten Shorts’a",
  "Twitch’ten Shorts’a",
  "OpusClip ile karşılaştır"
 ],
 "vi": [
  "Nghiên cứu",
  "Nguồn",
  "Tình huống thực tế",
  "Nhật ký thay đổi",
  "Thông báo",
  "Clip đầu tiên",
  "Ý tưởng và lộ trình",
  "Podcast thành Shorts",
  "Twitch thành Shorts",
  "So sánh với OpusClip"
 ],
 "de": [
  "Forschung",
  "Quellen",
  "Fallstudien",
  "Änderungen",
  "Ankündigungen",
  "Erster Clip",
  "Ideen und Roadmap",
  "Podcast zu Shorts",
  "Twitch zu Shorts",
  "OpusClip im Vergleich"
 ],
 "it": [
  "Ricerca",
  "Fonti",
  "Casi di studio",
  "Novità",
  "Annunci",
  "Primo clip",
  "Idee e piani",
  "Da podcast a shorts",
  "Da Twitch a shorts",
  "Confronta OpusClip"
 ],
 "pl": [
  "Badania",
  "Źródła",
  "Studia przypadków",
  "Historia zmian",
  "Ogłoszenia",
  "Pierwszy klip",
  "Pomysły i plany",
  "Podcast na Shorts",
  "Twitch na Shorts",
  "Porównaj z OpusClip"
 ],
 "th": [
  "งานวิจัย",
  "แหล่งข้อมูล",
  "กรณีศึกษา",
  "บันทึกการเปลี่ยนแปลง",
  "ประกาศ",
  "คลิปแรก",
  "แนวคิดและแผนงาน",
  "พอดแคสต์เป็น Shorts",
  "Twitch เป็น Shorts",
  "เทียบกับ OpusClip"
 ],
 "nl": [
  "Onderzoek",
  "Bronnen",
  "Praktijkvoorbeelden",
  "Wijzigingen",
  "Aankondigingen",
  "Eerste clip",
  "Ideeën en plannen",
  "Podcast naar shorts",
  "Twitch naar shorts",
  "Vergelijk met OpusClip"
 ],
 "uk": [
  "Дослідження",
  "Джерела",
  "Приклади",
  "Історія змін",
  "Оголошення",
  "Перший кліп",
  "Ідеї та плани",
  "Подкаст у Shorts",
  "Twitch у Shorts",
  "Порівняти з OpusClip"
 ],
 "hi": [
  "शोध",
  "स्रोत",
  "केस स्टडी",
  "बदलाव",
  "घोषणाएँ",
  "पहली क्लिप",
  "सुझाव और योजनाएँ",
  "पॉडकास्ट से शॉर्ट्स",
  "Twitch से शॉर्ट्स",
  "OpusClip से तुलना"
 ],
 "ar": [
  "الأبحاث",
  "المصادر",
  "دراسات حالة",
  "سجل التغييرات",
  "الإعلانات",
  "أول مقطع",
  "الأفكار والخطط",
  "من البودكاست إلى مقاطع قصيرة",
  "مقاطع قصيرة من Twitch",
  "مقارنة مع OpusClip"
 ],
 "fa": [
  "پژوهش",
  "منابع",
  "مطالعات موردی",
  "تاریخچهٔ تغییرات",
  "اطلاعیه‌ها",
  "اولین کلیپ",
  "ایده‌ها و برنامه‌ها",
  "از پادکست به کلیپ",
  "از Twitch به کلیپ",
  "مقایسه با OpusClip"
 ]
}
 const docs={
  "cn": {
    "docker": "Docker 自托管部署",
    "faq": "常见问题与排错",
    "installation": "桌面端安装指南",
    "introduction": "认识 AutoClip",
    "mcp": "CLI 与 MCP Server",
    "providers": "模型与算力配置",
    "quickstart": "5 分钟快速上手",
    "workflows/game-streams": "游戏直播高光切片",
    "workflows/packaging-and-publish": "字幕、自动封面与多平台发布",
    "workflows/podcast": "访谈与播客切片工作流",
    "workflows/style-cloner": "AI 风格克隆与模板广场"
  },
  "en": {
    "docker": "Docker Self-Hosting",
    "faq": "Troubleshooting & FAQ",
    "installation": "Desktop Installation",
    "introduction": "Welcome to AutoClip",
    "mcp": "CLI & MCP Server",
    "providers": "AI Providers & Local Models",
    "quickstart": "First Clip in 5 Minutes",
    "workflows/game-streams": "Game Streams & Live Replays",
    "workflows/packaging-and-publish": "Packaging, Covers & Publishing",
    "workflows/podcast": "Podcast & Interview Clipping",
    "workflows/style-cloner": "AI Style Cloner & 300+ Templates"
  },
  "es": {
    "docker": "Autoalojamiento con Docker",
    "faq": "Solución de problemas y preguntas frecuentes",
    "installation": "Instalación de escritorio",
    "introduction": "Bienvenido a AutoClip",
    "mcp": "CLI y servidor MCP",
    "providers": "Proveedores de IA y modelos locales",
    "quickstart": "Primer clip en 5 minutos",
    "workflows/game-streams": "Streams de videojuegos y repeticiones en vivo",
    "workflows/packaging-and-publish": "Empaquetado, portadas y publicación",
    "workflows/podcast": "Recorte de pódcasts y entrevistas",
    "workflows/style-cloner": "AI Style Cloner y más de 300 plantillas"
  },
  "fr": {
    "docker": "Auto-hébergement Docker",
    "faq": "Dépannage et FAQ",
    "installation": "Installation sur ordinateur",
    "introduction": "Bienvenue sur AutoClip",
    "mcp": "CLI et serveur MCP",
    "providers": "Fournisseurs d'IA et modèles locaux",
    "quickstart": "Premier clip en 5 minutes",
    "workflows/game-streams": "Streams de jeu et replays en direct",
    "workflows/packaging-and-publish": "Habillage, couvertures et publication",
    "workflows/podcast": "Découpage de podcasts et d'interviews",
    "workflows/style-cloner": "Cloneur de style IA et 300+ modèles"
  },
  "ja": {
    "docker": "Docker セルフホスティング",
    "faq": "トラブルシューティング＆FAQ",
    "installation": "デスクトップ版のインストール",
    "introduction": "AutoClip へようこそ",
    "mcp": "CLI ＆ MCP サーバー",
    "providers": "AI プロバイダー＆ローカルモデル",
    "quickstart": "5分で最初のクリップを作成",
    "workflows/game-streams": "ゲーム配信＆ライブリプレイ",
    "workflows/packaging-and-publish": "パッケージング、カバー生成＆公開",
    "workflows/podcast": "ポッドキャスト＆インタビューの切り抜き",
    "workflows/style-cloner": "AI Style Cloner ＆ 300種類以上のテンプレート"
  },
  "ko": {
    "docker": "Docker 셀프 호스팅",
    "faq": "문제 해결 및 FAQ",
    "installation": "데스크톱 설치",
    "introduction": "AutoClip에 오신 것을 환영합니다",
    "mcp": "CLI 및 MCP 서버",
    "providers": "AI 프로바이더 및 로컬 모델",
    "quickstart": "5분 만에 첫 클립 만들기",
    "workflows/game-streams": "게임 스트림 및 라이브 리플레이",
    "workflows/packaging-and-publish": "패키징, 커버 및 게시",
    "workflows/podcast": "팟캐스트 및 인터뷰 클리핑",
    "workflows/style-cloner": "AI 스타일 클로너 및 300+ 템플릿"
  },
  "pt": {
    "docker": "Auto-hospedagem com Docker",
    "faq": "Solução de Problemas e Perguntas Frequentes",
    "installation": "Instalação no Desktop",
    "introduction": "Bem-vindo ao AutoClip",
    "mcp": "CLI e Servidor MCP",
    "providers": "Provedores de IA e Modelos Locais",
    "quickstart": "Primeiro Clipe em 5 Minutos",
    "workflows/game-streams": "Streams de Jogos e Replays ao Vivo",
    "workflows/packaging-and-publish": "Empacotamento, Capas e Publicação",
    "workflows/podcast": "Cortes de Podcasts e Entrevistas",
    "workflows/style-cloner": "AI Style Cloner e 300+ Templates"
  },
  "ru": {
    "docker": "Самостоятельный хостинг в Docker",
    "faq": "Устранение неполадок и FAQ",
    "installation": "Установка на компьютер",
    "introduction": "Добро пожаловать в AutoClip",
    "mcp": "CLI и MCP-сервер",
    "providers": "ИИ-провайдеры и локальные модели",
    "quickstart": "Первый клип за 5 минут",
    "workflows/game-streams": "Игровые стримы и мгновенные повторы",
    "workflows/packaging-and-publish": "Упаковка, обложки и публикация",
    "workflows/podcast": "Нарезка подкастов и интервью",
    "workflows/style-cloner": "AI Style Cloner и 300+ шаблона"
  }
}
 const lang=Languages.locale
 const [research,sources,cases,changes,news,help,ideas,podcast,twitch,opus]=words[lang]
 const native=lang.startsWith('zh')?'cn':Object.hasOwn(docs,lang)?lang:'en'
 const doc=slug=>'https://docs.autoclip.tv/'+native+'/'+slug
 const website=path=>{
  const prefix=lang.startsWith('zh')?'':lang==='es'&&['guides/first-clips/','use-cases/podcast/','alternatives/opusclip/'].includes(path)?'es/':'en/'
  return 'https://autoclip.tv/'+prefix+path
 }
 const note=website('blog/what-drives-views/')
 const publish='https://autoclip.tv/guides/publish/?lang='+(native==='cn'?'zh':native)
 return {publish,research,sources,cases,changes,news,help,ideas,podcast,twitch,opus,website,doc,note,titles:docs[native],english:docs.en}
})()

;
// data
const cases=[{"key": "rick", "name": "Rick Rubin", "id": "rubin-doac", "cat": 1, "source": {"title": "Rick Rubin: The Only Skill That Matters Now Is The One Thing AI Can Never Steal!", "channel": "The Diary Of A CEO", "url": "https://www.youtube.com/watch?v=a_GiFiHXJ6g", "duration_sec": 9989, "language": "en"}, "duration": 59, "post": {"title": "Rick Rubin: Creating Music as an Offering to God, Not for Hits or Metrics", "description": "Rick Rubin shares an approach to music driven by the creative process rather than hits or metrics. From The Diary Of A CEO.", "tags": []}, "platform": "youtube_shorts"}, {"key": "amy", "name": "Amy Poehler", "id": "garfield-poehler", "cat": 2, "source": {"title": "Andrew Garfield | Good Hang with Amy Poehler", "channel": "Good Hang with Amy Poehler", "url": "https://www.youtube.com/watch?v=OJV8AaWCxQQ", "duration_sec": null, "language": "en"}, "duration": 60, "post": {"title": "I Love Competition—but Hate Fake Casualness", "description": "Andrew Garfield and Amy Poehler talk about loving games and taking competition seriously.", "tags": []}, "platform": "youtube_shorts"}, {"key": "jimmy", "name": "MrBeast", "id": "mrbeast-colin-samir", "cat": 1, "source": {"title": "A Brutally Honest Conversation with MrBeast", "channel": "Colin and Samir", "url": "https://www.youtube.com/watch?v=9IQ_ldV9z_A", "duration_sec": 7574, "language": "en"}, "duration": 102, "post": {"title": "YouTube’s first 5 seconds matter more than thumbnails", "description": "MrBeast’s team explains how autoplay changes thumbnail strategy and why the opening five seconds matter. From Colin and Samir.", "tags": []}, "platform": "tiktok"}, {"key": "willem", "name": "Willem Dafoe", "id": "dafoe-hot-ones", "cat": 2, "source": {"title": "Willem Dafoe Comes Alive While Eating Spicy Wings | Hot Ones", "channel": "First We Feast", "url": "https://www.youtube.com/watch?v=YqugY2zTIoI", "duration_sec": 1403, "language": "en"}, "duration": 67, "post": {"title": "Fake teeth made him feel lascivious and instantly become the character", "description": "Willem Dafoe describes how a pair of fake teeth changed his body language and helped him find a character. From Hot Ones.", "tags": []}, "platform": "tiktok"}, {"key": "altman", "name": "Sam Altman", "id": "openai-devday-2026", "cat": 0, "source": {"title": "OpenAI DevDay 2026 Keynote (FULL)", "channel": "OpenAI", "url": "https://www.youtube.com/watch?v=Fls_onRviPM", "duration_sec": 3214, "language": "en"}, "duration": 92, "post": {"title": "ChatGPT Space: A new workspace for humans and AI to collaborate", "description": "A presentation of ChatGPT Space, showing people and AI Dots working together across pages and product demos. From OpenAI DevDay.", "tags": []}, "platform": "tiktok"}, {"key": "adam", "name": "Adam Neumann", "id": "neumann-doac", "cat": 0, "source": {"title": "WeWork Founder: His $47 Billion Empire Collapsed! | Adam Neumann", "channel": "The Diary Of A CEO", "url": "https://www.youtube.com/watch?v=IQ4JVWdj4Q0", "duration_sec": 8104, "language": "en"}, "duration": 59, "post": {"title": "What does success really feel like one minute before you die?", "description": "Adam Neumann reflects on success, love, and what matters at the end of life. From The Diary Of A CEO.", "tags": []}, "platform": "tiktok"}, {"key": "druski", "name": "Druski", "id": "druski-doac", "cat": 1, "source": {"title": "Druski: They're Lying To You About Overnight Success!", "channel": "The Diary Of A CEO", "url": "https://www.youtube.com/watch?v=UhzI1fg8rCA", "duration_sec": 6522, "language": "en"}, "duration": 129, "post": {"title": "Netflix & Amazon said NO... so I bet on myself instead", "description": "Druski explains how rejections from major platforms led him to self-fund his shows. From The Diary Of A CEO.", "tags": []}, "platform": "tiktok"}, {"key": "debate", "name": "AI Labs Debate", "id": "ai-labs-debate", "cat": 0, "source": {"title": "AI Experts Debate: The AI Labs Are Lying To Everyone, Is There A 99% Chance Of Human Extinction?", "channel": "AI Experts Debate", "url": "https://www.youtube.com/watch?v=OhOmLqR5nN4", "duration_sec": null, "language": "en"}, "duration": 85, "post": {"title": "We're Driving Toward a Cliff in the Fog", "description": "A discussion about uncertainty in AI development, told through the image of driving toward a cliff in the fog.", "tags": []}, "platform": "youtube_shorts"}]
const episode=[{"key": "keynote", "name": "Sam Altman", "id": "openai-devday-2026", "cat": 0, "source": {"title": "OpenAI DevDay 2026 Keynote (FULL)", "channel": "OpenAI", "url": "https://www.youtube.com/watch?v=Fls_onRviPM", "duration_sec": 3214, "language": "en"}, "duration": 98, "post": {"title": "AI that just gets you—no commands needed 🤯", "description": "An introduction to Dots and the idea of AI assistants that understand context and act proactively. From OpenAI DevDay.", "tags": []}, "platform": "tiktok"}, {"key": "dafoe03", "name": "Willem Dafoe", "source": {"title": "Willem Dafoe Comes Alive While Eating Spicy Wings | Hot Ones", "channel": "First We Feast", "url": "https://www.youtube.com/watch?v=YqugY2zTIoI", "duration_sec": 1403, "language": "en"}, "post": {"title": "Action breeds inspiration—not the other way around.", "description": "Willem Dafoe on why action, listening, and unexpected moments shape the creative process. From Hot Ones.", "tags": []}, "duration": 40, "platform": "tiktok"}, {"key": "dafoe04", "name": "Willem Dafoe", "source": {"title": "Willem Dafoe Comes Alive While Eating Spicy Wings | Hot Ones", "channel": "First We Feast", "url": "https://www.youtube.com/watch?v=YqugY2zTIoI", "duration_sec": 1403, "language": "en"}, "post": {"title": "What makes you feel alive? Willem Dafoe’s answer melted me.", "description": "Willem Dafoe reflects on feeling alive by being fully present in the moment. From Hot Ones.", "tags": []}, "duration": 45, "platform": "tiktok"}]
const additions=[{"key": "garfield", "name": "Andrew Garfield", "id": "garfield-poehler", "cat": 2, "source": {"title": "Andrew Garfield | Good Hang with Amy Poehler", "channel": "Good Hang with Amy Poehler", "url": "https://www.youtube.com/watch?v=OJV8AaWCxQQ", "duration_sec": null, "language": "en"}, "duration": 136, "post": {"title": "Not a Method Actor—an Actor With a Method", "description": "Andrew Garfield reflects on acting technique and the difference between a label and a personal creative process.", "tags": []}, "platform": "youtube_shorts"}, {"key": "yeoh", "name": "Michelle Yeoh", "id": "hot-ones-yeoh", "cat": 2, "source": {"channel": "First We Feast · Hot Ones", "url": "https://www.youtube.com/watch?v=kNfy6S10Tfw"}, "duration": 40, "trial": true}, {"key": "marques", "name": "MKBHD", "id": "mkbhd", "cat": 0, "source": {"channel": "Marques Brownlee", "url": "https://www.youtube.com/watch?v=hdMszZ2ah5Q&t=807s"}, "duration": 36, "trial": true}]
const extras=[{"key": "rubinArt", "name": "Rick Rubin", "id": "rubin-doac", "cat": 1, "source": {"title": "Rick Rubin: The Only Skill That Matters Now Is The One Thing AI Can Never Steal!", "channel": "The Diary Of A CEO", "url": "https://www.youtube.com/watch?v=a_GiFiHXJ6g", "duration_sec": 9989, "language": "en"}, "duration": 93, "post": {"title": "‘Indefensible’ is the highest standard for art", "description": "Rick Rubin discusses intuition in art and why creative choices do not always need a logical defense. From The Diary Of A CEO.", "tags": []}, "platform": "youtube_shorts"}, {"key": "neumann", "name": "Adam Neumann", "id": "neumann-doac", "cat": 0, "source": {"title": "WeWork Founder: His $47 Billion Empire Collapsed! | Adam Neumann", "channel": "The Diary Of A CEO", "url": "https://www.youtube.com/watch?v=IQ4JVWdj4Q0", "duration_sec": 8104, "language": "en"}, "duration": 37, "post": {"title": "WeWork is a factory of dreams, not just office space", "description": "Adam Neumann explains the ambition behind WeWork and why he saw it as a place for people to build their dreams.", "tags": []}, "platform": "tiktok"}]
const chineseKits=[{"key": "jensen", "name": "黄仁勋", "id": "jensen-dwarkesh", "cat": 0, "source": {"title": "Jensen Huang – Will Nvidia’s moat persist?", "channel": "Dwarkesh Patel", "url": "https://www.youtube.com/watch?v=Hrbq66XqtCo", "duration_sec": 6192, "language": "en"}, "duration": 70, "post": {"title": "AI是五层蛋糕：能源才是底层", "description": "黄仁勋用“五层蛋糕”比喻 AI 产业，讨论能源在整个体系中的基础作用。", "tags": []}, "platform": "xiaohongshu"}, {"key": "tim", "name": "罗永浩 × TIM", "id": "tim-luoyonghao", "cat": 1, "source": {"title": "【正片】影视飓风TIM×罗永浩！用影像打开世界的梦想家", "channel": "罗永浩的十字路口", "url": "https://www.bilibili.com/video/BV1B5xkzPEhx/", "duration_sec": 10347, "language": "zh"}, "duration": 65, "post": {"title": "不要飘！红得快的网红，糊得更快", "description": "影视飓风 TIM 与罗永浩讨论快速走红后的心态，分享创作者保持清醒与长期创作的看法。", "tags": []}, "platform": "douyin"}, {"key": "luyu", "name": "佟丽娅 × 鲁豫", "id": "luyu-tongliya", "cat": 2, "source": {"title": "陈鲁豫对话佟丽娅丨EP04正片", "channel": "陈鲁豫", "url": "https://www.bilibili.com/video/BV1qheu6kEFV/", "duration_sec": null, "language": "zh"}, "duration": 101, "post": {"title": "舞蹈是我骨子里的东西", "description": "佟丽娅回忆童年跳舞的经历，聊起舞蹈如何成为她身体和生活的一部分。", "tags": []}, "platform": "bilibili"}]
const testsData=[{"id": "mrbeast-old", "pipeline": "old", "subtitles": "none", "video": {"zh": "MrBeast", "en": "MrBeast"}, "route": {"zh": "英文 → TikTok", "en": "English → TikTok"}, "duration_sec": 7560, "minutes": 65, "found": 33, "rendered": 33, "model_calls": 194, "tokens_in": 531000, "tokens_out": 106000, "cost_cny": 0.64, "stages": {"download": 1, "asr": 9.3, "pick": 35, "package": 6, "render": 14}}, {"id": "karpathy-mid", "pipeline": "mid", "subtitles": "none", "video": {"zh": "Karpathy", "en": "Karpathy"}, "route": {"zh": "英文 → 抖音", "en": "English → Douyin"}, "duration_sec": 8760, "minutes": 34, "found": 25, "rendered": 25, "model_calls": 53, "tokens_in": 143000, "tokens_out": 25000, "cost_cny": 0.16, "stages": null}, {"id": "jensen-new", "pipeline": "new", "subtitles": "creator", "video": {"zh": "Jensen Huang", "en": "Jensen Huang"}, "route": {"zh": "英文 → 小红书", "en": "English → Xiaohongshu"}, "duration_sec": 6193, "minutes": 7.5, "found": 21, "rendered": 10, "model_calls": 34, "tokens_in": 77000, "tokens_out": 12000, "cost_cny": 0.09, "stages": {"download": 1, "asr": 0, "pick": 0.42, "package": 2.5, "render": 3}}, {"id": "tim-new", "pipeline": "new", "subtitles": "none", "video": {"zh": "TIM × 罗永浩", "en": "TIM × Luo Yonghao"}, "route": {"zh": "中文 → 抖音", "en": "Chinese → Douyin"}, "duration_sec": 10347, "minutes": 29.5, "found": 18, "rendered": 10, "model_calls": 32, "tokens_in": 222000, "tokens_out": 11000, "cost_cny": 0.2, "stages": {"download": 1, "asr": 23, "pick": 0.67, "package": 3, "render": 2.8}}]
;
// site
const $=q=>document.querySelector(q), root=document.documentElement, v='H', zh=Languages.locale.startsWith('zh'), t=Languages.translate
const home='https://autoclip.tv/'+t('en/',''), gh='https://github.com/zhouxiaoka/autoclip', dmg=release.mac, exe=release.win, win=/Windows/.test(navigator.userAgent), mobile=matchMedia('(pointer:coarse) and (max-width:760px)').matches||/Android|iPhone|iPad/.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform)), mac=/Mac/.test(navigator.platform)&&!mobile
const svg=(p)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">'+p+'</svg>'
const play=svg('<path stroke="none" fill="currentColor" d="M6 4Q6 2 8 3L21 11Q22.5 12 21 13L8 21Q6 22 6 20Z"/>'), pause=svg('<path stroke-width="5" d="M7 5v14M17 5v14"/>'), arrow=svg('<path d="M3 12h17m-7-7 7 7-7 7"/>'), down=svg('<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>'), globe=svg('<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.4" ry="9.5"/><path d="M3 12h18"/>'), plus=svg('<path d="M12 4v16M4 12h16"/>'), x=svg('<path d="m5 5 14 14M19 5 5 19"/>'), spark=svg('<path fill="currentColor" d="M10 4Q11 13 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4M19 2v6m-3-3h6"/>'), sound=svg('<path d="M3 9h4l6-5v16l-6-5H3zm13 0q3 3 0 6M19 6q5 6 0 12"/>'), mute=svg('<path d="M3 9h4l6-5v16l-6-5H3zm14 0 5 6m0-6-5 6"/>')
const logo='<a class="logo" href="#top"><img src="/assets/folio/media/logo.svg" alt="">AutoClip</a>', time=s=>[Math.floor(s/60),Math.floor(s%60)].map(n=>String(n).padStart(2,'0')).join(':'), card=(i,cls='')=>{let c=cases[i];return '<button class="portrait '+cls+'" data-case="'+i+'"><img src="/assets/folio/media/'+(i===4?"altman-card":i===7?"debate-cover":c.key)+'.jpg" alt="'+c.name+'"><span>'+play+time(c.duration)+'</span><strong>'+c.name+'</strong></button>'}
const navlinks=[[t('Product','产品功能'),'#how'],[t('Showcase','成片案例'),'#cases'],[t('Templates','模板库'),'#styles'],[t('Developers','开发者'),'#dev'],[resources.research,resources.note]]
const link=([name,url])=>'<a href="'+url+'">'+name+'</a>'
const download=t('Free download','免费下载'), nav='<header id="top">'+logo+'<nav>'+navlinks.map(link).join('')+'</nav><div class="navend"><a class="gh" href="'+gh+'">GitHub ↗</a><button type="button" class="lang" aria-label="'+Languages.label+'" aria-haspopup="dialog" aria-expanded="false">'+globe+'<span dir="ltr">'+Languages.abbr+'</span></button><a class="btn small" href="#download">'+t('Download','下载')+down+'</a><button class="menu" aria-label="Menu">'+svg('<path d="M3 8h18M3 16h18"/>')+'</button></div></header>'
const cta='<div class="cta"><a class="btn main" href="'+(win?exe:mac?dmg:'#download')+'">'+down+(mac||win?t('Download for ','免费下载 ')+(win?'Windows':'macOS'):download)+'</a><button class="btn outline" data-case="11">'+play+t('See a publish kit','看完整发布包')+'</button></div><div class="note">'+t('Free & open source · Local rendering','免费开源 · 本机渲染')+' <b>·</b> <a href="#download">'+(mac?'Apple Silicon · Windows ↗':win?'Windows x64 · macOS ↗':'macOS & Windows ↗')+'</a></div>'
const h=(en,cn)=>'<h2>'+t(en,cn)+'</h2>', lead=(en,cn)=>'<p>'+t(en,cn)+'</p>', tag=(en,cn)=>'<div class="tag">'+t(en,cn)+'</div>', head=(en,cn,e,c)=>tag(en,cn)+h(e,c)
const portraitScreen=matchMedia('(max-width:760px) and (orientation:portrait)')
const portraitFilm={duration:'00:24',src:'/assets/video/autoclip-promo-en-vertical.mp4?v=launch-24',poster:'/assets/video/autoclip-promo-en-vertical.jpg?v=launch-24'}
const masterFilm={duration:'00:32',src:'/assets/video/autoclip-promo-en-1080p.mp4?v=launch-32',poster:'/assets/video/autoclip-promo-en-poster.jpg?v=launch-32'}
const launchDuration=()=>portraitScreen.matches?portraitFilm.duration:masterFilm.duration
const film='<section id="film"><button data-film aria-haspopup="dialog" class="featureTour"><span class="tourIntro"><small>'+t('AUTOCLIP','AutoClip 宣传片')+' &nbsp; / &nbsp; <span data-film-duration>'+launchDuration()+'</span></small><span>'+t('See it <em>in action.</em>','看它<em>如何剪辑。</em>')+'</span><b>'+play+t('Watch the launch video','播放宣传片')+'</b></span><picture class="tourPoster"><source srcset="/assets/video/autoclip-promo-en-poster.webp?v=launch-32" type="image/webp"><img src="/assets/video/autoclip-promo-en-poster.jpg?v=launch-32" width="1920" height="1080" loading="lazy" decoding="async" alt=""></picture></button></section>'
const library='<section id="cases">'+head('Selected work','成片案例','The clip <em>collection.</em>','打开一个<em>完整的发布包。</em>')+lead('Open any clip for its video, cover, post and original source.','任选一条，查看视频、封面、发布文案和节目来源。')+'<div class="filters">'+[t('All','全部'),t('Tech & business','科技商业'),t('Creators','创作者'),t('Film & TV','影视娱乐')].map((a,i)=>'<button data-filter="'+(i-1)+'" class="'+(i?'':'on')+'">'+a+'</button>').join('')+'</div><div class="grid">'+[2,0,1,4,6,3,5,7].map(i=>cases[i]).map(c=>'<article data-cat="'+c.cat+'">'+card(cases.indexOf(c))+'<p>'+c.source.channel+'</p></article>').join('')+'</div><aside>'+t('Examples from public programs. No affiliation or endorsement implied.','素材来自公开节目，仅作剪辑示例，与出镜人物无合作或代言关系。')+'</aside><a class="more" href="'+home+'cases/">'+t('Explore all cases','探索完整案例库')+arrow+'</a></section>'
const how='<section id="how">'+head('Workflow','工作流程','From source to <em>series.</em>','从视频链接，到<em>排期发布。</em>')+'<div class="steps">'+[
[t('Choose a destination','选好发布平台'),t('Drop in a file or paste a supported link. Choose a platform and language.','导入文件或粘贴支持的视频链接，选择目标平台和语言。')],
[t('Pick the highlights','挑出高光片段'),t('Review suggested moments in the transcript and adjust the cut points.','查看 AI 推荐的高光，在转写稿中调整起止点。')],
[t('Make it yours','定下画面风格'),t('Reframe for vertical, style the captions and choose a cover.','跟随人物重构竖屏画面，选择字幕样式与封面。')],
[t('Plan the posts','安排发布日历'),t('Batch schedule on supported connected accounts or export each kit for later.','已连接且支持定时的平台可批量排期，其余导出发布包。')]].map(([a,b],i)=>'<div><code>0'+(i+1)+'</code><h3>'+a+'</h3><p>'+b+'</p></div>').join('')+'</div><div class="remix" id="remix"><div>'+'<div class="tag">'+t('New in 1.8.2','1.8.2 新功能').replace(/1\.\d+\.\d+/g,release.version)+'</div>'+h('Edit by <em>sentence.</em>','逐句<em>重剪。</em>')+lead('Pull lines from different drafts in the same project and language. Reorder, audition and save a new cut while keeping the originals.','从同一项目、同一语言的不同草稿选句，重排、试听并另存为新剪辑，保留原稿。')+'<a class="more" href="'+gh+'/releases/tag/v'+release.version+'">'+t('Release notes','版本详情').replace(/1\.\d+\.\d+/g,release.version)+arrow+'</a></div><div class="lines"><b>'+t('Try reordering these sample lines','试试调整示例文稿的句序')+'</b>'+[t('The edit starts with a question.','剪辑从一个问题开始。'),t('What will people remember?','观众最终会记住什么？'),t('Keep that moment.','把那一刻留下来。')].map((l,i)=>'<button data-line><code>0'+(i+1)+'</code>'+l+'<span>↑</span></button>').join('')+'<small>'+t('Move a line to the top or send the first to the end','点选置顶，点首句移至末尾')+'</small></div></div></section>'

const styles='<section id="styles" class="split"><div>'+head('Style cloner · Beta','风格克隆 · Beta','Borrow a <em>look.</em>','把喜欢的风格，<em>用到下一条。</em>')+lead('Start with a reference clip or a template. Preview the caption treatment on your own video, adjust it, then export a reusable template as a ZIP.','从参考短片或模板出发，把同一套字幕与版式套用到你的新视频上，微调后用 ZIP 保存模板持续复用。')+'<div class="filters">'+['Billboard','Magazine','Letterbox'].map((n,i)=>'<button data-style="'+['depth_billboard','magazine_issue','cinema_letterbox'][i]+'" class="'+(i?'':'on')+'">'+n+'</button>').join('')+'</div><a href="'+home+'features/style-cloner/" class="more">'+t('How style cloning works','了解风格克隆')+arrow+'</a><br><a href="'+home+'templates/" class="more">'+t('Browse 300+ templates','浏览 300+ 套风格')+arrow+'</a></div><div class="looks"><figure><img src="/assets/folio/media/depth_billboard.jpg?v=102" alt=""><figcaption>'+t('Reference look','参考风格')+'</figcaption></figure><span class="looks-arrow" aria-hidden="true">→</span><figure><img src="/assets/folio/media/depth_billboard-still.jpg?v=102" alt=""><figcaption>'+t('Applied to your clip','套用到你的视频')+'</figcaption></figure></div></section>'
const table=(rows)=>'<table>'+rows.map((r,i)=>'<tr>'+r.map(cell=>i?'<td>'+cell+'</td>':'<th>'+cell+'</th>').join('')+'</tr>').join('')+'</table>'
const compare='<section id="compare">'+head('The workflow, compared','方式对比','What does <em>one click</em> do?','一次点击，<em>省下哪些步骤？</em>')+'<div class="methods">'+[[t('Manual editing','手动剪辑'),t('Watch, mark in and out, crop each shot, time captions and write posts by hand.','从头看完、标记出入点、逐镜裁剪、对齐字幕，再手写文案。')],[t('Chat + editor','对话助手 + 剪辑软件'),t('Get suggested quotes from a transcript. Move to an editor to reconstruct and export the clips.','先从转写稿中问出金句，再回到剪辑软件定位、剪辑和导出。')],['AutoClip',t('Review AI picks alongside the footage. Export the vertical clips with subtitles, covers and post copy together.','对着画面挑选 AI 推荐的段落，一起导出竖屏成片、字幕、封面和发布文案。')]].map(([a,b])=>'<div><h3>'+a+'</h3><p>'+b+'</p></div>').join('')+'</div>'+table([[t('Setup','配置'),t('Cloud-only editors¹','纯云端工具¹'),'AutoClip'],[t('Processing','处理方式'),t('Upload to a remote workspace','上传到云端工作区'),t('Edit and render locally','本机剪辑和渲染')],[t('Models','模型'),t('Provider’s selection','平台提供'),t('Local models or your API keys','本地模型或自备 API 密钥')],[t('Cost','费用'),t('Plan or usage limits','套餐或额度限制'),t('Free app, optional paid APIs','软件免费，云服务按需付费')],[t('Control','可控性'),t('Depends on the service','取决于服务商'),t('MIT license, CLI & MCP','MIT 开源，支持 CLI 和 MCP')]])+'<aside>'+t('¹ Typical setup. Terms and data policies vary by service.','¹ 仅展示常见模式，各产品的条款及数据政策有所不同。')+'</aside></section>'
const stats='<section id="numbers">'+head('Speed & cost  /  Separate benchmark','速度与成本  /  实测记录','One interview. <em>Ten shorts.</em>','一场访谈，<em>十条成片。</em>')+'<div class="stats">'+[['103',t('min of footage','分钟原片')],['21',t('candidate clips','段候选片段')],['7.5',t('min for 10 finished clips','分钟产出 10 条')],['CNY 0.09',t('est. text model cost','文字模型费用')]].map(([n,d])=>'<div>'+n+'<small>'+d+'</small></div>').join('')+'</div><aside>'+t('Measured on October 1, 2026 using a Jensen Huang interview, creator captions and qwen-plus on an Apple Silicon Mac. This run targeted Xiaohongshu. Cost excludes cloud transcription, image generation and publishing. Results vary.','2026 年 10 月 1 日单次实测 · 黄仁勋英文访谈转小红书 · Apple Silicon Mac · qwen-plus · 作者字幕。费用不含云端转写、生图和投稿服务，结果因素材与配置而异。')+'</aside><a href="https://www.youtube.com/watch?v=Hrbq66XqtCo" class="more">'+t('Watch the source interview','看原访谈')+arrow+'</a></section>'
const docs=gh+'/blob/v'+release.version+'/docs/',cmds=['brew install --cask autoclip\nautoclip produce talk.mp4 --platform youtube_shorts --json','uvx autoclip-mcp','claude plugin marketplace add zhouxiaoka/autoclip','docker compose up -d --build']
const dev='<section class="split" id="dev"><div>'+head('Open source  /  MIT','开源生态  /  MIT','Build your <em>pipeline.</em>','接入你的<em>工作流。</em>')+lead('Process a folder of interviews from a script, connect an AI agent, or run the stack yourself.','用脚本批处理一组访谈，让智能体调用剪辑工具，或者自行部署。')+'<a class="more" href="'+gh+'">GitHub ↗</a></div><div class="terminal"><div class="filters">'+['CLI','MCP','Claude','Docker'].map((s,i)=>'<button class="'+(i?'':'on')+'" data-cmd="'+i+'">'+s+'</button>').join('')+'</div><pre>'+cmds[0]+'</pre><div><a class="doc" href="'+docs+'CLI_AND_MCP.md">'+t('Documentation','查看文档')+' ↗</a><button data-copy="cmd">'+t('Copy','复制')+'</button></div></div></section>'
const questions=[
[t('Is AutoClip free?','要花钱吗？'),t('The app is free and open source. Use Ollama or LM Studio locally with suitable hardware, or pay your chosen provider for cloud models, transcription or image generation.','软件免费开源。有合适的硬件时可本地运行 Ollama 或 LM Studio，云模型、转写和生图按所选服务商计费。')],
[t('Does my video leave my computer?','视频会离开我的电脑吗？'),t('Editing and rendering stay local. Cloud analysis may send subtitles and copy, optional vision features send sampled frames, and cloud transcription sends audio. Publishing uploads the finished video to the selected platform.','剪辑和渲染在本地完成。云端分析会发送相关字幕和文案，可选视觉服务会发送抽样画面，云端转写会发送音频。选择投稿时才向相应平台上传成片。')],
[t('What can I import?','支持哪些来源？'),t('Local files, YouTube and Bilibili links. Use content you have permission to process. Existing captions work, or transcribe with local Whisper, SenseVoice or a cloud provider.','本地文件、YouTube 和 B 站链接。请使用有权处理的内容，可复用作者字幕，或使用本地 Whisper、SenseVoice 及云端转写服务。')],
[t('What should I try first?','第一次用，从哪里开始？'),t('Start with a captioned 10–30 minute interview. Select one target platform, check the suggested cuts and export a kit.','先试一段带字幕的 10 到 30 分钟访谈，选择一个平台，检查候选片段后导出发布包。'),resources.website('guides/first-clips/')],
[t('Can I change the AI picks?','AI 选得不合适怎么办？'),t('Adjust the boundaries, remix selected sentences, or test another analysis model. Share feedback in the project discussion.','可以调整片段边界、重排句子或切换分析模型，也欢迎通过项目反馈帖分享体验。'),gh+'/issues/96'],
[t('Why might I see an installation warning?','安装时会有系统提示吗？'),t('The Apple Silicon build is signed and notarized. The Windows installer is currently unsigned and may trigger SmartScreen. Check the release source before installing.','Apple Silicon 版本已签名并公证。Windows 安装包尚未签名，可能触发 SmartScreen，请在安装前核对来源。'),docs+t('USER_INSTALLATION_GUIDE.en.md','USER_INSTALLATION_GUIDE.md')],
[t('How do I publish?','如何投稿？'),t('Connect a supported account in Settings, check visibility for each destination and confirm. Scheduling and privacy settings vary. Posts on X are public. You can also export a kit and publish manually.','在设置中连接支持的账号，逐个平台核对可见性后再确认。定时与隐私选项因平台而异，X 仅支持公开发布。也可导出发布包手动投稿。'),resources.publish]]
// Use the same first three answers for visible copy and the static FAQ schema.
if (root.dataset.staticLanguage === Languages.locale) {
 release.faq.forEach(([q,a],i)=>{questions[i]=[q,a,questions[i][2]]})
}
const faq='<section id="faq" class="split"><div>'+head('FAQ','常见问题','Common questions','开始之前。')+'</div><div>'+questions.map(([q,a,u])=>'<details><summary>'+q+plus+'</summary><p>'+a+(u?' <a href="'+u+'">'+t('Learn more','了解详情')+' ↗</a>':'')+'</p></details>').join('')+'</div></section>'
const research='<section class="extras">'+[[t('Research  /  01','研究笔记  /  01'),t('What 158 shorts taught us about choosing the moment.','158 条短视频告诉我们，怎样的瞬间值得剪。'),'blog/what-drives-views/'],[t('Game streams','游戏直播'),t('Turn stream replays into highlights.','从整场直播回放中选出高光。'),'features/game-streams/']].map(([n,title,url])=>'<a href="'+home+url+'"><div class="tag">'+n+' ↗</div><h3>'+title+'</h3></a>').join('')+'</section>'
const bottom='<section id="download"><div class="tag">'+t('AutoClip Desktop  /  v1.8.2','AutoClip 桌面端  /  v1.8.2').replace(/1\.\d+\.\d+/g,release.version)+'</div>'+h('Start with <em>one video.</em>','从一条<em>长视频开始。</em>')+'<div class="downloads">'+[[dmg,'macOS','Apple Silicon · macOS 13+ · '+release.macSize,t('Signed & notarized · brew install --cask autoclip','已签名并公证 · brew install --cask autoclip')],[exe,'Windows','Windows 10 / 11 · x64 · '+release.winSize,t('Unsigned installer','安装包暂未签名')]].map(([url,n,s,z])=>'<div><a class="btn" href="'+url+'">'+down+download+' · '+n+'</a><small>'+s+'<br>'+z+'</small></div>').join('')+'</div>'+(mobile?'<button class="more" data-copy="home">'+t('Copy website link for desktop','复制官网链接，在电脑打开')+'</button>':'')+'</section>'
const foot='<footer><div class="cols">'+[
[t('Product','产品'),[t('How it works','工作流程'),'#how'],[t('Cases','案例库'),home+'cases/'],[t('Benchmarks','实测'),'#numbers'],[t('Templates','模板'),home+'templates/'],[t('Download','下载'),'#download'],[t('Releases','历史版本'),gh+'/releases'],['GitHub Latest',gh+'/releases/latest'],[resources.changes,gh+'/blob/main/docs/CHANGELOG.md'],[t('All alternatives','竞品对比汇总'),home+'alternatives/'],[resources.opus,resources.website('alternatives/opusclip/')],['AutoClip vs Vizard',home+'alternatives/vizard/'],['AutoClip vs Submagic',home+'alternatives/submagic/'],['AutoClip vs Descript',home+'alternatives/descript/'],['AutoClip vs Klap',home+'alternatives/klap/'],['AutoClip vs CapCut',home+'alternatives/capcut/'],['AutoClip vs GetMunch',home+'alternatives/getmunch/']],
[t('Use cases','场景'),[t('Podcasts','播客'),resources.website('use-cases/podcast/')],[t('Courses','课程'),home+'use-cases/course/'],[t('Game streams','直播'),home+'features/game-streams/'],[t('Style Cloner','风格克隆'),home+'features/style-cloner/'],[t('Auto covers','自动封面'),home+'features/auto-cover/'],[t('Publishing','发布'),home+'features/publish/'],[resources.podcast,home+'guides/podcast-to-shorts/'],[resources.twitch,home+'guides/twitch-vod-to-shorts/'],[t('OBS auto clip','OBS 自动切片'),home+'guides/obs-auto-clip/']],
[t('Resources','资源'),[t('Quick start','快速上手'),resources.website('guides/first-clips/')],[t('Windows & Mac clipper','Windows / Mac 本地指南'),home+'guides/free-ai-video-clipper-windows-mac/'],[t('YouTube to Shorts offline','YouTube 本地离线转 Shorts'),home+'guides/youtube-to-shorts-offline/'],[t('Local Whisper captions','本地 Whisper 自动字幕'),home+'guides/local-whisper-auto-captions/'],[t('Ollama offline guide','Ollama 全本地离线指南'),home+'guides/ollama-local-ai-video-clipper/'],[t('MCP & CLI agents','MCP / CLI 智能体教程'),home+'guides/mcp-ai-agent-video-clipping/'],[t('Clone caption styles','克隆字幕风格教程'),home+'guides/clone-creator-caption-styles/'],[t('Batch schedule Shorts','批量排期发布指南'),home+'guides/batch-schedule-shorts-local/'],[t('Local vs cloud','本地与云端'),home+'guides/local-vs-cloud/'],[t('Publishing guide','投稿指南'),resources.publish],[t('Blog','博客'),home+'blog/'],[resources.research,resources.note],['FAQ',resources.doc('faq')],[t('Analytics','数据说明'),'https://autoclip.tv/analytics/']],
[t('Developers','开发者'),['GitHub',gh],['README',gh+'#readme'],['CLI / MCP',docs+'CLI_AND_MCP.md'],['Docker',docs+t('DOCKER.en.md','DOCKER.md')],[t('Model setup','模型配置'),docs+'MULTI_LLM_PROVIDER_GUIDE.md'],['MIT',gh+'/blob/main/LICENSE'],['Agent Skill',gh+'/blob/main/skills/autoclip/SKILL.md']],
[t('Community','社区'),[t('Discussions','讨论'),gh+'/discussions'],[t('Share work','分享作品'),gh+'/discussions/new?category=show-and-tell'],[t('Report an issue','问题反馈'),gh+'/issues/new/choose'],[t('Contribute','参与贡献'),gh+'/blob/main/.github/CONTRIBUTING.md'],[resources.news,gh+'/discussions/127'],[resources.help,gh+'/discussions/128'],[resources.ideas,gh+'/discussions/129'],[t('Sponsor / Partner','赞助与合作'),'https://autoclip.tv/sponsors/'],[t('Contact','联系团队'),'mailto:christine_zhouye@163.com']]].map(([name,...items])=>'<div><b>'+name+'</b>'+items.map(link).join('')+'</div>').join('')+'</div><div class="fine">'+logo+'<small>© 2026 AutoClip · MIT</small><a href="#top">'+t('Back to top','返回顶部')+' ↗</a></div></footer>'
const dialog=$('dialog');let postText=''
function openDialog(markup){dialog.querySelectorAll('video').forEach(v=>v.pause());dialog.innerHTML='<button class="close" aria-label="'+t('Close','关闭')+'">'+x+'</button>'+markup;dialog.showModal();dialog.scrollTop=0}
dialog.onclose=()=>{if(!dialog.open)dialog.innerHTML=''}
function mark(el){el.parentNode.querySelectorAll('button').forEach(n=>n.classList.toggle('on',n===el))}
document.addEventListener('click',async e=>{
 let el=e.target.closest('button,a')
 if(!el){if(e.target===dialog)dialog.close();return}
 let d=el.dataset
 if(el.matches('.close,dialog a[href="#download"]'))dialog.close()
 if(el.matches('.menu'))$('nav').classList.toggle('open')
 if(el.matches('nav a'))$('nav').classList.remove('open')
 if('film'in d)showLaunchFilm()

 if('case'in d)kit(+d.case)

 if('filter'in d){mark(el);document.querySelectorAll('[data-cat]').forEach(n=>n.hidden=d.filter!=='-1'&&n.dataset.cat!==d.filter)}
 if('line'in d){let first=el.parentNode.querySelector('b');if(first.nextElementSibling===el)el.parentNode.querySelector('small').before(el);else first.after(el)}
 if('style'in d){mark(el);$('.looks figure:first-of-type img').src='/assets/folio/media/'+d.style+'.jpg?v=102';$('.looks figure:last-of-type img').src='/assets/folio/media/'+d.style+'-still.jpg?v=102'}
 if('cmd'in d){mark(el);$('pre').textContent=cmds[d.cmd];$('.doc').href=docs+(d.cmd==='3'?t('DOCKER.en.md','DOCKER.md'):'CLI_AND_MCP.md')}
 if('copy'in d){
 const text=d.copy==='home'?home:d.copy==='cmd'?$('pre').textContent:postText
 let old=el.textContent
 try{await navigator.clipboard.writeText(text);el.textContent=t('Copied ✓','已复制 ✓');setTimeout(()=>el.textContent=old,1600)}catch{prompt(t('Copy this text','请复制以下内容'),text)}
 }
})
cases.push(...episode,...additions,
 {key:'lauren',name:t('Lauren Tan','土豆姐 · Lauren Tan'),duration:51.83,study:true,trial:true},
 {key:'elon',name:t('Elon Musk','马斯克 · Elon Musk'),duration:119.266,study:true,trial:true},...extras)
if(zh)cases.push(...chineseKits)
const photos=[14,12,11,13,0,1,3,2,15]
const kitOrder=zh?[18,19,20,11,1,0,16,2,3,9,10,4,8,5,17,6,7]:[11,1,0,16,2,3,9,10,4,8,5,17,6,7]
const cardOrder=[14,15,12,13,...kitOrder]
const serialFor=i=>String(cardOrder.indexOf(i)+1).padStart(3,'0')
const art={
 yeoh:{
 title:t('Michelle Yeoh has a message from her body','吃完辣翅，杨紫琼的身体会怎么吐槽她？'),
 desc:t('After all those motorcycle rides and roundhouse kicks, Sean Evans asks Michelle Yeoh what her body would say back. She answers in character.','骑摩托、回旋踢，再加一盘辣翅。主持人问杨紫琼，如果身体能开口会说什么？她直接演给他看。'),
 line:t('Too<br><em>hot?</em>','辣到<br><em>会说话。</em>'),show:'HOT ONES'},
 marques:{
 title:t('What makes you upgrade a perfectly good MacBook?','MacBook 还很好用，为什么要换？'),
 desc:t('MKBHD explains why a faster chip can be a tough sell to M1 owners, and how a glowing Apple logo gets their attention.','MKBHD 从老款 MacBook 用户的角度聊换机。更快的芯片未必打动人，一枚会发光的苹果标志却可能让人在意。'),
 line:t('Time to<br><em>upgrade?</em>','该换<br><em>新机了？</em>'),show:'MKBHD'}
}
const editorialCover=c=>'<div class="edcover '+c.key+'"><img src="/assets/folio/media/'+c.key+'-b.jpg" alt="'+c.name+'"><div><small>'+art[c.key].show+'</small>'+art[c.key].line+'</div></div>'
function seriesSection(){
 return '<section id="double"><div class="folio"><span>'+t('One conversation, two stories','一场对谈，两条故事')+'</span><a href="'+cases[11].source.url+'">'+t('Watch original','看原节目')+' ↗</a></div><div class="pair"><div class="paircopy">'+tag('Good Hang with Amy Poehler','Good Hang with Amy Poehler')+h('Andrew Garfield<br><em>on playing.</em>','安德鲁·加菲尔德<br><em>聊玩，也聊演。</em>')+lead('First, why he takes games so seriously. Then, how he gets into character. Each short has its own cover and post.','玩游戏为什么要较真？演戏又该怎样进入角色？同一期访谈里的两个话题，各剪成一条短片，配上各自的封面和文案。')+'<a class="more" href="#cases">'+t('Browse publish kits','浏览完整发布包')+arrow+'</a></div><div class="paircards">'+[1,11].map((id,n)=>{
 const c=cases[id]
 return '<button data-case="'+id+'"><div class="twin"><img class="moment" src="/assets/folio/media/'+(n?'garfield':'amy')+'.jpg" alt=""><img src="/assets/folio/media/'+c.key+'-cover.jpg" alt="'+c.name+'"><small>'+play+time(c.duration)+'</small></div><span><code>0'+(n+1)+'</code>'+[t('Playing to win','玩游戏，要赢'),t('Playing a part','演角色，要有方法')][n]+'</span></button>'}).join('')+'</div></div></section>'
}
let openSampleTemplate=()=>{}
const sampleStylesList=[['depth_billboard','Billboard'],['podcast_dark','Midnight FM'],['magazine_issue','Magazine'],['streamer_pip','Clutch PiP'],['editorial_serif','Editorial'],['bilingual_focus','Bilingual']]
function addShelf(){
 const filters=$('#styles .filters')
 filters.insertAdjacentHTML('afterend','<button class="more previewstyle">'+play+t('Preview','预览')+'</button><br>')
 $('.previewstyle').onclick=()=>openSampleTemplate([0,2,1][Array.from(filters.children).findIndex(b=>b.classList.contains('on'))])
}
const archive='<div class="archive"><div class="file"><div class="base"></div>'+""+'<button class="pocket" aria-label="'+t('Spread out all nine photos','摊开全部九张照片')+'"><span class="emboss">AutoClip</span><span class="ridges"></span><span class="ticket"><span>'+t('Publish kit','发布包')+'<b>↗</b></span><i></i><small>AC — 001</small></span></button></div><div class="legend"><span class="fig">01 — 03</span><span>'+t('Pick a portrait to open its kit','选一张照片，打开对应发布包')+'</span>'+arrow+'</div></div>'
const intro='<div class="hero">'+nav+'<div class="lead"><div class="intro"><a class="issue" href="#remix"><span>'+release.version+'</span>'+t('Remix a clip, sentence by sentence','像改文字一样重剪短片')+' ↗</a><h1>'+t('One video.<br>A whole <em>series.</em>','一条长视频，<br>剪出<em>一组短片。</em>')+'</h1>'+lead('Paste a link or drop in a video, then pick a platform. AutoClip finds the highlights and turns them into shorts with captions, covers and post copy.','贴链接或拖入视频，选好平台。AutoClip 挑出精彩片段，跟随人物取景，配齐字幕、封面和发布文案。')+cta+'</div>'+archive+'</div></div>'
$('main').innerHTML=intro+seriesSection()+film+how+styles+library+stats+compare+dev+faq+research+bottom+foot
function kit(i){
 if(matchMedia("(max-width: 700px), (max-height: 540px) and (pointer: coarse)").matches) return phoneCase(i)
 if(cases[i].study)return projection(i)
 const c=cases[i],p=c.post,platform=({tiktok:'TikTok',youtube_shorts:'YouTube Shorts',xiaohongshu:t('Xiaohongshu','小红书'),douyin:t('Douyin','抖音'),bilibili:'Bilibili'})[c.platform]||c.platform
 const ids=c.trial?[12,13]:kitOrder,position=ids.indexOf(i),serial=serialFor(i)
 const entry=c.trial?art[c.key]:p
 postText=[entry.title,c.trial?entry.desc:p.description,...(c.trial?[]:p.tags)].join('\n')
 const item=(k,caption,child)=>'<figure><figcaption><code>0'+k+'</code>'+caption+'</figcaption>'+child+'</figure>'
 const vid=item(1,t('Short','竖屏成片')+' · '+time(c.duration),'<video src="'+films[c.key]+'" controls playsinline preload="metadata" poster="/assets/folio/media/'+c.key+'.jpg"></video>')
 const cover=c.trial?item(2,t('Editorial cover','编辑配图'),editorialCover(c)):item(2,t('Cover','封面'),'<img alt="'+t('Published cover','成片封面')+'" src="/assets/folio/media/'+c.key+'-cover.jpg">')
 const post=item(3,c.trial?t('Editorial copy','编辑文案'):t('Post','发布文案')+' · '+platform,'<div class="postpage"><h3>'+entry.title+'</h3><p>'+(c.trial?entry.desc:p.description+' '+p.tags.join(' '))+'</p><button class="more" data-copy="post">'+t('Copy post','复制文案')+' ↗</button></div>')
 openDialog('<div class="edition"><div class="redtab"><span>AutoClip</span>'+(c.trial?t('Video study','视频样片'):t('Publish kit','发布包'))+' &nbsp; AC — '+serial+'</div><div class="kithead"><h2>'+c.name+'</h2><a target="_blank" rel="noopener" href="'+c.source.url+'">'+c.source.channel+' ↗</a></div><div class="sheets">'+vid+cover+post+'</div>'+(c.trial?'<div class="disclose">'+t('Project sample. Cover and post are editorial mockups.','项目视频样片。封面与文案为本轮编辑示意。')+' <button data-case="11">'+t('View an original publish kit','查看原始发布包')+' ↗</button></div>':'')+'<div class="contact"><div><button data-case="'+ids[(position+ids.length-1)%ids.length]+'" aria-label="Previous">←</button> '+String(position+1).padStart(2,'0')+' / '+String(ids.length).padStart(2,'0')+' <button data-case="'+ids[(position+1)%ids.length]+'" aria-label="Next">→</button></div><a href="#download" class="btn">'+down+t('Get AutoClip','下载 AutoClip')+'</a></div></div>')
 dialog.querySelector('video').play().catch(()=>{})
}


;
// stock
(()=>{
const stocks=['kraft','tyvek','red']
const names=t(['Kraft','Tyvek','Vermilion'],['牛皮纸','杜邦纸','朱红原版'])
const params=new URLSearchParams(location.search)
const legend=$('.legend')
const stamp='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="-75 -75 150 150" aria-hidden="true" class="signet"><defs><path id="stampcircle" d="M0 53a53 53 0 1 1 .01 0"/><filter id="rough" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".33" numOctaves="3" result="roughnoise"/><feDisplacementMap in="SourceGraphic" in2="roughnoise" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#rough)"><g fill="none" stroke="currentColor"><circle r="69" stroke-width="3"/><circle r="64.7" stroke-width=".9"/><circle r="44" stroke-width="1.85"/><circle r="39" stroke-width=".9"/></g><g fill="currentColor"><text style="font-family:Arial,sans-serif;font-weight:700;font-size:9px;letter-spacing:.6px"><textPath xlink:href="#stampcircle" textLength="333">AUTOCLIP • ORIGINAL CUT • AUTOCLIP • ORIGINAL CUT • </textPath></text><g transform="translate(-43,-43) scale(.084)"><g transform="translate(0,1024) scale(0.1,-0.1)" fill="currentColor"><path d="M5952 8281 c-19 -5 -64 -83 -224 -386 -109 -209 -291 -553 -402 -765 -112 -212 -311 -587 -441 -835 -197 -373 -675 -1276 -679 -1282 -1 -1 -155 -5 -343 -9 l-343 -7 0 -123 0 -124 270 0 c149 0 270 -1 270 -3 0 -6 -212 -402 -245 -457 -18 -30 -75 -131 -128 -225 -231 -414 -322 -571 -512 -890 -111 -187 -268 -445 -349 -574 -80 -129 -146 -240 -146 -248 0 -11 155 -13 919 -13 506 0 922 4 925 8 10 16 -10 30 -54 37 -209 32 -339 93 -465 220 -128 128 -203 267 -247 456 -30 126 -31 400 -4 529 28 132 93 342 147 481 54 137 313 669 332 681 7 4 317 8 689 8 l678 0 4 -22 c3 -13 10 -70 16 -128 94 -863 438 -1651 946 -2167 l101 -103 377 0 c325 0 377 2 382 15 4 9 -19 44 -63 92 -282 319 -598 856 -805 1368 -119 296 -259 741 -290 919 -4 23 -43 21 455 24 l387 2 0 126 0 127 -447 -4 -448 -4 -12 80 c-121 772 -151 1255 -169 2705 l-6 496 -27 1 c-14 1 -37 -2 -49 -6z m-331 -1177 c-36 -579 -43 -840 -40 -1479 l4 -620 -545 3 c-300 1 -573 3 -607 5 l-63 2 148 285 c517 993 716 1375 882 1690 103 195 197 375 209 398 12 24 24 42 27 39 2 -2 -4 -148 -15 -323z"/></g></g></g></g></svg>'
const seal='<span class="seal" aria-hidden="true">'+stamp+'<span class="waves"><svg viewBox="0 0 86 38" fill="none" stroke="currentColor" stroke-width="1.4"><path id="tide" d="M1 5 Q11 -1 22 5 T43 5 T64 5 T85 5"/><use href="#tide" y="7"/><use href="#tide" y="14"/><use href="#tide" y="21"/><use href="#tide" y="28"/></svg></span></span>'
const pin='<svg class="clipwire" aria-hidden="true" viewBox="0 0 50 140"><defs><linearGradient x1="0" y1="0" x2=".94" y2=".22" gradientUnits="objectBoundingBox" id="metal"><stop stop-color="#493023"/><stop offset=".12" stop-color="#fff0c3"/><stop offset=".24" stop-color="#b98d4e"/><stop offset=".49" stop-color="#76512f"/><stop offset=".7" stop-color="#d4b276"/><stop offset=".89" stop-color="#fff8d0"/><stop offset="1" stop-color="#764622"/></linearGradient></defs><g fill="none" stroke-linecap="round"><path id="wire" d="M5 16C5 -2 43 -4 43 17V110C43 139 6 139 6 110V47C6 26 33 26 33 47V99" stroke="#392919" stroke-width="5.7"/><path d="M5 16C5 -2 43 -4 43 17V110C43 139 6 139 6 110V47C6 26 33 26 33 47V99" stroke="url(#metal)" stroke-width="4.35"/><path transform="translate(-1,-.5)" d="M5 16C5 -2 43 -4 43 17V110C43 139 6 139 6 110V47C6 26 33 26 33 47V99" stroke="#fff4da" stroke-width="1.15" opacity=".95"/></g></svg>'
$('.pocket').insertAdjacentHTML('beforeend','<span class="fold"></span>'+seal+pin)
root.dataset.paper='kraft'
addShelf()
})()

;
// pocket
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
function projection(i){
 const c=cases[i], isTan=i===14
 const title=isTan?t('What is a “software factory”?','「软件工厂」到底是什么？'):t('When AI meets the physical world','当 AI 走进物理世界')
 const chapters=isTan?[[0,'Opening','开场'],[4,'Two speakers','双人同框'],[31,'Close-up','单人近景']]:[[0,'Split screen','分屏对谈'],[9,'Host','主持人'],[17,'Musk','马斯克']]
 const other=cases[isTan?15:14]
 const player=(src,isWide)=>'<video playsinline preload="auto" poster="/assets/folio/media/'+src+'-start.jpg" '+(isWide?'muted aria-label="'+t('Original','原片')+'"':'controls aria-label="'+t('AutoClip short','竖屏成片')+'"')+' src="/assets/folio/media/'+src+'.mp4"></video>'
 openDialog('<div class="edition studybook"><div class="redtab"><span>AutoClip</span>'+t('Original vs. short','构图对照')+' &nbsp; AC — '+serialFor(i)+'</div>'+
 '<div class="projector"><div class="source"><div class="byline">'+c.name+'</div><h2>'+title+'</h2>'+
 '<div class="caption">'+t('Source excerpt','原片选段')+' <span>16:9</span></div>'+player(c.key+'-src',true)+
 '<div class="marks">'+chapters.map(([sec,en,cn])=>'<button data-seek="'+sec+'"><code>'+time(sec)+'</code>'+t(en,cn)+'</button>').join('')+'</div></div>'+
 '<div class="result"><div class="caption">'+t('AutoClip short','竖屏成片')+' <span>9:16</span></div>'+player(c.key,false)+'</div></div>'+
 '<div class="contact"><button data-case="'+(isTan?15:14)+'">'+t('Next','下一张')+' · '+other.name+' →</button><a href="#download" class="btn">' +down+t('Get AutoClip','下载 AutoClip')+'</a></div></div>')
 const [wide,short]=dialog.querySelectorAll('video')
 wide.muted=true
 const marks=[...dialog.querySelectorAll('[data-seek]')]
 function align(force=false){
  if(!short.isConnected||wide.readyState<1)return
  const lag=short.currentTime-wide.currentTime
  if(Math.abs(lag)>(force ? .032 : .42)&&(!wide.seeking||force))wide.currentTime=short.currentTime
  const rate=short.playbackRate*(1+(short.paused||Math.abs(lag)<.035?0:clamp(lag*2,-.27,.34)))
  if(Math.abs(wide.playbackRate-rate)>.012)wide.playbackRate=rate
  const at=marks.filter(btn=>+btn.dataset.seek<=short.currentTime+.05).pop()
  for(const btn of marks)btn.classList.toggle('at',btn===at)
 }
 wide.onloadedmetadata=()=>align(true)
 short.ontimeupdate=()=>align()
 let frame=0
 const follow=()=>{
  if(!short.isConnected||short.paused)return
  if(!short.seeking)align()
  frame=requestAnimationFrame(follow)
 }
 short.onplay=()=>{cancelAnimationFrame(frame);follow()}
 short.onseeking=()=>{wide.pause();align(true)}
 short.onratechange=()=>align()
 short.onseeked=()=>{align();if(!short.paused)wide.play().catch(()=>{})}
 short.onwaiting=short.onpause=()=>{wide.pause();align(true)}
 short.onplaying=()=>{align();wide.play().catch(()=>{})}
 wide.onclick=()=>short.paused?short.play().catch(()=>{}):short.pause()
 marks.forEach(btn=>btn.onclick=()=>{short.currentTime=+btn.dataset.seek;align(true);short.play().catch(()=>{})})
 short.play().catch(()=>{})
}

portraitScreen.addEventListener('change',()=>{
 document.querySelectorAll('[data-film-duration]').forEach(el=>{el.textContent=launchDuration()})
})

// Corresponding chapters [portrait start, master start, portrait length, master length].
// The portrait edit opens on the depth shot and omits the style cloner.
function launchPosition(time,toPortrait){
 const chapters=[[0,9,2,2.5],[2,0,3,4],[5,4,3.5,5],[8.5,11.5,10.5,10.5],[19,25,3,3],[22,28,2,4]]
 for(const [portrait,master,pLen,mLen] of chapters){
  const offset=time-(toPortrait?master:portrait)
  if(offset>=0&&offset<(toPortrait?mLen:pLen))
   return toPortrait?portrait+offset*pLen/mLen:master+offset*mLen/pLen
 }
 if(toPortrait&&time>=22&&time<25)return 19
 return toPortrait?24:32
}

function showLaunchFilm(){
 const title=t('AutoClip launch video','AutoClip 宣传片')
 openDialog('<div class="launchfilm"><div class="filmcredit"><span>'+title+'</span><small></small></div><video playsinline controls preload="metadata" aria-label="'+title+'"></video><a hidden class="filmfallback" target="_blank" rel="noopener">'+t('Open the launch video (MP4)','打开宣传片（MP4）')+' ↗</a></div>')
 dialog.setAttribute('aria-label',title)
 const panel=dialog.querySelector('.launchfilm')
 const player=panel.querySelector('video'),fallback=panel.querySelector('.filmfallback')
 dialog.querySelector('.close').setAttribute('aria-label',t('Close video','关闭视频'))
 let portrait, pendingTime
 function loadCut(next,time,play){
  portrait=next
  pendingTime=time
  const cut=next?portraitFilm:masterFilm
  panel.classList.toggle('portraitFilm',next)
  panel.querySelector('small').textContent=cut.duration
  fallback.href=cut.src
  fallback.hidden=true
  player.hidden=false
  player.poster=cut.poster
  player.onloadedmetadata=()=>{
   if(time>0)player.currentTime=time
   pendingTime=undefined
  }
  player.src=cut.src
  // Keep the first play in the tap handler for mobile browsers.
  if(play)player.play().catch(()=>{player.controls=true})
 }
 function rotate(){
  if(!dialog.open||!player.isConnected||portrait===portraitScreen.matches)return
  const next=portraitScreen.matches
  const time=launchPosition(pendingTime??player.currentTime,next)
  loadCut(next,time,!player.paused&&!player.ended)
 }
 player.onerror=()=>{player.hidden=true;fallback.hidden=false}
 portraitScreen.addEventListener('change',rotate)
 dialog.addEventListener('close',()=>{
  portraitScreen.removeEventListener('change',rotate)
  player.onerror=player.onloadedmetadata=null
  player.pause()
  player.removeAttribute('src')
  player.load()
 },{once:true})
 loadCut(portraitScreen.matches,0,true)
}

;
// mobile
// Handheld viewer. Only the visible movie is played or decoded.
function phoneCase(i){
 const c=cases[i],compare=c.study, key=c.key, englishName=key==='lauren'?'Lauren Tan':key==='elon'?'Elon Musk':c.name
 const title=i===14?t('What is a “software factory”?','「软件工厂」到底是什么？'):t('When AI meets the physical world','当 AI 走进物理世界')
 const chapters=i===14?[[0,'Opening','开场'],[4,'Two speakers','双人同框'],[31,'Close-up','单人近景']]:[[0,'Split screen','分屏对谈'],[9,'Host','主持人'],[17,'Musk','马斯克']]
 const order=cardOrder
 const next=order[(order.indexOf(i)+1)%order.length], prev=order[(order.indexOf(i)+order.length-1)%order.length]
 const url='/assets/folio/media/'+key
 const symbol=wide=>svg(wide?'<rect x="2" y="5.5" width="20" height="13" rx="2"/>':'<rect x="5.5" y="2" width="13" height="20" rx="2"/>')
 const options=compare?[[symbol(false),t('Short','成片')],[symbol(true),t('Original','原片')]]:[['',t('Short','成片')],['',t('Cover','封面')],['',t('Post','文案')]]
 const nav=options.map(([icon,text],n)=>'<button data-face="'+n+'" aria-pressed="'+(!n)+'">'+icon+text+'</button>').join('')
 const media=(wide=false)=>'<video playsinline preload="'+(wide?'none':'metadata')+'" poster="'+url+(wide?'-src':'')+(compare?'-start':'')+'.jpg" aria-label="'+(wide?t('Source video','原片'):t('Short','成片'))+'" src="'+(wide?url+'-src.mp4':films[key])+'"></video>'
 const controls='<div class="filmstripbar"><button class="pp">'+play+'</button><output>0:00</output><input type="range" min="0" max="'+c.duration+'" value="0" step=".05" aria-label="'+t('Playback position','播放位置')+'"><span></span><button class="volume">'+sound+'</button></div>'
 let detail
 if(compare){
  detail='<div class="original" hidden><h2>'+title+'</h2><div class="wideprint">'+media(true)+'</div><div class="chapters">'+chapters.map(([sec,en,cn])=>'<button data-at="'+sec+'"><code>'+time(sec)+'</code><span>'+t(en,cn)+'</span>'+play+'</button>').join('')+'</div></div>'
 }else{
  const p=c.trial?art[key]:c.post
  const body=c.trial?p.desc:p.description+' '+p.tags.join(' ')
  postText=p.title+'\n'+body
  const credit=c.trial?t('Editorial mockup','编辑示意'):({tiktok:'TikTok',youtube_shorts:'YouTube Shorts',douyin:'抖音',xiaohongshu:'小红书',bilibili:'Bilibili'})[c.platform]
  detail='<div class="proof" hidden>'+(c.trial?editorialCover(c)+'<small>'+credit+'</small>':'<img src="'+url+'-cover.jpg" alt="'+englishName+'">')+'</div>'+
  '<div class="copyprint" hidden><small>'+credit+'</small><h2>'+p.title+'</h2><p>'+body+'</p><button data-copy="post">'+t('Copy post','复制文案')+' ↗</button><a target="_blank" rel="noopener" href="'+c.source.url+'">'+c.source.channel+' ↗</a></div>'
 }
 openDialog('<div class="phoneprint"><div class="printhead"><span class="serial">AC '+serialFor(i)+'</span><h2>'+englishName+'</h2><a href="#download" title="Get AutoClip" aria-label="Get AutoClip">'+down+' App</a></div>'+
 '<div class="lightbox"><div class="shortprint">'+media()+'</div>'+detail+controls+'</div>'+
 '<div class="printfoot"><div class="flipviews" role="group" aria-label="'+t('View','查看')+'">'+nav+'</div><button class="afterprint" data-case="'+next+'" aria-label="'+t('Next','下一张')+' · '+cases[next].name+'">'+t('Next','下一张')+arrow+'</button></div></div>')
 const shell=dialog.querySelector('.phoneprint'),find=s=>shell.querySelector(s)
 dialog.querySelector('.close').setAttribute('aria-label',t('Close','关闭'))
 const tabs=Array.from(shell.querySelectorAll('.flipviews button'))
 const panels=Array.from(shell.querySelectorAll('.lightbox>div:not(.filmstripbar)'))
 const movies=Array.from(shell.querySelectorAll('video'))
 const marks=Array.from(shell.querySelectorAll('[data-at]'))
 const bar=find('input'), pp=find('.pp'), volume=find('.volume'),clock=find('output')
 const end=find('.filmstripbar span'),filmstripbar=find('.filmstripbar')
 const stamp=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
 let active=0,video=movies[0],resume=true,position=0,silent=false
 function update(){
  if(!video)return
  const now=video.currentTime||0,len=video.duration||c.duration
  bar.max=len;bar.value=now;bar.style.setProperty('--at',100*now/len+'%')
  clock.textContent=stamp(now);end.textContent=stamp(len)
  bar.setAttribute('aria-valuetext',stamp(now)+' / '+stamp(len))
  const mark=marks.filter(b=>+b.dataset.at<=now+.05).pop()
  marks.forEach(b=>b.classList.toggle('now',b===mark))
 }
 function buttons(){
  if(!video)return
  pp.innerHTML=video.paused?play:pause
  pp.setAttribute('aria-label',video.paused?t('Play','播放'):t('Pause','暂停'))
  volume.innerHTML=silent?mute:sound
  volume.setAttribute('aria-label',silent?t('Unmute','打开声音'):t('Mute','静音'))
 }
 function start(){
  if(video&&shell.isConnected) video.play().catch(()=>buttons())
 }
 function toggle(){
  if(!video)return
  if(video.paused)start();else video.pause()
 }
 for(const el of movies){
  el.onclick=toggle
  for(const event of ['timeupdate','seeking','loadedmetadata','durationchange'])el.addEventListener(event,()=>{if(el===video)update()})
  for(const event of ['play','pause','ended'])el.addEventListener(event,()=>{if(el===video)buttons()})
 }
 function flip(n){
  if(active===n)return
  if(video){position=video.currentTime;resume=!video.paused;video.pause()}
  active=n
  panels.forEach((panel,j)=>panel.hidden=j!==n)
  tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===n))
  video=movies[n]
  filmstripbar.hidden=!video
  if(video){
   panels[n].append(filmstripbar)
   video.muted=silent
   if(video.preload==='none'){
    video.preload='auto'
    video.load()
   }
   video.currentTime=position
   update();buttons()
   if(resume)start()
  }
 }
 tabs.forEach((b,j)=>b.onclick=()=>flip(j))
 marks.forEach(b=>b.onclick=()=>{video.currentTime=+b.dataset.at;start()})
 pp.onclick=toggle
 volume.onclick=()=>{video.muted=silent=!silent;buttons()}
 bar.oninput=()=>{video.currentTime=+bar.value;update()}
 shell.onkeydown=e=>{
  if(e.target===bar)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault()
    const j=(active+(e.key==='ArrowLeft'?-1:1)+tabs.length)%tabs.length
    flip(j);tabs[j].focus()
  }
 }
 const surface=find('.lightbox')
 let finger
 surface.addEventListener('touchstart',e=>{
  if(e.touches.length!==1||e.target.closest('button,a,input,.filmstripbar')){finger=null;return}
  finger=e.touches[0]
 },{passive:true})
 surface.addEventListener('touchend',e=>{
  if(!finger)return
  const dx=e.changedTouches[0].clientX-finger.clientX,dy=e.changedTouches[0].clientY-finger.clientY
  finger=null
  if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))kit(dx<0?next:prev)
 },{passive:true})
 surface.addEventListener('touchcancel',()=>finger=null)
 panels[0].append(filmstripbar)
 update();buttons()
 if(location.hash==='#viewer'&&!window.didOpenViewer){
  window.didOpenViewer=true
  shell.tabIndex=-1; shell.focus({preventScroll:true}); video.currentTime=49.62
 }else start()
}
if(location.hash==='#viewer')phoneCase(14)


;
// deck
// Persistent prints. The distance from the pocket centre determines the pose.
(()=>{
const paper=$('.file'), flap=$('.pocket'), strip=$('.legend'), n=photos.length
const mat=svg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>')
const wrap=v=>(v%n+n)%n
const direction=v=>wrap(v+n/2)-n/2
const ease=x=>x*x*(3-2*x)
const offset=(i)=>direction(i-cursor)
const name=i=>cases[i].name.split(' · ')[0]
const browse=t('Spread out','全部摊开'),gather=t('Gather','收起来'),labels=[t('Previous photo','上一张'),t('Next photo','下一张')]
strip.innerHTML='<div class="deckbar"><button data-turn="-1" aria-label="'+labels[0]+'">'+arrow+'</button><div class="who" aria-live="polite"><span></span><code></code></div><button data-turn="1" aria-label="'+labels[1]+'">'+arrow+'</button><i></i><button class="contactSheet">'+mat+'<span>'+browse+'</span></button></div><div class="guide">'+t('Drag to browse · Pull up to play','左右滑动翻选 · 向上抽出播放')+'</div>'
const grid=$('.contactSheet'),note=$('.guide'), defaultNote=note.textContent
const steps=Array.from(strip.querySelectorAll('[data-turn]'))
const prints=photos.map((id,i)=>{
 const c=cases[id],k=c.key==='lauren'?'lauren-en':id===0?'rick-print':c.key
 const b=document.createElement('button')
 b.className='snapshot'
 b.dataset.key=c.key
 b.setAttribute('aria-label',t('Play ','播放 ')+c.name)
 b.setAttribute('aria-haspopup','dialog')
 b.innerHTML='<div><img draggable="false" decoding="async" src="/assets/folio/media/'+k+'.jpg" alt=""><span>'+play+time(c.duration)+'</span><strong>'+name(id)+'</strong></div>'
 paper.insertBefore(b,flap)
 b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!drag&&Math.abs(cursor-target)<.05)hover=i}
 b.onpointerleave=()=>{if(hover===i)hover=-1}
 b.onfocus=()=>{if(b.matches(':focus-visible'))hover=i}
 b.onblur=()=>{if(hover===i)hover=-1}
 b.onclick=e=>{if(e.detail&&suppress)return;openPrint(i)}
 return {b,i,h:0,k:c.key}
})
let target=0,cursor=0,speed=0,opened=false,spread=0,opening=0,hover=-1,drag=null,suppress=false
let rise=0,dx=0,velocity=0,sideVelocity=0,picked=-1,raf=0,previous=0,announced=-1,hot=-1,selected=null,wheelEnd
const scale=()=>paper.offsetWidth
function wake(){if(!raf){previous=performance.now();raf=requestAnimationFrame(step)}}
function spring(x,v,goal,dt,w,z){
 const count=Math.ceil(dt/.008)
 for(let j=0;j<count;j++){
  v+=((goal-x)*w*w-2*z*w*v)*dt/count
  x+=v*dt/count
 }
 if(Math.abs(goal-x)<.0006&&Math.abs(v)<.01)return [goal,0]
 return [x,v]
}
function step(now){
 raf=0
 const dt=clamp((now-previous)*.001,.001,.04);previous=now
 const hand=drag?.mode==='roll',holding=drag?.mode==='lift'
 if(hand||reduced.matches){cursor=target;speed=0}
 else [cursor,speed]=spring(cursor,speed,target,dt,22,.82)
 if(reduced.matches){spread=+opened;opening=0}
 else [spread,opening]=spring(spread,opening,+opened,dt,16,.91)
 if(holding){rise=drag.y;dx=drag.x;velocity=sideVelocity=0}
 else if(reduced.matches){rise=dx=0}
 else{[rise,velocity]=spring(rise,velocity,0,dt,26,.85);[dx,sideVelocity]=spring(dx,sideVelocity,0,dt,28,.85)}
 if(!holding&&!rise&&!dx)picked=-1
 const s=clamp(spread,0,1),mid=wrap(Math.round(cursor))
 const moving=hand||Math.abs(cursor-target)>.04
 const focus=hover>=0&&!moving&&!drag?hover:-1
 let running=cursor!==target||spread!==+opened||rise!==0&&!holding||dx!==0&&!holding
 for(const card of prints){
  const {i,b}=card,d=offset(i),a=Math.abs(d),sign=Math.sign(d),beyond=clamp(a-1,0,1)
  const dest=focus===i?1:0
  card.h=reduced.matches?0:card.h+(dest-card.h)*(1-Math.exp(-dt*18))
  if(Math.abs(dest-card.h)<.003)card.h=dest
  else if(!reduced.matches)running=true
  const h=card.h, pull=i===picked?rise:0
  const g=clamp(s*1.16-(i%3+Math.floor(i/3))*.038,0,1)
  const hidden=(a>=2&&g===0)
  b.style.visibility=hidden?'hidden':'visible'
  b.tabIndex=(opened||i===mid)?0:-1
  b.style.pointerEvents=(!opened&&a>1.25)?'none':'auto'
  if(hidden)continue
  // Arc the two exposed prints apart before exchanging their stacking order.
  const arc=27.5*Math.sin(Math.min(a,1)*Math.PI/2)
  let x=sign*(arc-15*ease(beyond))
  let y=.65+8.9*Math.min(1,a*a)+23*ease(beyond)
  let r=-4.4+d*13.8+2.2*Math.min(a,1)
  const tilt=clamp(speed*.24,-2.6,2.6)
  const homeX=(i%3-1)*30.2,homeY= -3+Math.floor(i/3)*27.3
  const rawScale=1-.47*ease(beyond)
  const zoom=rawScale+(0.752-rawScale)*g+.027*h
  const lift=h*(6+2*a)
  x=x*(1-g)+homeX*g+(i===picked?dx:0)
  y=y*(1-g)+homeY*g-lift*(1-.72*g)-pull
  r=(r*(1-h*.24)+tilt)*(1-g)+([-3,1.1,2.8,1.2,-1.7,1,2,-1,-3][i])*g+(i===picked?dx*.42:0)
  b.style.transform='translate3d('+x.toFixed(3)+'cqw,'+y.toFixed(3)+'cqw,0) rotate('+r.toFixed(2)+'deg) scale('+zoom.toFixed(4)+')'
  b.style.opacity=String(Math.max(g,clamp((1.8-a)*3,0,1)))
  b.style.zIndex=i===picked||h>.36?25:(g>.52?10+i:6+Math.round(10*(1-Math.min(a,1))))
  b.style.setProperty('--trim',(g*43).toFixed(2)+'%')
  b.style.setProperty('--label',Math.max(h,clamp(pull*.15,0,1),g).toFixed(2))
  b.style.setProperty('--badge',Math.min(1,Math.abs(d-.58)*4).toFixed(2))
  b.classList.toggle('rightside',d>.58&&!opened)
 }
 const f=clamp(rise/11,0,1)
 flap.style.transform='translate3d(0,'+(s*28)+'cqw,0) perspective(145cqw) rotateX('+(-5*f+40*s)+'deg) scale('+(1-.45*s)+')'
 flap.style.opacity=String(1-clamp(s*2.2,0,1))
 flap.style.visibility=s>.53?'hidden':'visible'
 paper.style.setProperty('--paper',String(1-s))
 paper.style.transform='rotate('+(2.4*(1-s)+clamp(speed*.24,-2.6,2.6)*.32)+'deg)'
 if(mid!==announced){
  announced=mid
  const id=photos[mid]
  $('.who span').textContent=name(id)
  $('.who code').textContent=String(mid+1).padStart(2,'0')+' / 09'
  $('.ticket small').textContent='AC — '+serialFor(id)
  $('.ticket span').textContent=cases[id].study?'16:9 → 9:16':cases[id].trial?t('Clip study','案例预览'):t('Publish kit','发布包')
 }
 if(running)raf=requestAnimationFrame(step)
}
function toggleGrid(show){
 hover=-1;opened=show;target=Math.round(cursor)
 grid.setAttribute('aria-pressed',String(show));grid.querySelector('span').textContent=show?gather:browse
 paper.classList.toggle('allout',show)
 strip.classList.toggle('allout',show)
 note.textContent=show?t('Pick a print to play','轻点一张，查看成片'):defaultNote
 grid.focus({preventScroll:true})
 wake()
}
function turn(delta){
 if(drag)return
 clearTimeout(wheelEnd);hover=-1
 if(opened)toggleGrid(false)
 target=Math.round(target)+delta
 if(Math.abs(target-cursor)>2.8)target=Math.round(cursor)+2*Math.sign(delta)
 wake()
}
function openPrint(i){
 if(dialog.open)return
 const b=prints[i].b
 hover=-1
 const box=b.getBoundingClientRect()
 selected=b
 kit(photos[i])
 if(!reduced.matches){
  const to=dialog.getBoundingClientRect()
  const x=box.left+box.width/2-to.left-to.width/2,y=box.top+Math.min(box.height*.32,box.width*.62)-to.top-to.height/2
  dialog.animate([{transform:'translate('+x+'px,'+y+'px) scale('+clamp(box.width/to.width,.25,.8)+') rotate(-3deg)',opacity:.2,borderRadius:'14px'},{transform:'none',opacity:1}],{duration:360,easing:'cubic-bezier(.19,.82,.22,1)'})
 }
 if(!opened)target=Math.round(cursor+offset(i))
 wake()
}
dialog.addEventListener('close',()=>{
 if(!selected||dialog.open)return
 if(!reduced.matches)selected.animate([{translate:'0 -6cqw'},{translate:'0 0'}],{duration:430,easing:'cubic-bezier(.15,.9,.2,1)'})
 selected=null;wake()
})
grid.onclick=()=>toggleGrid(!opened)
flap.onclick=e=>{if(!e.detail||!suppress)toggleGrid(true)}
steps.forEach(el=>el.onclick=()=>turn(+el.dataset.turn))
paper.addEventListener('pointerover',wake)
paper.addEventListener('pointerout',wake)
paper.addEventListener('focusin',wake)
paper.addEventListener('focusout',wake)
paper.onpointerdown=e=>{
 if(e.button!==0||!e.isPrimary||drag)return
 const el=e.target.closest('button')
 if(!el)return
 clearTimeout(wheelEnd);suppress=false
 const i=prints.findIndex(c=>c.b===el)
 drag={el,id:e.pointerId,i,x0:e.clientX,y0:e.clientY,lx:e.clientX,ly:e.clientY,last:e.timeStamp,origin:cursor,size:scale(),vx:0,vy:0,mode:'',x:0,y:0,h:i<0?0:prints[i].h}
 el.setPointerCapture(e.pointerId)
}
paper.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const d=drag,x=e.clientX-d.x0,y=d.y0-e.clientY
 if(!d.mode){
  if(Math.hypot(x,y)<6)return
  d.mode=opened?'grid':Math.abs(x)>Math.abs(y)*.92?'roll':d.i===-1?'grid':'lift'
  suppress=true;hover=-1;paper.classList.add('handling')
  if(d.mode==='lift'){picked=d.i;target=Math.round(cursor)}
 }
 const elapsed=clamp(e.timeStamp-d.last,5,70)
 d.vx=.62*d.vx+.38*(e.clientX-d.lx)/elapsed
 d.vy=.62*d.vy+.38*(d.ly-e.clientY)/elapsed
 d.lx=e.clientX;d.ly=e.clientY;d.last=e.timeStamp
 if(d.mode==='roll')target=d.origin-x/(d.size*.37)
 if(d.mode==='lift'){
  d.x=clamp(x/d.size*100,-13,13);d.y=clamp(y/d.size*100+d.h*6,-2,23)
  const msg=y>d.size*.112?t('Release to play','松手播放'):t('Pull a little further ↑','继续往上抽 ↑')
  if(note.textContent!==msg)note.textContent=msg
 }
 wake()
}
function finish(e,cancel){
 if(!drag||e&&e.pointerId!==drag.id)return
 const d=drag;drag=null
 if(d.el.hasPointerCapture(d.id))d.el.releasePointerCapture(d.id)
 paper.classList.remove('handling')
 note.textContent=opened?t('Pick a print to play','轻点一张，查看成片'):defaultNote
 const fresh=e&&e.timeStamp-d.last<85,dy=d.y0-d.ly
 if(cancel){target=Math.round(cursor);suppress=true}
 else if(d.mode==='roll'){
  const impulse=fresh?clamp(-d.vx*125/(d.size*.37),-.91,.91):0
  target=Math.round(target+impulse);speed=impulse*6
 }else if(d.mode==='lift'&&(dy>d.size*.112||dy>18&&fresh&&d.vy>.58))openPrint(d.i)
 else if(d.mode==='grid'&&d.i===-1&&dy>24)toggleGrid(true)
 wake()
}
paper.onpointerup=e=>finish(e,false)
paper.onpointercancel=paper.onlostpointercapture=e=>finish(e,true)
window.addEventListener('blur',()=>finish(null,true))
paper.addEventListener('wheel',e=>{
 if(drag||opened||e.ctrlKey||dialog.open)return
 const amount=e.shiftKey?e.deltaY:e.deltaX
 if(!e.shiftKey&&Math.abs(amount)<=Math.abs(e.deltaY)||!amount)return
 e.preventDefault();hover=-1
 target+=clamp(amount/(scale()*.5),-.62,.62)
 clearTimeout(wheelEnd);wheelEnd=setTimeout(()=>{target=Math.round(target);wake()},110)
 wake()
},{passive:false})
document.addEventListener('keydown',e=>{
 if(dialog.open||!$('.archive').contains(document.activeElement))return
 if(e.key==='Escape'){if(drag)finish(null,true);else if(opened)toggleGrid(false);return}
 if(!['ArrowRight','ArrowLeft'].includes(e.key))return
 e.preventDefault()
 const dir=e.key==='ArrowRight'?1:-1
 if(opened){const i=prints.findIndex(c=>c.b===document.activeElement);prints[wrap(i+dir)].b.focus();return}
 turn(dir)
 if(document.activeElement.classList.contains('snapshot'))steps[+(dir===1)].focus({preventScroll:true})
})
step(performance.now())
})()


;
// explore
(()=>{
const arr=s=>Array.from(document.querySelectorAll(s))
const N=n=>String(n).padStart(2,'0')
const pub=resources.publish
const menu=$('nav a')
menu.outerHTML='<div class="indexmenu"><button aria-expanded="false">'+menu.textContent+' '+svg('<path d="m6 9 6 6 6-6"/>')+'</button><div hidden>'+[
[t('Quickstart','快速上手'),resources.website('guides/first-clips/')],[resources.titles.installation,resources.doc('installation')],[t('How it works','工作流程'),'#how'],[t('Sentence remix','逐句重剪'),'#remix'],[t('Style Cloner','风格克隆'),'#styles'],[t('Game streams','直播切片'),home+'features/game-streams/'],[t('Podcasts','播客'),resources.website('use-cases/podcast/')],[t('Courses','课程'),home+'use-cases/course/'],[t('Auto covers','自动封面'),home+'features/auto-cover/'],[t('Publishing','投稿与排期'),'#publish-loop'],[t('Speed & cost','速度与成本'),'#numbers'],[t('Local vs cloud','本地与云端'),'#compare']].map(link).join('')+'</div></div>'
const drawer=$('.indexmenu div'),handle=$('.indexmenu button')
function unfold(v){handle.setAttribute('aria-expanded',v);drawer.hidden=!v}
document.addEventListener('click',e=>{unfold(e.target.closest('.indexmenu button')&&drawer.hidden?true:false);if(!e.target.closest('nav,.menu'))$('nav').classList.remove('open');$('.menu').setAttribute('aria-expanded',$('nav').classList.contains('open'))})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){unfold(false);$('nav').classList.remove('open');$('.menu').setAttribute('aria-expanded','false')}})
$('nav').insertAdjacentHTML('beforeend','<a class="smallgit" href="'+gh+'">GitHub ↗</a>')
if(mobile){$('.cta .main').href='#download';$('.cta .main').innerHTML=down+t('Get desktop app','获取桌面版')}
const shows=[
 ['Good Hang','Amy Poehler × Andrew Garfield',[1,11],['Playing to win','Playing a part']],
 ['Hot Ones','Willem Dafoe × Sean Evans',[3,9,10],['The power of fake teeth','Action comes first','Feeling alive']],
 ['The Diary Of A CEO','Rick Rubin × Steven Bartlett',[0,16],['Music as an offering','Defending the indefensible']]
]
const labels=arr('.steps>div').map(el=>[el.querySelector('h3').textContent,el.querySelector('p').textContent])
labels[0][0]=t('Start with one video','导入一条视频')
labels[2][0]=t('Frame the story','定下画面风格')
labels[3][0]=t('Export or schedule','导出或安排发布')
let show=0,chosen=0,phase=0,face=0
$('.steps').outerHTML=lead('Try a sample episode. Follow a clip from the first pick to the final post, without writing a prompt or touching a timeline.','选一期示例节目，体验从挑片到发布的全过程。无需写提示词，也不用拖时间线。')+'<div class="bench"><div class="stages">'+labels.map(([a,b],i)=>'<button data-step="'+i+'"><code>0'+(i+1)+'</code><span>'+a+'<small>'+b+'</small></span>'+arrow+'</button>').join('')+'</div><div class="backing"><div class="slip"></div></div></div>'
const desk=$('.slip')
const platform=c=>({youtube_shorts:'YouTube Shorts',tiktok:'TikTok',douyin:'抖音',xiaohongshu:'小红书',bilibili:'Bilibili'})[c.platform]
function draw(animate=true){
 const [showName,guest,ids,titles]=shows[show],id=ids[chosen],c=cases[id],k=c.key
 arr('[data-step]').forEach((b,i)=>b.setAttribute('aria-pressed',phase===i))
 const next=text=>'<button class="next">'+text+arrow+'</button>'
 const choose=(n,i,title,desc)=>'<button class="item" data-pick="'+i+'" aria-pressed="'+((phase?chosen:show)===i)+'"><img src="/assets/folio/media/'+cases[n].key+'.jpg" alt=""><span>'+title+'<small>'+desc+'</small></span><i></i></button>'
 const tabs=names=>'<div class="viewtabs">'+names.map((v,i)=>'<button data-view="'+i+'" aria-pressed="'+(face===i)+'">'+v+'</button>').join('')+'</div>'
 const summary='<div class="receipt">'+t('Sample episode','示例节目')+'<span>AC  /  0'+(phase+1)+' — 04</span></div>'
 let body,foot
 if(phase===0){
  body=shows.map(([a,b,ids],i)=>choose(ids[0],i,a,b)).join('')
  foot='<a href="'+c.source.url+'">'+t('Original','原节目')+' ↗</a>'+next(t('See picks','查看选段'))
 }else if(phase===1){
  body=ids.map((n,i)=>choose(n,i,titles[i],cases[n].name+' · '+time(cases[n].duration))).join('')
  foot='<a href="'+c.source.url+'">'+showName+' ↗</a>'+next(t('Preview','预览'))
 }else if(phase===2){
  body='<div class="sample">'+(face?'<img src="/assets/folio/media/'+k+'-cover.jpg" alt="Cover">':'<video playsinline controls preload="metadata" poster="/assets/folio/media/'+k+'.jpg" src="'+films[k]+'"></video>')+'</div>'
  foot=tabs([t('Short','视频'),t('Cover','封面')])+next(t('Continue','继续'))
 }else{
  body='<div class="dispatch"><img src="/assets/folio/media/'+k+'-cover.jpg" alt=""><div><b>'+titles[chosen]+'</b>'+(face?'<p>'+t('Connect your account. Review visibility and timing for each platform before you confirm.','连接账号，逐个平台核对可见范围与发布时间，再确认投稿。')+'</p><a href="'+pub+'">'+t('Publishing guide','投稿指南')+' ↗</a>':'<ul><li>01 &nbsp; '+t('Video','视频')+' · MP4</li><li>02 &nbsp; '+t('Cover','封面')+'</li><li>03 &nbsp; '+t('Post & tags','文案与标签')+'</li></ul>')+'</div></div>'
  foot=tabs([t('Export','导出'),t('Publish','发布')])+'<button class="next" data-case="'+id+'">'+t('Open kit','打开发布包')+arrow+'</button>'
 }
 desk.innerHTML=summary+'<div class="sliplabel">'+(phase===0?t('Choose a show','选一期节目'):phase===1?t('Choose a moment','选一段高光'):c.name)+'<span>'+platform(c)+'</span></div><div class="tray">'+body+'</div><div class="slipfoot">'+foot+'</div>'
 if(animate&&!reduced.matches)desk.animate([{transform:'translateY(-10px) rotate(-2.5deg)',opacity:.45},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.16,.7,.19,1)'})
}
function stage(i){phase=i;face=0;draw()}
$('.bench').onclick=e=>{
 const btn=e.target.closest('button');if(!btn)return
 const d=btn.dataset
 if('step'in d)stage(+d.step)
 else if('pick'in d){if(phase===0){show=+d.pick;chosen=0}else chosen=+d.pick;draw(false);desk.querySelector('[aria-pressed=true]').focus({preventScroll:true})}
 else if('view'in d){face=+d.view;draw(false);desk.querySelector('[aria-pressed=true]').focus({preventScroll:true})}
 else if(btn.matches('.next')&&phase<3)stage(phase+1)
}
draw(false)
const cuts=[[23.16,30.24,'…how do I build a factory?'],[30.24,33.32,'Do I have to buy it from someone?'],[33.32,43.04,'…you can build one of your own, right?']]
$('.lines').innerHTML='<div class="audition"><video playsinline preload="none" src="/assets/folio/media/lauren-src.mp4#t=23.16" poster="/assets/folio/media/lauren-src-start.jpg"></video><button aria-label="Play edit">'+play+'</button><code>00:00</code></div><b>'+t('Tap a line to move it up. Tap the first to send it last.','点一句置顶，点第一句移到末尾。')+'</b>'+cuts.map((c,i)=>'<button class="phrase" data-cut="'+i+'"><code>'+time(c[0])+'</code>'+c[2]+'<span>↑</span></button>').join('')+'<div class="audfoot"><button class="listen">'+play+t('Play this edit','按顺序试听')+'</button><button class="undo">'+t('Reset','还原')+' ↺</button></div>'
const sound=$('.audition video'), cue=$('.audition button'),listen=$('.listen'),phrases=arr('.phrase')
let playing=false,line=0,frame=0
const ordered=()=>arr('.phrase').map(el=>cuts[+el.dataset.cut])
const meter=()=>$('.audition code').textContent=time(ordered().reduce((s,c)=>s+c[1]-c[0],0))
function stop(){
 playing=false;cancelAnimationFrame(frame);sound.pause();cue.innerHTML=play;cue.hidden=false;listen.innerHTML=play+t('Play this edit','按顺序试听');phrases.forEach(b=>b.classList.remove('heard'));meter()
}
function speak(){
 const order=ordered()
 if(line>=order.length){stop();return}
 const [from,to]=order[line]
 arr('.phrase').forEach((el,i)=>el.classList.toggle('heard',i===line))
 sound.currentTime=from;sound.play().catch(e=>{if(e.name!=='AbortError')stop()})
 function tick(){if(!playing)return;if(sound.currentTime>=to-.016){line++;speak()}else frame=requestAnimationFrame(tick)}
 frame=requestAnimationFrame(tick)
}
function audition(){
 if(playing){stop();return}
 playing=true;line=0;cue.hidden=true;listen.innerHTML=pause+t('Stop','停止');speak()
}
listen.onclick=cue.onclick=audition
sound.onclick=audition
function reorder(el){
 stop()
 const foot=$('.audfoot')
 if(!el)phrases.forEach(b=>foot.before(b))
 else if(el===arr('.phrase')[0])foot.before(el)
 else arr('.phrase')[0].before(el)
 sound.currentTime=ordered()[0][0]
 arr('.phrase').forEach((b,i)=>b.querySelector('span').textContent=i?'↑':'↓')
}
phrases.forEach(b=>b.onclick=()=>reorder(b))
$('.undo').onclick=()=>reorder()
phrases[0].querySelector('span').textContent='↓'
meter()
document.addEventListener('play',e=>{if(e.target!==sound&&playing)stop();if(!e.target.closest('dialog'))arr('.bench video,.audition video').forEach(v=>{if(e.target!==v)v.pause()})},true)
new MutationObserver(()=>{if(dialog.open){stop();$('.bench video')?.pause()}}).observe(dialog,{attributes:true,attributeFilter:['open']})
$('#remix').after($('.extras a'))
const reading=$('#how>a')
reading.className='reading'
reading.id='research'
reading.outerHTML='<div class="research-row">'+reading.outerHTML+'<a href="'+resources.note+'sources/">'+resources.sources+' ↗</a></div>'
$('.bench').id='publish-loop'
$('#cases').insertAdjacentHTML('beforeend','<div class="case-records"><b>'+resources.cases+'</b>'+[
 ['AutoClip 1.5.0','autoclip-first-run'],['Jensen × Dwarkesh','jensen-dwarkesh'],['Tim × '+t('Luo Yonghao','罗永浩'),'tim-luoyonghao']
].map(([name,key])=>link([name+' ↗',home+'cases/'+key+'/'])).join('')+'</div>')

const stylesList=sampleStylesList
const sgBase=zh?'/templates/':'/en/templates/'
const sgEsc=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const sgCuratedIds=['depth_billboard','magazine_issue','podcast_dark','highlight_note','editorial_serif','streamer_pip','depth_zen','dialogue_turns','cinema_letterbox','bilingual_focus','clean_pill','blueprint_demo','the_record','after_hours','postmarked','depth_neon_glow','ink_loop','silver_frame','speed_reaction','vinyl_room']
const sgSeasonalRe=/(christmas|xmas|noel|new[_ -]?year|december|winter|holiday|santa|confetti|carol|eve_in_gold|gilded_eve|mulled_wine|solstice_tree|midnight_chimes|january_leaf|frosted_carol|evergreen_foil|snow_|christmas_|圣诞|新年|跨年|冬日|雪夜|节日)/i
const sgIsSeasonal=item=>{
 if(String(item.collection||'').toLowerCase()==='trending')return true
 const hay=[item.id,item.name?.zh,item.name?.en,item.desc?.zh,item.desc?.en,...(item.tags||[])].join(' ')
 return sgSeasonalRe.test(hay)
}
const sgPills=[
 {id:'featured',label:t('Featured','精选标杆'),fn:null},
 {id:'depth',label:t('3D Depth','3D 景深'),fn:item=>(item.tags||[]).includes('depth')||String(item.id||'').startsWith('depth_')},
 {id:'editorial',label:t('Editorial','杂志摄影'),fn:item=>['european_editorial','modern_luxury','swiss_international','essentials'].includes(item.collection)},
 {id:'knowledge',label:t('Knowledge','知识表达'),fn:item=>['knowledge','creator_tech','creator_business'].includes(item.collection)||item.category==='knowledge'},
 {id:'podcast',label:t('Podcast','播客访谈'),fn:item=>['creator_podcast','creator_interview'].includes(item.collection)||['podcast','interview'].includes(item.category)},
 {id:'gaming',label:t('Gaming','游戏直播'),fn:item=>item.collection==='creator_gaming'||item.category==='gaming'||(item.tags||[]).some(x=>x==='gaming'||x==='streamer')}
]
const sgFallback=[
 {id:'depth_billboard',name:{zh:'穿影巨幕',en:'Depth Titan'},poster_url:'/assets/folio/media/depth_billboard.jpg?v=102',preview_mp4_url:films.depth_billboard,collection:'creator_tech',category:'general',tags:['depth','3d']},
 {id:'magazine_issue',name:{zh:'封面特刊',en:'Cover Issue'},poster_url:'/assets/folio/media/magazine_issue.jpg?v=102',preview_mp4_url:films.magazine_issue,collection:'european_editorial',category:'general',tags:['editorial']},
 {id:'podcast_dark',name:{zh:'午夜电台',en:'Midnight FM'},poster_url:'/assets/folio/media/podcast_dark.jpg?v=102',preview_mp4_url:films.podcast_dark,collection:'creator_podcast',category:'podcast',tags:['podcast']},
 {id:'highlight_note',name:{zh:'荧光划重点',en:'Highlighter'},poster_url:'/assets/folio/media/highlight_note.jpg?v=102',preview_mp4_url:films.highlight_note,collection:'knowledge',category:'knowledge',tags:['knowledge']},
 {id:'editorial_serif',name:{zh:'画报诗行',en:'Atelier Serif'},poster_url:'/assets/folio/media/editorial_serif.jpg?v=102',preview_mp4_url:films.editorial_serif,collection:'european_editorial',category:'general',tags:['editorial']},
 {id:'streamer_pip',name:{zh:'画中画战局',en:'Clutch PiP'},poster_url:'/assets/folio/media/streamer_pip.jpg?v=102',preview_mp4_url:films.streamer_pip,collection:'creator_gaming',category:'gaming',tags:['gaming']},
 {id:'cinema_letterbox',name:{zh:'银幕留白',en:'Cinema 24'},poster_url:'/assets/folio/media/cinema_letterbox.jpg?v=102',preview_mp4_url:films.cinema_letterbox,collection:'documentary_cinema',category:'general',tags:['cinema']},
 {id:'bilingual_focus',name:{zh:'双语跟读',en:'Bilingual Focus'},poster_url:'/assets/folio/media/bilingual_focus.jpg?v=102',preview_mp4_url:films.bilingual_focus,collection:'knowledge',category:'knowledge',tags:['knowledge']},
 {id:'editorial_pairing',name:{zh:'手写情书',en:'Script & Serif'},poster_url:'/assets/folio/media/editorial_pairing.jpg?v=102',preview_mp4_url:films.editorial_pairing,collection:'european_editorial',category:'general',tags:['editorial']},
 {id:'streamer_split',name:{zh:'双屏高能',en:'Dual Arena'},poster_url:'/assets/folio/media/streamer_split.jpg?v=102',preview_mp4_url:films.streamer_split,collection:'creator_gaming',category:'gaming',tags:['gaming']}
]
const sgTitleHtml=t('Open-source video styles, growing weekly.','开源视频风格库，持续周更。')
const sgCtaHtml=t('Browse all styles','浏览全部风格')
$('#styles').insertAdjacentHTML('afterend',
 '<section class="sg-gallery" id="templates">'
 +'<div class="sg-head">'
 +'<div class="sg-head-copy"><h2 class="sg-title">'+sgTitleHtml+'</h2><p class="sg-sub">'+t('Hover any card to preview live motion. Verified on real footage.','悬停即看真实动效，全套通过普通口播实测。')+'</p></div>'
 +'<a class="sg-cta" href="'+sgBase+'"><span class="sg-cta-label">'+sgCtaHtml+'</span>'+arrow+'</a>'
 +'</div>'
 +'<div class="sg-pills" role="group" aria-label="'+t('Style collections','风格分类')+'">'
 +sgPills.map((p,i)=>'<button type="button" class="sg-pill" data-sg-pill="'+p.id+'" aria-pressed="'+(i===0?'true':'false')+'">'+p.label+'</button>').join('')
 +'</div>'
 +'<div class="sg-viewport"><div class="sg-rows" data-sg-rows></div></div>'
 +'</section>'
)
$('nav a[href="#styles"]').href='#templates'
let sgCatalog=sgFallback.slice(),sgActive='featured'
const sgPickItems=pillId=>{
 const evergreen=sgCatalog.filter(item=>item&&item.poster_url&&!sgIsSeasonal(item))
 if(pillId==='featured'){
  const byId=new Map(evergreen.map(x=>[x.id,x]))
  const picked=sgCuratedIds.map(id=>byId.get(id)).filter(Boolean)
  const seen=new Set(picked.map(x=>x.id))
  for(const item of evergreen){if(picked.length>=20)break;if(!seen.has(item.id)){picked.push(item);seen.add(item.id)}}
  return picked
 }
 const def=sgPills.find(p=>p.id===pillId)
 const matched=def&&def.fn?evergreen.filter(def.fn):evergreen
 return (matched.length?matched:evergreen).slice(0,20)
}
const sgPadRow=(list,minLen=10)=>{
 if(!list.length)return []
 const out=[]
 while(out.length<minLen)for(const item of list){out.push(item);if(out.length>=minLen)break}
 return out
}
const sgCardMarkup=item=>{
 const label=zh?(item.name?.zh||item.name?.en||item.id):(item.name?.en||item.name?.zh||item.id)
 const mp4=item.preview_mp4_url||''
 const webm=item.preview_webm_url||''
 return '<a class="sg-card" href="'+sgBase+encodeURIComponent(item.id)+'/" data-sg-mp4="'+sgEsc(mp4)+'" data-sg-webm="'+sgEsc(webm)+'">'
  +'<div class="sg-frame"><img loading="lazy" decoding="async" src="'+sgEsc(item.poster_url)+'" alt="'+sgEsc(label)+'"></div>'
  +'<span class="sg-name">'+sgEsc(label)+'</span>'
  +'</a>'
}
function sgRender(pillId){
 sgActive=pillId
 const container=$('#templates [data-sg-rows]')
 if(!container)return
 const items=sgPickItems(pillId)
 let rowA,rowB
 if(items.length>=12){
  rowA=items.filter((_,i)=>i%2===0)
  rowB=items.filter((_,i)=>i%2===1)
 }else{
  rowA=sgPadRow(items,10)
  const shift=Math.max(1,Math.floor(items.length/2))
  rowB=sgPadRow(items.slice(shift).concat(items.slice(0,shift)),10)
 }
 const buildRow=(list,cls)=>{
  const cards=list.map(sgCardMarkup).join('')
  return '<div class="sg-row '+cls+'"><div class="sg-track"><div class="sg-group">'+cards+'</div><div class="sg-group" data-clone="1" aria-hidden="true">'+cards+'</div></div></div>'
 }
 container.innerHTML=buildRow(rowA,'sg-row--a')+buildRow(rowB,'sg-row--b')
}
function sgStopCard(cardEl){
 if(!cardEl)return
 cardEl.classList.remove('is-playing')
 const v=cardEl.querySelector('video')
 if(v){v.pause();try{v.currentTime=0}catch{}}
}
function sgStartCard(cardEl){
 if(!cardEl)return
 const mp4=cardEl.dataset.sgMp4,webm=cardEl.dataset.sgWebm
 if(!mp4&&!webm)return
 let v=cardEl.querySelector('video')
 if(!v){
  v=document.createElement('video')
  v.muted=true;v.loop=true;v.playsInline=true;v.preload='none'
  v.addEventListener('error',()=>{
   if(webm&&v.dataset.fb!=='1'){v.dataset.fb='1';v.src=webm;v.load();v.play().catch(()=>{})}
  })
  v.addEventListener('playing',()=>{cardEl.classList.add('is-playing')})
  v.src=mp4||webm
  cardEl.querySelector('.sg-frame')?.append(v)
 }
 v.play().then(()=>{cardEl.classList.add('is-playing')}).catch(()=>{})
}
const sgSection=$('#templates')
if(sgSection){
 sgSection.addEventListener('click',e=>{
  const pill=e.target.closest('[data-sg-pill]')
  if(!pill)return
  sgSection.querySelectorAll('[data-sg-pill]').forEach(b=>b.setAttribute('aria-pressed',b===pill?'true':'false'))
  sgRender(pill.dataset.sgPill)
 })
 sgSection.addEventListener('mouseover',e=>{
  const cardEl=e.target.closest('.sg-card')
  if(!cardEl||cardEl.contains(e.relatedTarget))return
  sgStartCard(cardEl)
 })
 sgSection.addEventListener('mouseout',e=>{
  const cardEl=e.target.closest('.sg-card')
  if(!cardEl||cardEl.contains(e.relatedTarget))return
  sgStopCard(cardEl)
 })
 sgSection.addEventListener('focusin',e=>{const cardEl=e.target.closest('.sg-card');if(cardEl)sgStartCard(cardEl)})
 sgSection.addEventListener('focusout',e=>{const cardEl=e.target.closest('.sg-card');if(cardEl)sgStopCard(cardEl)})
 sgRender('featured')
 fetch('/data/templates-catalog.json',{credentials:'omit'}).then(r=>r.ok?r.json():null).then(d=>{
  const list=Array.isArray(d?.templates)?d.templates:[]
  if(!list.length)return
  sgCatalog=list
  sgRender(sgActive)
 }).catch(()=>{})
}
function template(i){
 const [k,name]=stylesList[i]
 openDialog('<div class="samplebook"><div class="redtab">AutoClip &nbsp; / &nbsp; '+t('Templates','模板')+' &nbsp; 0'+(i+1)+'</div><h3>'+name+'</h3><video controls autoplay muted playsinline loop src="'+films[k]+'"></video><div><button aria-label="Previous" data-template="'+((i+5)%6)+'">←</button><a href="'+home+'templates/'+k+'/" target="_blank" rel="noopener">'+name+' ↗</a><button aria-label="Next" data-template="'+((i+1)%6)+'">→</button></div></div>')
}
openSampleTemplate=template
document.addEventListener('click',e=>{const b=e.target.closest('[data-template]');if(b)template(+b.dataset.template)})
const wall=$('#cases .grid'),filters=$('#cases .filters'),filtersOrder=zh?[18,19,20,11,0,3,4,2,1,6,7,5,9,10,16,17,8]:[2,0,1,4,6,3,5,7,11,9,10,16,17,8]
let topic=-1,full=false
filters.insertAdjacentHTML('afterend','<div class="lookup"><input type="search" aria-label="Search" placeholder="'+t('Find a guest or show…','搜索嘉宾、节目…')+'"><select aria-label="Platform"><option value="">'+t('All platforms','全部平台')+'</option>'+[...new Set(kitOrder.map(id=>platform(cases[id])))].map(a=>'<option>'+a+'</option>').join('')+'</select></div>')
wall.insertAdjacentHTML('afterend','<button class="unfold btn"></button>')
const query=$('.lookup input'),format=$('.lookup select'),all=$('.unfold')
function find(){
 const matches=filtersOrder.filter(i=>{
  const c=cases[i]
  return (topic===-1||topic===(c.cat??2))&&(!format.value||format.value===platform(c))&&[c.name,c.source.channel,c.post.title,i===3||i===9||i===10?'Hot Ones':''].join(' ').toLowerCase().includes(query.value.toLowerCase().trim())
 })
 const more=topic===-1&&!format.value&&!query.value.trim()&&!full
 wall.innerHTML=matches.slice(0,more?8:matches.length).map(i=>'<article>'+card(i)+'<p>'+cases[i].source.channel+'</p><small>'+platform(cases[i])+' · '+time(cases[i].duration)+'</small></article>').join('')||'<button class="clearquery">'+t('No matches. Clear filters ↺','没有匹配的作品，清空筛选 ↺')+'</button>'
 all.hidden=matches.length<=8||topic!==-1||!!format.value||!!query.value.trim()
 all.innerHTML=full?t('Show less ↑','收起 ↑'):t('Show all '+matches.length+' kits','查看全部 '+matches.length+' 份发布包')+' '+plus
}
filters.onclick=e=>{const b=e.target.closest('[data-filter]');if(b){topic=+b.dataset.filter;full=false;find()}}
wall.onclick=e=>{if(e.target.matches('.clearquery')){format.value=query.value='';filters.firstElementChild.click()}}
query.oninput=format.onchange=find
all.onclick=()=>{full=!full;find();if(!full)filters.scrollIntoView({block:'center'})}
find()
$('#cases .more').insertAdjacentHTML('afterend','<a class="more sendwork" href="'+gh+'/discussions/new?category=show-and-tell">'+t('Share your work','分享你的作品')+' ↗</a>')
$('.extras').outerHTML='<section class="genres">'+[
['amy',t('Podcasts','访谈播客'),t('Keep the question with its answer.','留下完整的一问一答。'),'use-cases/podcast/'],
['keynote',t('Courses','课程讲解'),t('Give each idea its own short.','一条短片，讲清一个知识点。'),'use-cases/course/'],
['streamer_split',t('Game streams','游戏直播'),t('Find the play in a full replay.','从整场回放里找出精彩时刻。'),'features/game-streams/']].map(([k,n,d,u])=>'<a href="'+resources.website(u)+'"><img loading="lazy" src="/assets/folio/media/'+k+'.jpg?v=102" alt=""><span>'+n+' ↗<small>'+d+'</small></span></a>').join('')+'</section>'
$('#cases').after($('.genres'))
const records=testsData.map(r=>[r.video[t('en','zh')],r.route[t('en','zh')],Math.round(r.duration_sec/60),r.found,r.rendered,r.minutes,r.cost_cny.toFixed(2)])
$('#numbers').insertAdjacentHTML('beforeend','<details class="records"><summary>'+t('See all four test runs','展开四次实测记录')+plus+'</summary><div>'+table([t(['Program','Target','Source (min)','Picks','Shorts','Time (min)','Est. CNY'],['节目','目标','原片分钟','候选','成片','耗时分钟','估算费用 ¥']),...records])+'</div><p>'+t('Different pipeline versions and source material. Only the Jensen Huang run used creator captions. These runs are examples, and do not predict processing times for other videos.','素材和处理版本不同，四组中仅黄仁勋访谈使用作者字幕。以下数据仅供参考，实际处理耗时以本机为准。')+'</p></details>')
$('#compare').innerHTML='<div>'+head('Local rendering · MIT','本机渲染  /  MIT','What stays on <em>your Mac or PC?</em>','哪些留在<em>你的电脑？</em>')+'<a class="more" href="'+home+'guides/local-vs-cloud/">'+t('Compare local and cloud setups','对比本地和云端方案')+arrow+'</a></div><div>'+[
 [t('On your computer','在本机'),t('AutoClip edits and renders on your device. Use local transcription and a local model through Ollama or LM Studio to keep analysis on your machine.','AutoClip 在本地剪辑、渲染。选用本地转写和 Ollama 或 LM Studio 模型，可在本机完成分析。')],
 [t('With a cloud model','选择云模型时'),t('Text models receive transcripts and copy. Optional vision tools use sampled frames. Cloud transcription sends audio. Your provider may charge for usage.','文本分析会发送字幕和文案，视觉服务使用抽样画面，云转写会发送音频。服务商可能按量收费。')],
 [t('When you publish','确认发布时'),t('Export a kit to disk, or upload a finished video to a connected platform. Check visibility and scheduling for each account.','可以导出发布包到本地，也可以上传成片至已连接的平台。请逐个核对账号可见性与发布时间。')]].map(([a,b])=>'<div><b>'+a+'</b><p>'+b+'</p></div>').join('')+'</div>'
$('#compare').className='split'
$('#download').insertAdjacentHTML('beforeend','<p>'+t('For your first cut, try a captioned 10–30 minute interview and choose one platform.','第一次出片，建议选择一份带字幕的 10–30 分钟访谈，先试一个平台。')+'</p><a class="more" href="'+resources.website('guides/first-clips/')+'">'+t('Make your first short','第一次出片指南')+arrow+'</a>')
$('#faq>div').insertAdjacentHTML('beforeend','<a class="more" href="'+gh+'/issues">'+t('Known issues & feedback','已知问题与反馈')+arrow+'</a>')
$('.cols>div:nth-child(4)').insertAdjacentHTML('beforeend','<a href="https://autoclip.tv/llms.txt">llms.txt</a><a href="https://autoclip.tv/llms-full.txt">llms-full.txt</a>')
$('.cols>div:nth-child(3)').insertAdjacentHTML('beforeend','<a href="#compare">'+t('Privacy & data','隐私与数据')+'</a>')
$('.fine').insertAdjacentHTML('beforebegin','<div class="credit">'+t('Acknowledgements','致谢')+' &nbsp; <a href="https://signpath.io">SignPath.io</a> · <a href="https://signpath.org">SignPath Foundation</a></div>')
$('#faq>div').id='feedback'
$('.cta .main').id='cta-primary'
$('.cta .outline').id='cta-alt'
const aliases={oneclick:'how',clips:'cases',developers:'dev','style-cloner':'styles',benchmarks:'numbers',showcase:'cases','film-title':'film','film-label':'film','reel-label':'cases'}
function hash(){const key=location.hash.slice(1);if(key==='publish-loop'){stage(3);desk.scrollIntoView({block:'center'})};if(Object.hasOwn(aliases,key))document.getElementById(aliases[key]).scrollIntoView()}
window.addEventListener('hashchange',hash)
if(location.hash)document.fonts.ready.then(()=>{
 const anchor=document.getElementById(location.hash.slice(1))
 if(anchor)anchor.scrollIntoView({behavior:'instant'})
 hash()
})
$('a[href="#publish-loop"]').addEventListener('click',()=>stage(3))
arr('a[href^="https"]').forEach(a=>{if(!a.href.startsWith('https://autoclip.tv/')){a.target='_blank';a.rel='noopener'}})
})()

;
// identity
/* Shared site controls for Folio. */
;(()=>{
const icons={
 search:svg('<circle cx="10.3" cy="10.3" r="6.9"/><path d="m15.6 15.6 5.5 5.5"/>'),
 star:svg('<path d="M12 2.6l2.94 6.05 6.65.94-4.81 4.68 1.14 6.63L12 17.76 6.08 20.9l1.14-6.63-4.81-4.68 6.65-.94z"/>'),
 lock:svg('<rect x="5" y="10" width="14" height="11" rx="2.3"/><path d="M8 10V7a4 4 0 118 0v3M12 14v3"/>'),
 doc:svg('<path d="M4.5 2.5h10L20 8v13.5H4.5zM14 3v5h5M8 12h8M8 16h5"/>'),
 alg:svg('<path stroke-width="2.3" d="M21 20.5V11a9 9 0 10-2.8 6.5L12 11.7"/><path d="M12 6.6a5.3 5.3 0 015.3 5.1v1.7L10.7 7z" stroke="none" fill="currentColor"/>')
}
const navEnd=$('.navend'),cmd=/mac|iphone|ipad/i.test(navigator.platform)?'⌘ K':'Ctrl K'
const docsUrl=resources.doc('introduction')
const label=t('Search AutoClip','搜索 AutoClip')
navEnd.insertAdjacentHTML('afterbegin','<div class="nav-docsearch" id="ac-docsearch"><button class="findsite" aria-label="'+label+'" title="'+label+' · '+cmd+'" aria-haspopup="dialog" aria-keyshortcuts="Meta+k Control+k">'+icons.search+'<kbd>'+cmd+'</kbd></button></div>')
const stars='<span class="spelled">GitHub</span>'+icons.star+'<span data-stars>24.2k</span>'
for(const a of document.querySelectorAll('a.gh,.smallgit')){
 a.innerHTML=stars
 a.title=t('Stars on GitHub · Dec 15, 2026','GitHub 星标 · 2026 年 12 月 15 日')
 a.setAttribute('aria-label','AutoClip · GitHub · 24.2k stars')
}
if(location.origin==='https://autoclip.tv'){
 fetch('https://api.github.com/repos/zhouxiaoka/autoclip',{credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>r.ok?r.json():null).then(d=>{
 const n=d?.stargazers_count;if(!Number.isSafeInteger(n)||n<0)return
 document.querySelectorAll('[data-stars]').forEach(e=>{
 e.textContent=n>=1000?(n/1000).toFixed(1).replace(/\.0$/,'')+'k':String(n)
 e.parentElement.title=n.toLocaleString()+' GitHub stars'
 e.parentElement.setAttribute('aria-label',e.parentElement.title)
 })
 }).catch(()=>{})
}
$('.smallgit').insertAdjacentHTML('beforebegin','<a class="navdocs" target="_blank" rel="noopener" href="'+docsUrl+'">'+t('Docs','文档')+' ↗</a>')
$('.cols>div:nth-child(3) b').insertAdjacentHTML('afterend','<a href="'+docsUrl+'" target="_blank" rel="noopener">'+t('Documentation','使用文档')+' ↗</a>')

// Print the name at the width of the paper, using the same type as the masthead.
const word='<a href="#top" class="footer-mark" aria-label="AutoClip · '+t('Back to top','回到顶部')+'"><svg class="footer-wordmark" viewBox="0 0 512 126" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><text x="0" y="99" fill="currentColor">AutoClip</text></svg><span class="imprint"></span></a>'
$('footer').insertAdjacentHTML('beforeend',word)
$('.imprint').innerHTML=$('.pocket .seal').innerHTML.replaceAll('stampcircle','folio-circle').replaceAll('rough','folio-ink').replaceAll('tide','folio-wave')
function fit(){
 const a=$('.footer-wordmark text').getBBox()
 if(a.width>0)$('.footer-wordmark').setAttribute('viewBox',[a.x-2,a.y-1,a.width+4,a.height+2].join(' '))
}
fit();document.fonts.ready.then(fit)
$('.footer-mark').onclick=e=>{e.preventDefault();window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});history.replaceState(null,'',location.href.split('#')[0]+'#top');$('.logo').focus({preventScroll:true})}
const privacy=t('Analytics preferences','统计偏好'),view=t('Analytics details','数据说明')
const consentKey='autoclip.website.analytics.consent'
const blocked=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1'
let pref=null
try{pref=localStorage.getItem(consentKey)}catch{}
const detail='https://autoclip.tv/analytics/'+(zh?'':'#english')
$('.fine .logo').outerHTML='<button class="manage" data-prefs>'+icons.lock+' '+privacy+'</button>'
const analytics=$('.cols a[href="https://autoclip.tv/analytics/"]')
if(analytics){analytics.textContent=view;analytics.href=detail}
const slip=document.createElement('aside')
slip.id='folio-consent'
slip.className='choice-slip'
slip.setAttribute('aria-label',privacy)
slip.innerHTML='<div class="slip-copy">'+icons.lock+'<p>'+t('Allow anonymous site analytics via PostHog? No session recording.','允许通过 PostHog 匿名统计访问情况吗？不会录屏。')+'</p></div><div class="choice-actions"><button data-prefs>'+t('Manage preferences','管理偏好')+'</button><button data-consent="no">'+t('Decline','拒绝')+'</button><button data-consent="yes">'+t('Allow','允许')+'</button></div>'
document.body.append(slip)
function refresh(){
 slip.hidden=blocked||pref==='yes'||pref==='no'
 $('.fine .manage').title=blocked?t('Tracking blocked','浏览器已禁止跟踪'):pref==='yes'?t('Allowed','已允许'):pref==='no'?t('Disabled','已关闭'):privacy
}
refresh()
if(!slip.hidden)root.classList.add("firstLook")
function settings(){
 const status=blocked?t('Your browser has requested no tracking.','你的浏览器已要求不跟踪。'):pref==='yes'?t('Allowed','已允许'):pref==='no'?t('Off','已关闭'):t('Awaiting your choice','待选择')
 openDialog('<div class="consent-body"><div class="catalogtitle">'+icons.lock+' AutoClip &nbsp; / &nbsp; '+t('Privacy','隐私')+'</div><div class="consent-text"><h2>'+t('Site analytics','访问统计')+'</h2><p>'+t('Help us understand page visits, download clicks, demo plays and sponsor clicks. The website uses PostHog for anonymous statistics. It does not record your screen.','官网通过 PostHog 匿名统计页面访问、下载点击、案例播放和赞助链接点击，不录屏。')+'</p><div class="setting-status">'+status+'</div><p class="preview-note"><a href="'+detail+'" target="_blank" rel="noopener">'+view+' ↗</a></p><div class="choice-actions">'+(blocked?'<button data-dismiss>'+t('Done','完成')+'</button>':'<button data-consent="no">'+(pref==='yes'?t('Disable analytics','关闭统计'):t('Decline','拒绝'))+'</button><button data-consent="yes">'+t('Allow','允许')+'</button>')+'</div></div></div>')
 dialog.setAttribute('aria-label',privacy)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.matches('[data-prefs]'))settings()
 if(b.matches('[data-dismiss]'))dialog.close()
 if(!blocked&&b.matches('[data-consent]')){
 pref=b.dataset.consent
 window.AutoClipAnalytics?.setConsent(pref==='yes')
 if(dialog.open)dialog.close()
 refresh()
 }
})
window.addEventListener('storage',e=>{if(e.key===consentKey||e.key===null){pref=e.newValue;refresh()}})
dialog.addEventListener('close',()=>{if(!dialog.open)dialog.removeAttribute('aria-label')})

// Offline index uses the same headings, show names and links as the page.
const index=[]
function entry(title,group,terms,action,img){
 index.push({title,group,terms,action,img,all:[title,group,terms].join(' ').toLowerCase()})
}
const pages=t('On this page','本页'),showcase=t('Publish kit','发布包'),guide=t('Guides','指南')
;[
 ['#how','From source to series','剪辑工作流','workflow import youtube processing link steps 一键 导入 链接'],
 ['#remix','Edit by sentence','逐句重剪','1.8.2 remix transcript cut edit reordering 逐句剪辑 字幕'],
 ['#styles','Style Cloner','风格克隆','style look reference cloning 字体 参考'],
 ['#templates','Template gallery','模板广场','presets templates styles captions 模板 风格'],
 ['#download','Download AutoClip','下载 AutoClip','install macOS windows desktop app 下载 安装'],
 ['#double','One conversation, two stories','一场对谈，两条故事','good hang poehler garfield 同源 案例'],
 ['#cases','The clip collection','成片案例库','showcase examples publish kits 案例 视频'],
 ['#dev','Developer tools','开发者工具','api cli mcp claude docker github open source 开源'],
 ['#numbers','Speed and cost','速度与成本','benchmarks pricing test 费用 实测 价格'],
 ['#compare','Local and cloud models','本地和云端模型','model privacy ollama cost AI 隐私 云模型'],
 ['#faq','Common questions','常见问题','FAQ support issues 帮助'],
 ['#film','Watch the launch video','播放宣传片','tour see it in action demo promo launch film video 产品演示 发布视频'],
 ['#publish-loop','Export or schedule','导出或安排发布','publish posting 排期 投稿']
].forEach(([u,en,cn,words])=>{
 const heading=u==='#film'?t('Watch the launch video','播放宣传片'):document.querySelector(u+' h2')?.textContent.trim()
 const title=document.documentElement.classList.contains('localized')&&heading?heading:t(en,cn)
 entry(title,pages,[words,en,cn].join(' '),u)
})
entry(t('Quickstart','快速上手'),guide,'first clip setup 安装 快速教程',resources.website('guides/first-clips/'))
entry(t('Game streams','游戏直播'),guide,'obs gaming stream highlights 游戏 直播',home+'features/game-streams/')
entry(t('AutoClip documentation','AutoClip 使用文档'),guide,'docs manual 文档 使用',docsUrl)
entry(t('Publishing guide','投稿指南'),guide,'publish schedule tutorial 发布 排期',resources.publish)
entry(resources.research+' · '+$('#research h3').textContent,guide,'research note 158 views 研究 笔记 播放量 blog 博客',resources.note)
entry(resources.research+' · '+resources.sources,guide,'sources evidence research 158 数据 样本 来源',resources.note+'sources/')
for(const [slug,title] of Object.entries(resources.titles)){
 if(slug!=='introduction')entry(title,t('Docs','文档'),['docs 文档',slug,resources.english[slug]].join(' '),resources.doc(slug))
}
for(const a of document.querySelectorAll('.cols a,.case-records a')){
 if(!a.href.startsWith('https:')||index.some(r=>r.action===a.href))continue
 entry(a.textContent.trim(),guide,new URL(a.href).pathname.replace(/[-/]/g,' '),a.href)
}
entry(privacy,t('Privacy','隐私'),'posthog consent cookies tracking 统计 偏好','settings')
for(const id of cardOrder){
 const c=cases[id],key=c.key==='lauren'?'lauren-en':c.key
 const show=c.source?.channel||t('Original vs. short','原片与成片')
 entry(c.name,c.trial?show:showcase+' · '+show,[c.post?.title,c.platform,c.key,id===14?'土豆姐 lauren tan':id===15?'马斯克 elon musk':id===12?'杨紫琼':id===11?'加菲尔德':'',c.source?.channel==='First We Feast'?'hot ones':''].join(' '),id,'/assets/folio/media/'+key+'.jpg')
}
sampleStylesList.forEach(([k,name],i)=>entry(name,t('Template','模板'),'template 样式 模板 '+k,'template'+i,'/assets/folio/media/'+k+'.jpg?v=102'))
let chosen=0,hits=[],box
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function select(i){
 if(!hits.length)return
 chosen=(i+hits.length)%hits.length
 const opts=dialog.querySelectorAll('[role=option]')
 opts.forEach((b,n)=>b.setAttribute('aria-selected',n===chosen))
 box.setAttribute('aria-activedescendant','finder-'+chosen)
 opts[chosen]?.scrollIntoView({block:'nearest',behavior:'instant'})
}
function results(){
 const val=box.value.trim().toLowerCase()
 const tokens=val.split(/\s+/)
 hits=val?index.filter(r=>tokens.every(k=>r.all.includes(k))).sort((a,b)=>Number(b.title.toLowerCase().includes(val))-Number(a.title.toLowerCase().includes(val))):index.slice(0,5)
 $('.finder-group').textContent=val?(zh?hits.length+' 条结果':hits.length+' '+(hits.length===1?'result':'results')):t('Quick links','常用入口')
 $('.finder-list').innerHTML=hits.map(({title,group,action,img},i)=>{
 const duration=action==='#film'?' · <span data-film-duration>'+launchDuration()+'</span>':''
 const meta=typeof action==='number'&&cases[action]?.post?cases[action].post.title:group
 return '<button tabindex="-1" role="option" id="finder-'+i+'" data-hit="'+i+'">'+(img?'<img src="'+img+'" alt="">':icons.doc)+'<span><b>'+esc(title)+duration+'</b><small>'+esc(meta)+'</small></span><i>'+(/^https/.test(action)?'↗':'↵')+'</i></button>'
 }).join('')||'<p>'+t('No local results. Try a guest, a feature or the documentation.','未找到本地结果。可搜索嘉宾、功能或查阅在线文档。')+'</p>'
 $('.finder-list').scrollTop=0
 box.removeAttribute('aria-activedescendant');select(0)
}
function activate(i){
 const a=hits[i]?.action
 if(a===undefined)return
 if(typeof a==='number'){dialog.removeAttribute('aria-label');kit(a);return}
 if(a==='settings'){settings();return}
 if(a==='#film'){showLaunchFilm();return}
 if(a.startsWith('template')){dialog.removeAttribute('aria-label');openSampleTemplate(+a.slice(8));return}
 if(a.startsWith('https')){window.open(a,'_blank','noopener');return}
 dialog.close()
 if(a==='#publish-loop')$('a[href="#publish-loop"]').click()
 else document.querySelector(a)?.scrollIntoView({block:'start'})
}
function search(){
 if(dialog.open||document.querySelector('.DocSearch-Modal'))return
 $('nav').classList.remove('open')
 openDialog('<div class="finder"><div class="finderbar">'+icons.search+'<input type="search" autocomplete="off" spellcheck="false" role="combobox" aria-autocomplete="list" aria-controls="find-list" aria-expanded="true" aria-label="'+label+'" placeholder="'+t('Search AutoClip…','搜索功能、嘉宾、模板…')+'"></div><div class="finder-group" aria-live="polite"></div><div class="finder-list" id="find-list" role="listbox"></div><div class="finder-foot"><span>'+t('↑ ↓ Select &nbsp; ↵ Open','↑ ↓ 选择 &nbsp; ↵ 打开')+'</span><button class="online-search">'+icons.alg+t('Search online with Algolia','使用 Algolia 在线搜索')+' ↗</button></div><div class="find-status" aria-live="polite" hidden></div></div>')
 dialog.setAttribute('aria-label',label)
 box=$('.finderbar input');box.focus({preventScroll:true})
 box.oninput=results
 box.onkeydown=e=>{
 if(e.isComposing)return
 if(e.key==='Escape'){e.preventDefault();dialog.close();return}
 if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();select(chosen+(e.key==='ArrowUp'?-1:1))}
 if(e.key==='Enter'){e.preventDefault();activate(chosen)}
 }
 $('.finder-list').onclick=e=>{const b=e.target.closest('[data-hit]');if(b)activate(+b.dataset.hit)}
 $('.online-search').onclick=online
 results()
}
$('.findsite').onclick=search
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.defaultPrevented||document.querySelector('.DocSearch-Modal,.languages'))return
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'||e.key==='/'&&!e.target.closest('input,textarea,[contenteditable]')){
 e.preventDefault();e.stopImmediatePropagation()
 if($('.finder'))dialog.close()
 else search()
 }
},true)


// The same public browser search configuration as the homepage. Load only on explicit request.
// Local text is never copied into the online query.
let connecting
function loadSearch(){
 return new Promise((resolve,reject)=>{
 const slot=document.createElement('div')
 slot.id='online-docsearch'
 slot.hidden=true
 document.body.append(slot)
 const css=document.createElement('link');css.rel='stylesheet';css.href='https://cdn.jsdelivr.net/npm/@docsearch/css@3';css.referrerPolicy='no-referrer'
 const lib=document.createElement('script');lib.src='https://cdn.jsdelivr.net/npm/@docsearch/js@3';lib.referrerPolicy='no-referrer';lib.async=true
 const timer=setTimeout(()=>reject(new Error('timeout')),9500)
 let styled=false,loaded=false
 function mount(){
 if(!styled||!loaded)return
 const fn=typeof window.docsearch==='function'?window.docsearch:window.docsearch?.default
 if(!fn)return reject(new Error('library'))
 try{
 fn({container:'#online-docsearch',appId:'R1ICT774WM',indexName:'AutoClip',apiKey:'89d2748e3295b37a518acd46304335e3',insights:false,disableUserPersonalization:true})
 const button=slot.querySelector('button')
 if(!button)return reject(new Error('button'))
 clearTimeout(timer);resolve(button)
 }catch(e){reject(e)}
 }
 css.onload=()=>{styled=true;mount()};lib.onload=()=>{loaded=true;mount()}
 css.onerror=lib.onerror=()=>{clearTimeout(timer);reject(new Error('offline'))}
 document.head.append(css,lib)
 })
}
async function online(){
 const status=$('.find-status'),el=$('.online-search')
 status.hidden=false;status.textContent=t('Connecting to Algolia…','正在连接 Algolia…');el.disabled=true
 try{
 const btn=await(connecting??=loadSearch())
 if(!status.isConnected||!dialog.open)return
 dialog.close();btn.click()
 }catch{
 connecting=null;$('#online-docsearch')?.remove()
 el.disabled=false
 status.innerHTML=t('Online search unavailable. Try local search or ','在线搜索暂不可用。请使用本地搜索或')+'<a rel="noopener" target="_blank" href="'+docsUrl+'">'+t('open the docs','打开文档')+' ↗</a>'
 }
}
})()

;
// reveal
// The paper only yields after the browser has reached the real end of the page.
;(()=>{
 const sheet=$('main'),foot=$('footer'),mark=$('.footer-mark')
 foot.id='colophon'
 const reel=document.createElement('div')
 reel.className='underprint'
 reel.setAttribute('aria-hidden','true')
 const pictures=['reveal-06-clips','reveal-03-scissors','reveal-01-camera','filmstrip-band']
 const imprint=$('.imprint').innerHTML.replaceAll('folio-','mail-')
 const wire=$('.pocket .clipwire').outerHTML.replaceAll('metal','mail-metal').replace('id="wire"','id="mail-wire"').replaceAll('#wire','#mail-wire').replace('class="clipwire"','class="wire"')
 reel.innerHTML=pictures.map(s=>'<div class="scene"><img decoding="async" data-src="'+("/assets/art/")+s+'.webp" alt=""></div>').join('')+
 '<div class="scene envelope"><div class="mail">16:9 → 9:16 &nbsp; &nbsp; &nbsp; <b></b><em>AC — 001</em>'+wire+'</div><div class="imprint">'+imprint+'</div><div class="stripe"></div></div>'
 sheet.before(reel)
 const frames=[...reel.children]
 let ready=false
 function load(){
  if(ready)return
  ready=true
  for(const pic of reel.querySelectorAll('img'))pic.src=pic.dataset.src
 }
 const ob=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){load();ob.disconnect()}},{rootMargin:'800px'})
 ob.observe(foot)
 if(location.hash==='#colophon')document.fonts.ready.then(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}))
 let distance=0,y=0,speed=0,target=0,timer=0,slide=-1,anim=0,last=0,next=0,contact=null,drag=null,suppress=false
 const end=()=>window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-2
 const allowed=()=>!dialog.open&&!document.querySelector('.DocSearch-Modal')&&!reduced.matches&&!document.hidden
 function advance(now){
  const candidate=(slide+1)%frames.length
  if(slide>=0)frames[slide].classList.remove('active')
  slide=candidate
  frames[slide].classList.add('active')
  next=now+1020
 }
 function reset(){
  distance=target=timer=0
 }
 function clear(){
  reset()
  if(anim)cancelAnimationFrame(anim)
  anim=last=speed=y=0
  sheet.style.transform=''
  reel.style.visibility='hidden'
  contact=drag=null
 }
 function step(now){
  anim=0
  if(!allowed()||!end()){clear();return}
  const dt=Math.min(.036,Math.max(.002,(now-last)/1000));last=now
  if(timer&&now>=timer)reset()
  if(target>0&&now>=next)advance(now)
  const rounds=Math.ceil(dt/.007),h=dt/rounds
  for(let i=0;i<rounds;i++){
   speed+=((target-y)*355-speed*33)*h
   y+=speed*h
  }
  y=clamp(y,0,reel.offsetHeight)
  if(target===0&&y<.25&&Math.abs(speed)<6){clear();return}
  sheet.style.transform='translate3d(0,'+(-y).toFixed(2)+'px,0)'
  anim=requestAnimationFrame(step)
 }
 function pull(delta,delay){
  if(!end()||!allowed())return
  if(!anim){
   if(delta<=0)return
   load()
   last=performance.now()
   advance(last)
   reel.style.visibility='visible'
   anim=requestAnimationFrame(step)
  }
  distance=clamp(distance+delta,0,1400)
  if(!distance){reset();return}
  const height=reel.offsetHeight
  target=height*(1-Math.exp(-distance/(height*.85)))
  timer=delay?performance.now()+delay:0
 }
 // Native scrolling and reverse scrolling are never cancelled.
 window.addEventListener('wheel',e=>{
  if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.target.closest?.('dialog,.choice-slip,.DocSearch-Container'))return
  const d=e.deltaY*(e.deltaMode===1?19:e.deltaMode===2?innerHeight:1)
  if(d<0){reset();return}
  if(end())pull(d*1.65,1480)
 },{passive:true})
 window.addEventListener('touchstart',e=>{
  if(e.touches.length!==1||!allowed()||e.target.closest('dialog,.choice-slip,.DocSearch-Container')){contact=null;return}
  contact=e.touches[0].clientY
 },{passive:true})
 window.addEventListener('touchmove',e=>{
  if(contact==null||e.touches.length!==1)return
  const now=e.touches[0].clientY
  if(end())pull((contact-now)*2.3,0)
  contact=now
 },{passive:true})
 for(const k of ['touchend','touchcancel'])window.addEventListener(k,()=>{if(contact!==null&&distance)timer=performance.now()+390;contact=null},{passive:true})
 mark.addEventListener('pointerdown',e=>{
  suppress=false
  if(e.pointerType==='touch'||e.button!==0||!end()||!allowed())return
  drag={y:e.clientY,id:e.pointerId}
  mark.setPointerCapture(e.pointerId)
 })
 mark.ondragstart=()=>false
 mark.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  if(!suppress&&Math.abs(drag.y-e.clientY)<6)return
  suppress=true;pull((drag.y-e.clientY)*2.5,0);drag.y=e.clientY
 })
 function up(){if(drag&&distance)timer=performance.now()+390;drag=null}
 mark.addEventListener('pointerup',up)
 mark.addEventListener('lostpointercapture',up)
 mark.addEventListener('click',e=>{if(e.detail&&suppress){e.stopImmediatePropagation();e.preventDefault();suppress=false}},true)
 window.addEventListener('keydown',e=>{
  if(!end()||!allowed()||e.defaultPrevented||e.target.closest('input,textarea,select,button,[contenteditable]'))return
  if(['ArrowDown','PageDown'].includes(e.key))pull(430,1460)
  if(e.key==='Escape')reset()
 })
 document.addEventListener('visibilitychange',clear)
 window.addEventListener('blur',clear)
 reduced.addEventListener?.('change',clear)
})()


;
// languages
(()=>{
const {label,locale,names,select,languageTag}=Languages
const languageButton=$('.lang')

languageButton.title=names.get(locale)
const clean=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
const displayNames=tag=>{try{return new Intl.DisplayNames([tag],{type:'language'})}catch{return {of:s=>s}}}
const local=displayNames(languageTag),english=displayNames('en'),zhNames=displayNames('zh')
const options=[...names].map(([id,native])=>{
 const lookup=({zh:'zh-Hans','zh-TW':'zh-Hant',pt:'pt-BR'})[id]||id
 const keywords=[native,id,lookup,local.of(lookup),english.of(lookup),zhNames.of(lookup),id==='zh-TW'?'traditional chinese 繁体中文 台湾 台灣 zh-hk':id==='zh'?'simplified chinese zh-cn 简中':id==='fa'?'farsi fa-ir':id==='pt'?'br brasil portuguese brazil':''].join(' ')
 return {id,native,lookup,match:clean(keywords)}
})
function choose(){
 if(dialog.open)return
 $('nav').classList.remove('open')
 const find=t('Search AutoClip','搜索').replace('AutoClip','').trim()
 openDialog('<div class="languages"><div class="language-top"><h2>'+label+'</h2><span dir="ltr">'+names.size+'</span></div><div class="lang-filter">'+svg('<circle cx="10.3" cy="10.3" r="6.9"/><path d="m15.6 15.6 5.5 5.5"/>')+'<input type="search" dir="auto" autocomplete="off" spellcheck="false" aria-label="'+find+'" placeholder="'+find+'…"></div><div class="lang-list" role="group" aria-label="'+label+'"></div><div class="lang-none" hidden>0 / '+names.size+'</div></div>')
 dialog.setAttribute('aria-label',label)
 languageButton.setAttribute('aria-expanded','true')
 dialog.addEventListener('close',()=>languageButton.setAttribute('aria-expanded','false'),{once:true})
 const list=$('.lang-list'),input=$('.lang-filter input')
 list.innerHTML=options.map(({id,native,lookup})=>'<button class="lang-option" lang="'+lookup+'" data-locale-option="'+id+'" aria-pressed="'+(id===locale)+'"><span dir="auto">'+native+'</span>'+(id===locale?svg('<path d="M4 12l5 5L20 6"/>'):'<small dir="ltr">'+id.toUpperCase()+'</small>')+'</button>').join('')
 const rows=[...list.children],visible=()=>rows.filter(b=>!b.hidden)
 list.onclick=e=>{const b=e.target.closest('button');if(b)select(b.dataset.localeOption)}
 input.oninput=()=>{
  const value=clean(input.value)
  rows.forEach((row,i)=>row.hidden=!value.split(/\s+/).every(q=>options[i].match.includes(q)))
  $('.lang-none').hidden=!!visible().length
  list.scrollTop=0
 }
 $('.languages').onkeydown=e=>{
  if(e.isComposing)return
  const choices=visible(),at=choices.indexOf(document.activeElement)
  if(!choices.length)return
  if(e.key==='Enter'&&at<0){e.preventDefault();(choices.find(b=>b.dataset.localeOption.toLowerCase()===clean(input.value))||choices[0]).click();return}
  if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
  if(at<0&&e.key!=='ArrowDown'&&e.key!=='ArrowUp')return
  const cols=getComputedStyle(list).gridTemplateColumns.split(' ').length
  const right=Languages.direction==='rtl'?-1:1
  const next={ArrowDown:at<0?0:at+cols,ArrowUp:at<0?choices.length-1:at-cols,ArrowLeft:at-right,ArrowRight:at+right,Home:0,End:choices.length-1}
  e.preventDefault()
  if(next[e.key]<0)input.focus()
  else choices[Math.min(next[e.key],choices.length-1)].focus()
 }
 input.focus({preventScroll:true})
 list.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'})
}
languageButton.onclick=choose
const altLang=!['en','zh','zh-TW'].includes(locale)
function measure(){
 const h=$('.intro h1')

 const fit=(el,max,safe)=>{
  el.style.fontSize=''
  const start=parseFloat(getComputedStyle(el).fontSize)
  if(el.scrollWidth>max){el.style.fontSize=Math.max(safe,Math.floor(start*(max-4)/el.scrollWidth))+'px'}
 }
 if(altLang)fit(h,h.parentElement.clientWidth,28)
 const head=$('#top')
 head.classList.remove('compact-nav')
 if(innerWidth>950 && head.scrollWidth>head.clientWidth+2)head.classList.add('compact-nav')
}
measure()
document.fonts.ready.then(measure)
window.addEventListener('resize',measure)
if(location.hash==='#languages'){
 history.replaceState(null,'',location.href.split('#')[0])
 choose()
}
})()


;
 html.dataset.folio='ready'
 } catch(error) {
  body.replaceChildren(...old)
  body.className=previous
  html.classList.remove('H','east','localized','firstLook')
  delete html.dataset.locale
  delete html.dataset.group
  html.lang=originalLang
  html.dir='ltr'
  existing.forEach(el=>el.disabled=false)
  skin.media='not all'
  console.error('AutoClip homepage enhancement failed',error)
 }
 }
})()
