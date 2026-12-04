/* Footer copy for every page. Links live in each page's HTML (crawlable); labels come from here. */
(()=>{'use strict';
const C={
 zh:{tag:'一个链接，一键出片。开源、免费、在你的电脑上运行。',
  'h.product':'产品','h.uses':'使用场景','h.res':'资源','h.dev':'开发者','h.comm':'社区',
  oneclick:'一键出片',cases:'案例库',numbers:'速度与成本',download:'下载',releases:'版本发布',changelog:'更新日志',
  podcast:'访谈播客',course:'课程讲解',game:'游戏高光',stylecloner:'AI 风格克隆 · 1.6.4',gamestreams:'游戏直播切片 · 1.6',publish:'发布到各平台',cover:'自动封面',
  first:'首次出片教程',shortsGuide:'播客剪成 Shorts',choice:'本地与云端怎么选',blog:'博客',install:'安装与首次出片',guide:'发布教程',models:'模型配置',faq:'常见问题',llms:'给 AI 的说明',privacy:'隐私政策',
  github:'GitHub',cli:'CLI / MCP',docker:'Docker 部署',skill:'Agent skill',contrib:'贡献指南',license:'MIT 许可',
  discuss:'讨论区',submit:'投稿成片',issue:'反馈问题',known:'已知问题',contact:'联系合作',copy:'© 2025–2026 AutoClip · MIT 许可'},
 en:{tag:'One link, one click. Open source, free, and it runs on your computer.',
  'h.product':'Product','h.uses':'Use cases','h.res':'Resources','h.dev':'Developers','h.comm':'Community',
  oneclick:'One-click clips',cases:'Case library',numbers:'Speed & cost',download:'Download',releases:'Releases',changelog:'Changelog',
  podcast:'Interviews & podcasts',course:'Courses',game:'Gaming highlights',stylecloner:'AI Style Cloner · 1.6.4',gamestreams:'Game streams · 1.6',publish:'Publish everywhere',cover:'Auto cover',
  first:'First clips',shortsGuide:'Podcast to Shorts',choice:'Local vs cloud',blog:'Blog',install:'Install & first clip',guide:'Publish guide',models:'Model setup',faq:'FAQ',llms:'For AI systems',privacy:'Privacy',
  github:'GitHub',cli:'CLI / MCP',docker:'Docker',skill:'Agent skill',contrib:'Contributing',license:'MIT License',
  discuss:'Discussions',submit:'Share your clips',issue:'Report a bug',known:'Known issues',contact:'Contact',copy:'© 2025–2026 AutoClip · MIT License'},
 ja:{"tag":"リンク1つ、ワンクリック。オープンソース、無料、あなたのPCで動作。","h.product":"プロダクト","h.uses":"活用シーン","h.res":"リソース","h.dev":"開発者向け","h.comm":"コミュニティ","oneclick":"ワンクリック切り抜き","cases":"事例ライブラリ","numbers":"速度とコスト","download":"ダウンロード","releases":"リリース一覧","changelog":"更新履歴","podcast":"インタビュー・ポッドキャスト","course":"講座・レクチャー","game":"ゲームハイライト","stylecloner":"AIスタイルクローン · 1.6.4","gamestreams":"ゲーム配信 · 1.6","publish":"マルチプラットフォーム投稿","cover":"自動カバー生成","first":"最初の切り抜き","shortsGuide":"ポッドキャストをShortsへ","choice":"ローカル vs クラウド","blog":"ブログ","install":"導入と初めての切り抜き","guide":"投稿ガイド","models":"モデル設定","faq":"FAQ","llms":"AIシステム向け","privacy":"プライバシー","github":"GitHub","cli":"CLI / MCP","docker":"Docker","skill":"エージェントスキル","contrib":"コントリビュート","license":"MIT ライセンス","discuss":"ディスカッション","submit":"作品を共有","issue":"バグを報告","known":"既知の問題","contact":"お問い合わせ","copy":"© 2025–2026 AutoClip · MIT License"},
 ko:{"tag":"링크 하나, 클릭 한 번. 오픈 소스, 무료, 내 컴퓨터에서 바로 실행.","h.product":"제품","h.uses":"활용 사례","h.res":"리소스","h.dev":"개발자","h.comm":"커뮤니티","oneclick":"원클릭 클립","cases":"사례 라이브러리","numbers":"속도와 비용","download":"다운로드","releases":"릴리스","changelog":"변경 기록","podcast":"인터뷰 및 팟캐스트","course":"강의","game":"게임 하이라이트","stylecloner":"AI 스타일 클로너 · 1.6.4","gamestreams":"게임 방송 · 1.6","publish":"멀티 플랫폼 게시","cover":"자동 커버 생성","first":"첫 클립 만들기","shortsGuide":"팟캐스트를 쇼츠로","choice":"로컬 vs 클라우드","blog":"블로그","install":"설치 및 첫 클립","guide":"게시 가이드","models":"모델 설정","faq":"FAQ","llms":"AI 시스템용 안내","privacy":"개인정보 보호","github":"GitHub","cli":"CLI / MCP","docker":"Docker","skill":"에이전트 스킬","contrib":"기여 안내","license":"MIT 라이선스","discuss":"토론","submit":"클립 공유하기","issue":"버그 제보","known":"알려진 문제","contact":"문의하기","copy":"© 2025–2026 AutoClip · MIT 라이선스"},
 es:{"tag":"Un enlace, un clic. Código abierto, gratis y se ejecuta en tu ordenador.","h.product":"Producto","h.uses":"Casos de uso","h.res":"Recursos","h.dev":"Desarrolladores","h.comm":"Comunidad","oneclick":"Clips en un clic","cases":"Biblioteca de casos","numbers":"Velocidad y coste","download":"Descargar","releases":"Versiones","changelog":"Registro de cambios","podcast":"Entrevistas y pódcast","course":"Cursos","game":"Mejores jugadas","stylecloner":"AI Style Cloner · 1.6.4","gamestreams":"Streams de videojuegos · 1.6","publish":"Publicar en todas partes","cover":"Portada automática","first":"Primeros clips","shortsGuide":"De pódcast a Shorts","choice":"Local vs. nube","blog":"Blog","install":"Instalación y primer clip","guide":"Guía de publicación","models":"Configuración de modelos","faq":"FAQ","llms":"Para sistemas de IA","privacy":"Privacidad","github":"GitHub","cli":"CLI / MCP","docker":"Docker","skill":"Skill para agentes","contrib":"Cómo contribuir","license":"Licencia MIT","discuss":"Debates","submit":"Comparte tus clips","issue":"Informar de un error","known":"Problemas conocidos","contact":"Contacto","copy":"© 2025–2026 AutoClip · Licencia MIT"},
 pt:{"tag":"Um link, um clique. Código aberto, grátis e roda no seu computador.","h.product":"Produto","h.uses":"Casos de uso","h.res":"Recursos","h.dev":"Desenvolvedores","h.comm":"Comunidade","oneclick":"Cortes em um clique","cases":"Biblioteca de casos","numbers":"Velocidade e custo","download":"Download","releases":"Versões","changelog":"Registro de alterações","podcast":"Entrevistas e podcasts","course":"Cursos","game":"Melhores momentos de jogos","stylecloner":"Clonador de Estilo IA · 1.6.4","gamestreams":"Lives de jogos · 1.6","publish":"Publique em todo lugar","cover":"Capa automática","first":"Primeiros cortes","shortsGuide":"De podcast para Shorts","choice":"Local vs. nuvem","blog":"Blog","install":"Instalação e primeiro corte","guide":"Guia de publicação","models":"Configuração de modelos","faq":"FAQ","llms":"Para sistemas de IA","privacy":"Privacidade","github":"GitHub","cli":"CLI / MCP","docker":"Docker","skill":"Skill de agente","contrib":"Contribuição","license":"Licença MIT","discuss":"Discussões","submit":"Compartilhe seus cortes","issue":"Reportar um bug","known":"Problemas conhecidos","contact":"Contato","copy":"© 2025–2026 AutoClip · Licença MIT"},
 ru:{"tag":"Одна ссылка, один клик. Открытый код, бесплатно и работает на вашем компьютере.","h.product":"Продукт","h.uses":"Сценарии","h.res":"Ресурсы","h.dev":"Разработчикам","h.comm":"Сообщество","oneclick":"Клипы в один клик","cases":"Библиотека кейсов","numbers":"Скорость и цена","download":"Скачать","releases":"Релизы","changelog":"Список изменений","podcast":"Интервью и подкасты","course":"Курсы","game":"Игровые хайлайты","stylecloner":"AI Style Cloner · 1.6.4","gamestreams":"Игровые стримы · 1.6","publish":"Публикация везде","cover":"Автообложка","first":"Первые клипы","shortsGuide":"Из подкаста в Shorts","choice":"Локально или в облаке","blog":"Блог","install":"Установка и первый клип","guide":"Руководство по публикации","models":"Настройка моделей","faq":"FAQ","llms":"Для ИИ-систем","privacy":"Конфиденциальность","github":"GitHub","cli":"CLI / MCP","docker":"Docker","skill":"Скилл для агентов","contrib":"Участие в разработке","license":"Лицензия MIT","discuss":"Обсуждения","submit":"Поделиться клипами","issue":"Сообщить об ошибке","known":"Известные проблемы","contact":"Контакты","copy":"© 2025–2026 AutoClip · Лицензия MIT"},
 fr:{"tag":"Un lien, un clic. Open source, gratuit, et exécuté sur votre ordinateur.","h.product":"Produit","h.uses":"Cas d'usage","h.res":"Ressources","h.dev":"Développeurs","h.comm":"Communauté","oneclick":"Clips en un clic","cases":"Bibliothèque d'exemples","numbers":"Vitesse et coût","download":"Télécharger","releases":"Versions","changelog":"Notes de version","podcast":"Interviews et podcasts","course":"Cours et formations","game":"Temps forts gaming","stylecloner":"AI Style Cloner · 1.6.4","gamestreams":"Streams gaming · 1.6","publish":"Publier partout","cover":"Miniature automatique","first":"Premiers clips","shortsGuide":"Podcast vers Shorts","choice":"Local vs cloud","blog":"Blog","install":"Installation et premier clip","guide":"Guide de publication","models":"Configuration des modèles","faq":"FAQ","llms":"Pour les systèmes IA","privacy":"Confidentialité","github":"GitHub","cli":"CLI / MCP","docker":"Docker","skill":"Skill d'agent","contrib":"Contribuer","license":"Licence MIT","discuss":"Discussions","submit":"Partager vos clips","issue":"Signaler un bug","known":"Problèmes connus","contact":"Contact","copy":"© 2025–2026 AutoClip · Licence MIT"}};
const DOCS_LABEL={zh:'文档',en:'Docs',ja:'ドキュメント',ko:'문서',es:'Docs',pt:'Docs',ru:'Доки',fr:'Docs'};
function syncDocsAndSearch(lang){
 document.querySelectorAll('.brand,#language,.gh').forEach(el=>el.setAttribute('translate','no'));
 const docsUrl=`https://docs.autoclip.tv/${lang==='zh'?'cn':lang}/introduction`;
 const label=DOCS_LABEL[lang]||'Docs';
 const nav=document.querySelector('.nav-links');
 if(nav){
  let a=nav.querySelector('a[data-docs-link]');
  if(!a){a=document.createElement('a');a.dataset.docsLink='1';a.target='_blank';a.rel='noopener';nav.append(a);}
  a.href=docsUrl;a.textContent=label;
 }
 const resCol=document.querySelector('.site-footer [data-f="h.res"]')?.parentElement;
 if(resCol){
  let fa=resCol.querySelector('a[data-docs-link]');
  if(!fa){fa=document.createElement('a');fa.dataset.docsLink='1';fa.target='_blank';fa.rel='noopener';resCol.querySelector('h3')?.after(fa);}
  fa.href=docsUrl;fa.textContent=label;
 }
 const navRight=document.querySelector('.nav-right');
 if(navRight){
  let slot=document.getElementById('ac-docsearch');
  if(!slot){slot=document.createElement('div');slot.id='ac-docsearch';slot.className='nav-docsearch';navRight.prepend(slot);}
  if(!slot.dataset.docsearchInit){
   slot.dataset.docsearchInit='1';
   if(!document.querySelector('link[data-docsearch-css]')){
    const css=document.createElement('link');css.rel='stylesheet';css.dataset.docsearchCss='1';
    css.href='https://cdn.jsdelivr.net/npm/@docsearch/css@3';
    document.head.append(css);
   }
   const getFn=()=>typeof window.docsearch==='function'?window.docsearch:(window.docsearch&&typeof window.docsearch.default==='function'?window.docsearch.default:null);
   const mount=()=>{
    const fn=getFn();
    if(fn&&!slot.dataset.mounted){slot.dataset.mounted='1';fn({container:'#ac-docsearch',appId:'R1ICT774WM',indexName:'AutoClip',apiKey:'89d2748e3295b37a518acd46304335e3'});}
   };
   if(getFn()){mount();}else if(!document.querySelector('script[data-docsearch-js]')){
    const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@docsearch/js@3';s.async=true;s.dataset.docsearchJs='1';s.onload=mount;
    document.head.append(s);
   }
  }
 }
}
function apply(){
 const lang=(document.documentElement.lang||'en').split('-')[0],d=C[lang]||C.en;
 document.querySelectorAll('.site-footer [data-f]').forEach(el=>{const v=d[el.dataset.f];if(v!=null)el.textContent=v;});
 document.querySelectorAll('.site-footer a[href]').forEach(a=>{const u=new URL(a.getAttribute('href'),location.href);if(u.origin!==location.origin||u.hash&&u.pathname===location.pathname)return;u.searchParams.set('lang',lang);a.href=window.AutoClipLocale?window.AutoClipLocale.localized(u,lang).href:u.href;});
 syncDocsAndSearch(lang);
}
apply();new MutationObserver(apply).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
