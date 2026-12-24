// Builds the site into /docs. Run: node build.mjs   (no packages to install)
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {PAGES,LINES,CASES,SLI} from './content/pages.mjs';
import {loadArchive} from './archive.mjs';
const J=f=>JSON.parse(fs.readFileSync(`content/${f}.json`,'utf8'));
const calls=J('calls'),news=J('news'),reports=J('reports'),islands=J('islands'),map=J('map');
// A short fingerprint added to the style and script addresses, so browsers never mix an old copy with a new page
const VER=createHash('sha1').update(fs.readFileSync('src/style.css')).update(fs.readFileSync('src/main.js')).digest('hex').slice(0,8);
const LIVE='https://oileain.ie';
const DRAFT=true;            // set to false at launch: removes the draft banner and lets search engines in
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const M={ga:['Eanáir','Feabhra','Márta','Aibreán','Bealtaine','Meitheamh','Iúil','Lúnasa','Meán Fómhair','Deireadh Fómhair','Samhain','Nollaig'],
         en:['January','February','March','April','May','June','July','August','September','October','November','December']};
const date=(d,l)=>{const [y,m,x]=d.split('-').map(Number);return `${x} ${M[l][m-1]} ${y}`};
const pickL=(v,l)=>typeof v==='object'?v[l]:v;
const pages={home:{ga:'',en:'en/'},leader:{ga:'claracha/leader/',en:'en/programmes/leader/'},
 programmes:{ga:'claracha/',en:'en/programmes/'},rss:{ga:'claracha/sceim-shoisialta-tuaithe/',en:'en/programmes/rural-social-scheme/'},sicap:{ga:'claracha/sicap/',en:'en/programmes/sicap/'},walks:{ga:'claracha/sceim-siuloide/',en:'en/programmes/walks-scheme/'},cdo:{ga:'claracha/oifigi-forbartha-pobail/',en:'en/programmes/community-development-offices/'},projects:{ga:'claracha/tionscadail-eile/',en:'en/programmes/other-projects/'},
 islands:{ga:'oileain/',en:'en/islands/'},news:{ga:'nuacht/',en:'en/news/'},pubs:{ga:'foilseachain/',en:'en/publications/'},about:{ga:'fuinn/',en:'en/about/'},board:{ga:'fuinn/bord/',en:'en/about/board/'},contact:{ga:'teagmhail/',en:'en/contact/'},archive:{ga:'cartlann/',en:'en/archive/'},disclaimer:{ga:'seanadh/',en:'en/disclaimer/'},search:{ga:'cuardach/',en:'en/search/'}};
const A=loadArchive();
for(const i of A.items)pages[i.key]={ga:`${i.kind==='post'?'nuacht':'cartlann'}/${i.slug}/`,en:`en/${i.kind==='post'?'news':'archive'}/${i.slug}/`};
// Old oileain.ie page addresses, and the new page each one now leads to
const OLD={'/claracha-programmes/':'programmes','/claracha-programmes/leader-2023-2027/':'leader','/claracha-programmes/sicap-2024-2028-west-cork-islands/':'sicap','/claracha-programmes/sceim-soisialta-tuaithe-rural-social-scheme/':'rss','/claracha-programmes/an-sceim-siuloide-walks-scheme/':'walks','/claracha-programmes/riarachan-ar-son-maoiniu-larnach-do-na-hoifigi-forbartha-pobail-administration-on-core-funding-for-the-community-development-offices/':'cdo','/tionscadail-rathula-eile-other-successful-projects/':'projects','/na-hoileain-the-islands/':'islands','/escape-overseas-to-the-offshore-islands/':'islands','/foilseachain-publications/':'pubs','/cartlann-archive/':'pubs','/posts-page/':'news','/vision-mission-values/':'about','/baile-home/sample-page-2/':'about','/baile-home/struchtur-structure/':'about','/baile-home/comhaltai-reatha-an-bhoird-current-board-members-2015/':'board','/baile-home/teagmhail-contacts/':'contact','/seanadh-disclaimer/':'disclaimer','/iar-chlaracha-previous-programmes/':'archive',
 '/category/leader-2023-2027/':'news','/category/uncategorized/':'news','/category/sicap/':'news','/category/preas-raiteas-press-release/':'news','/category/rural-recreation/':'news','/category/sceim-soisialta-tuaithe-rural-social-scheme/':'news'};
for(const i of A.items)OLD[i.path]=i.key;
OLD['/2018/11/01/targeted-closed-call-renewable-energy-mayo-islands/']=A.items.find(i=>i.path.includes('mayo-islands-targeted-closed-call')).key;
const norm=u=>{try{const x=new URL(u);if(!/(^|\.)oileain\.ie$/.test(x.hostname))return null;return x.pathname.replace(/\/*$/,'/')}catch{return null}};
const loose=p=>{if(OLD[p])return OLD[p];const seg=p.split('/').filter(Boolean).pop();if(!seg)return p==='/'?'home':null;const k=Object.keys(OLD).find(o=>o.split('/').filter(Boolean).pop()===seg);return k?OLD[k]:null};
// turns links to old oileain.ie pages into links to the matching new page
const relink=(html,P)=>html.replace(/href="(https?:\/\/(?:www\.)?oileain\.ie[^"]*)"/g,(m,u)=>{const p=norm(u);if(!p||/wp-content/.test(p))return m.replace('http://','https://');const k=loose(p);return k?`href="${P(k)}"`:m});

const counties={dg:{ga:'Dún na nGall',en:'Donegal',y:80,x:228},me:{ga:'Maigh Eo',en:'Mayo',y:262,x:88},g:{ga:'Gaillimh',en:'Galway',y:392,x:104},ck:{ga:'Corcaigh',en:'Cork',y:612,x:88}};

const S={
ga:{title:'Comhar na nOileán CTR',desc:'Maoiniú, obair agus tacaíocht do phobail oileáin na hÉireann agus do na Trí Leithinis in Iarthar Chorcaí.',
 draft:'Dréacht le haghaidh athbhreithnithe. Níl an suíomh seo beo fós.',skip:'Téigh go dtí an t-ábhar',menu:'Roghchlár',navL:'Príomhroghchlár',other:'English',
 nav:['Maoiniú agus Cláir','Na hOileáin','Nuacht agus Folúntais','Foilseacháin','Fúinn','Teagmháil','Cuardach'],
 h1:'Ag obair le pobail na n-oileán',
 lead:'Cuireann Comhar na nOileán maoiniú, obair agus tacaíocht ar fáil do na hoileáin amach ó chósta na hÉireann agus do na Trí Leithinis in Iarthar Chorcaí.',
 a1:'Maoiniú LEADER',a2:'Labhair linn',form:'Chun foirm Léirithe Spéise a fháil, glaoigh ar',or:'nó scríobh chuig',
 needsH:'Cad atá uait?',needsP:'Inis dúinn faoi do thionscadal nó faoi do chás. Cuirfimid ar an mbóthar ceart thú.',
 needs:[['Maoiniú do thionscadal','LEADER 2023–2027','Do choistí pobail, comharchumainn, fiontair phobail agus daoine aonair.','leader'],
  ['Obair pháirtaimseartha d’fheirmeoirí agus d’iascairí','Scéim Shóisialta Tuaithe','19.5 uair sa tseachtain. Tá scéim phíolótach ann freisin do chónaitheoirí tuaithe atá 50 nó níos sine.','rss'],
  ['Tacaíocht duit féin nó do do phobal','SICAP 2024–2028','Tacaíocht áitiúil i gcoinne na bochtaineachta agus an eisiaimh ar Oileáin na Gaillimhe agus Iarthar Chorcaí.','sicap'],
  ['Maoiniú do shiúlóid ar do chuid talún','An Scéim Siúlóide','D’úinéirí agus d’úsáideoirí talún ar shiúlóidí ceadaithe.','walks'],
  ['Bealach chun an oileáin','Seirbhísí paisinéirí','Báid, eitiltí agus an cábla-charr, oileán ar oileán.','#oileain']],
 islH:'29 oileán, 2,961 duine',islP:'Is iad seo na hoileáin chónaithe a bhfreastalaímid orthu. Roghnaigh contae chun na hoileáin a fheiceáil, agus conas taisteal chucu.',
 mapL:'Léarscáil d’oileáin chónaithe na hÉireann. Tá an t-eolas céanna sa liosta.',tabsL:'Roghnaigh contae',th:['Oileán','Daonra','Taisteal'],none:'',
 cen:'Daonra de réir Dhaonáireamh 2022. Tá méid gach ciorcail ag brath ar an daonra.',
 newsH:'Nuacht agus folúntais',newsA:'Gach fógra',repH:'Tuarascálacha',
 conH:'Labhair linn',cap:'Inis Oírr, áit a bhfuil ár n-oifig',
 ppl:[['LEADER agus forbairt','Mary Lavelle, Jude Gilbert, Anna Sutcliffe'],['Scéim Shóisialta Tuaithe','Máirín Ní Chonghaile, folíne 102'],['Siúlóidí agus áineas','Joe Ó Curraoin, folíne 100']],all:'Gach ball foirne',
 addr:'Inis Oírr, Oileáin Árann, Co. na Gaillimhe, H91 D27X',reg:'RCN 20067519<br>CRO 448764<br>CHY 17899',disc:'Séanadh',vis:'Fís, misean agus luachanna',board:'Baill an Bhoird',arch:'Iarchláir',
 L:{crumb:'Cláir',title:'LEADER 2023–2027',lead:'Maoiniú chun fiontar nó tionscadal pobail a thosú, nó chun feabhas a chur ar cheann atá ann cheana, ar na hoileáin agus sna Trí Leithinis.',ask:'Iarr foirm Léirithe Spéise',
  whoH:'Cé atá in ann iarratas a dhéanamh?',who:['Coistí pobail','Comharchumainn','Fiontair phobail','Daoine aonair atá ag forbairt fiontair nó tionscadail'],
  whereH:'Cá háit?',where:['Oileáin Dhún na nGall','Oileáin Mhaigh Eo','Oileáin na Gaillimhe','Oileáin Chorcaí agus na Trí Leithinis'],
  thH:'Cad is féidir a mhaoiniú?',thP:'Tá trí théama ag an gclár. Is as sprioc-ghlaonna a foilsíodh cheana na samplaí thíos; léigh téarmaí gach glao nua sula ndéanann tú iarratas.',
  themes:[['Forbairt Eacnamaíoch agus Cruthú Post',[['An Geilleagar Glas',''],['Éagsúlú Talmhaíochta',''],['Turasóireacht agus Áineas Tuaithe',''],['Forbairt Fiontraíochta',''],['Táirgeadh Bia Tuaithe',''],['Fiontair Shóisialta, Phobail agus Chomharchumainn','']]],
   ['Bonneagar Tuaithe agus Cuimsiú Sóisialta',[['Bonneagar Tuaithe','Ionaid phobail, siúlóidí, áiseanna spóirt, foirgnimh oidhreachta'],['Seirbhísí Inrochtana','Rochtain do dhaoine faoi mhíchumas, cúram leanaí, tionscnaimh bia áitiúil'],['Nascacht Dhigiteach a Bharrfheabhsú','Moil dhigiteacha, cianobair, scileanna digiteacha'],['Óige na Tuaithe','Moil óige, oiliúint agus meantóireacht, fiontraíocht óige']]],
   ['Forbairt Inbhuanaithe agus Athrú Aeráide',[['Forbairt Inbhuanaithe na Timpeallachta Tuaithe','Crainn dúchasacha, cosaint gnáthóg, múiríniú pobail'],['Acmhainn Athraithe Aeráide a Thógáil',''],['Maolú agus Oiriúnú don Athrú Aeráide','Fuinneamh in-athnuaite, insliú, luchtú feithiclí leictreacha, cosaint an chósta']]]],
  stH:'Conas a oibríonn sprioc-ghlao',steps:[['Seol isteach Léiriú Spéise','Iarr an fhoirm orainn agus seol ar ais í roimh an spriocdháta.'],['Faigh amach an bhfuil tú incháilithe','Sna glaonna is déanaí, fuair iarratasóirí scéala laistigh de cheithre seachtaine tar éis an spriocdháta.'],['Déan iarratas iomlán','Má tá tú incháilithe, tabharfar cuireadh duit iarratas iomlán a dhéanamh faoin dara spriocdháta.']],
  caH:'Sprioc-ghlaonna',cth:['Glao','Stádas','Spriocdháta Léirithe Spéise','Iarratas iomlán','Buiséad','Deontas'],
  heH:'Ceist agat faoi thionscadal?',heP:'Labhair linn sula dtosaíonn tú ar an bhfoirm.'}},
en:{title:'Comhar na nOileán CTR',desc:'Funding, work and support for Ireland’s island communities and the Three Peninsulas in West Cork.',
 draft:'Draft for review. This site is not live yet.',skip:'Skip to content',menu:'Menu',navL:'Main menu',other:'Gaeilge',
 nav:['Funding and Programmes','The Islands','News and Vacancies','Publications','About','Contact','Search'],
 h1:'Working with island communities',
 lead:'Comhar na nOileán brings funding, work and support to the islands off the coast of Ireland and to the Three Peninsulas in West Cork.',
 a1:'LEADER funding',a2:'Talk to us',form:'For an Expression of Interest form, call',or:'or email',
 needsH:'What do you need?',needsP:'Tell us about your project or your situation. We’ll point you to the right programme.',
 needs:[['Funding for a project','LEADER 2023–2027','For community groups, co-operatives, community enterprises and individuals.','leader'],
  ['Part-time work for farmers and fishers','Rural Social Scheme','19.5 hours a week. A pilot scheme is also open to rural residents aged 50 or over.','rss'],
  ['Support for you or your community','SICAP 2024–2028','Local support to tackle poverty and exclusion on the Galway and West Cork islands.','sicap'],
  ['Funding for a walk on your land','Walks Scheme','For landowners and land users on approved walking routes.','walks'],
  ['A way to get to an island','Passenger services','Boats, flights and the cable car, island by island.','#oileain']],
 islH:'29 islands, 2,961 people',islP:'These are the inhabited islands we serve. Choose a county to see its islands and how to travel to them.',
 mapL:'Map of Ireland’s inhabited islands. The same information is in the list.',tabsL:'Choose a county',th:['Island','Population','Travel'],none:'',
 cen:'Population from Census 2022. Circle size reflects population.',
 newsH:'News and vacancies',newsA:'All notices',repH:'Reports',
 conH:'Talk to us',cap:'Inis Oírr, where our office is based',
 ppl:[['LEADER and development','Mary Lavelle, Jude Gilbert, Anna Sutcliffe'],['Rural Social Scheme','Máirín Ní Chonghaile, ext. 102'],['Walks and recreation','Joe Ó Curraoin, ext. 100']],all:'All staff',
 addr:'Inis Oírr, Aran Islands, Co. Galway, H91 D27X',reg:'RCN 20067519<br>CRO 448764<br>CHY 17899',disc:'Disclaimer',vis:'Vision, mission and values',board:'Board members',arch:'Previous programmes',
 L:{crumb:'Programmes',title:'LEADER 2023–2027',lead:'Funding to start a business or community project, or to improve one you already run, on the islands and the Three Peninsulas.',ask:'Ask for an Expression of Interest form',
  whoH:'Who can apply?',who:['Community groups','Co-operatives','Community enterprises','Individuals developing an enterprise or project'],
  whereH:'Where?',where:['Donegal Islands','Mayo Islands','Galway Islands','Cork Islands and the Three Peninsulas'],
  thH:'What can be funded?',thP:'The programme has three themes. The examples come from calls already published, so read the terms of each new call before you apply.',
  themes:[['Economic Development and Job Creation',[['The Green Economy',''],['Agricultural Diversification',''],['Rural Tourism and Recreation',''],['Enterprise Development',''],['Rural Food Production',''],['Social, Community and Co-operative Enterprises','']]],
   ['Rural Infrastructure and Social Inclusion',[['Rural Infrastructure','Community centres, walking trails, sports facilities, heritage buildings'],['Accessible Services','Access for people with disabilities, childcare, local food initiatives'],['Optimising Digital Connectivity','Digital hubs, remote working, digital skills'],['Rural Youth','Youth hubs, training and mentoring, youth enterprise']]],
   ['Sustainable Development and Climate Change',[['Sustainable Development of the Rural Environment','Native trees, habitat protection, community composting'],['Climate Change Capacity Building',''],['Climate Change Mitigation and Adaptation','Renewable energy, insulation, electric vehicle charging, coastal protection']]]],
  stH:'How a targeted call works',steps:[['Send an Expression of Interest','Ask us for the form and return it before the closing date.'],['Find out if you’re eligible','In the most recent calls, applicants heard back within four weeks of the closing date.'],['Make a full application','If you’re eligible, you’ll be invited to make a full application by a second closing date.']],
  caH:'Targeted calls',cth:['Call','Status','Expression of Interest due','Full application due','Budget','Grant'],
  heH:'Have a question about a project?',heP:'Talk to us before you start the form.'}}
};

const scene=`<svg class="scene" viewBox="0 0 1600 520" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
<defs><linearGradient id="sea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3b83ab"/><stop offset=".55" stop-color="#0c7299"/><stop offset="1" stop-color="#00527f"/></linearGradient>
<linearGradient id="bm" x1="1" x2="0" y1="0" y2="0"><stop offset="0" stop-color="#fffbd0"/><stop offset="1" stop-color="#fffbd0" stop-opacity="0"/></linearGradient></defs>
<path fill="#b1aa02" d="M770 334C830 312 872 268 914 226C940 200 968 190 998 176C1032 158 1060 104 1100 64C1112 52 1130 50 1144 62C1176 92 1200 138 1240 160C1284 184 1324 184 1364 208C1412 236 1460 240 1508 256C1548 270 1570 288 1620 300V334Z"/>
<path fill="url(#sea)" d="M0 330H1600V520H0Z"/>
<path class="beam" fill="url(#bm)" d="M1097 128L300 40V230L1097 142Z"/>
<path fill="#fff" d="M1064 164H1130L1150 420H1044Z"/><path fill="#fff" d="M1058 156H1136V168H1058ZM1062 116L1097 96L1132 116V122H1062Z"/>
<path fill="#e9e6c7" d="M1070 122H1124V156H1070Z"/><path class="lamp-on" fill="#fff6a0" d="M1070 122H1124V156H1070Z"/>
<path fill="#e9e6c7" d="M1082 204h13v28h-13zM1101 276h13v28h-13zM1086 376h22v44h-22z"/>
<path fill="#fff" d="M838 420H1212C1222 420 1226 424 1226 434V462C1140 474 1020 470 940 452C900 443 866 432 838 420Z"/>
<g><path fill="#fff" d="M1372 392V368H1390V346H1394V368H1436V392ZM1457 392V318H1446V312H1457V296H1462V312H1474V318H1462V392Z"/><path fill="#e9e6c7" d="M1394 374h9v9h-9zM1407 374h9v9h-9zM1420 374h9v9h-9z"/>
<path fill="#b1aa02" d="M1322 390C1370 396 1430 398 1470 392C1496 388 1520 390 1548 390C1534 402 1524 418 1510 424C1470 420 1440 432 1400 430C1380 429 1362 428 1350 424C1342 414 1334 402 1322 390Z"/></g>
</svg>`;
const waves=`<svg class="waves" viewBox="0 0 1600 140" preserveAspectRatio="none" aria-hidden="true"><path fill="#fff" d="M0 22C260-12 480 6 800 40S1330 78 1600 34V52C1330 96 1120 92 800 58S260 6 0 40ZM0 66C260 32 480 50 800 84S1330 122 1600 78V96C1330 140 1120 136 800 102S260 50 0 84ZM0 108C260 74 480 92 800 122S1330 150 1600 118V141H0Z"/></svg>`;
const wave1=(cls,fill)=>`<svg class="${cls}" viewBox="0 0 1600 90" preserveAspectRatio="none" aria-hidden="true"><path fill="${fill}" d="M0 40C260 0 500 10 800 44S1340 84 1600 36V91H0Z"/></svg>`;

function shell(l,key,body,o1={}){
  const {title:pt,desc:pd,extra='',section=key}=o1;
  const t=S[l],o=l==='ga'?'en':'ga',path=pages[key][l],up='../'.repeat(path.split('/').filter(Boolean).length)||'./';
  const P=(k,x=l,h='')=>`${up}${pages[k][x]}${h}`, home=h=>key==='home'?h:P('home',l,h);
  const sec=(...k)=>k.includes(section);
  const nav=[[P('programmes'),sec('programmes','leader','rss','sicap','walks','cdo','projects','archive')],[P('islands'),sec('islands')],[P('news'),sec('news')],[P('pubs'),sec('pubs')],[P('about'),sec('about','board')],[P('contact'),sec('contact')],[P('search'),sec('search')]];
  const title=key==='home'?`${t.title} – ${t.h1}`:`${pt||t.L.title} – ${t.title}`;
  const desc=esc((pd||t.desc).replace(/<[^>]+>/g,''));
  const js=calls.map(c=>({id:c.id,open:c.open,close:c.close,area:c.area[l],closeText:date(c.close,l),openText:date(c.open,l)}));
  return `<!doctype html>
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}">${DRAFT||o1.noindex?'\n<meta name="robots" content="noindex">':''}
<link rel="alternate" hreflang="${o}" href="${P(key,o)}"><link rel="alternate" hreflang="${l}" href="${P(key)}">
<link rel="icon" href="${up}favicon.ico" sizes="32x32"><link rel="icon" href="${up}assets/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${up}assets/apple-touch-icon.png"><link rel="manifest" href="${up}site.webmanifest"><meta name="theme-color" content="#00527f">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website">
<link rel="preload" href="${up}fonts/alegreya.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${up}style.css?v=${VER}"></head>
<body><a class="skip" href="#main">${t.skip}</a>
${DRAFT?`<div class="draft"><div class="wrap"><p>${t.draft}</p></div></div>`:''}
<header class="wrap head"><a class="brand" href="${P('home')}"><img src="${up}assets/emblem.svg" alt="" width="62" height="62"><span>Comhar na<br>nOileán CTR</span></a>
<button class="menu" type="button" aria-expanded="false" aria-controls="nav">${t.menu}</button>
<a class="lang" href="${P(key,o)}" lang="${o}" hreflang="${o}">${t.other}</a>
<nav class="nav" id="nav" aria-label="${t.navL}"><ul>${nav.map(([h,c],i)=>`<li${i===6?' class="srch"':''}><a href="${h}"${c?' aria-current="page"':''}>${t.nav[i]}</a></li>`).join('')}</ul></nav></header>
<main id="main">${relink(body({up,P}),P)}</main>
${wave1('foot-wave','#00527f')}
<footer><div class="wrap fg"><div class="flogo"><img src="${up}assets/emblem.svg" alt="" width="84" height="84"><div><strong>Comhar na nOileán CTR</strong><p>${t.addr}</p><p><a href="tel:+3539975096">099 75096</a><br><a href="mailto:fios@oileain.ie">fios@oileain.ie</a></p></div></div>
<ul><li><a href="${P('board')}">${t.board}</a></li><li><a href="${P('about')}">${t.vis}</a></li><li><a href="${P('archive')}">${t.arch}</a></li><li><a href="${P('disclaimer')}">${t.disc}</a></li><li><a href="${P('search')}">${t.nav[6]}</a></li></ul>
<div><p><a href="https://www.facebook.com/comharnanoilean">Facebook</a><br><a href="https://www.instagram.com/comharnanoilean">Instagram</a></p><p>${t.reg}</p></div></div></footer>
<script type="application/json" id="calls-data">${JSON.stringify(js).replace(/</g,'\\u003c')}</script><script src="${up}main.js?v=${VER}" defer></script>${extra}</body></html>`;
}
const logos=(l,up)=>`<img src="${up}assets/ireland2040.webp" width="800" height="250" alt="${l==='ga'?'Rialtas na hÉireann, Tionscadal Éireann 2040. Arna chomhchistiú ag an Roinn Forbartha Tuaithe agus Pobail agus Gaeltachta':'Government of Ireland, Project Ireland 2040. Co-funded by the Department of Rural and Community Development and the Gaeltacht'}"><img src="${up}assets/orf.webp" width="500" height="279" alt="${l==='ga'?'Ár dTodhchaí Tuaithe':'Our Rural Future'}"><img class="eu" src="${up}assets/eu.webp" width="800" height="203" alt="${l==='ga'?'Arna chomhchistiú ag an Aontas Eorpach':'Co-funded by the European Union'}">`;
const contactLine=t=>`${t.form} <a href="tel:+3539975096">099&nbsp;75096</a> ${t.or} <a href="mailto:fios@oileain.ie">fios@oileain.ie</a>.`;
const latest=[...calls].sort((a,b)=>a.close<b.close?1:-1)[0];
const fallbackH=l=>l==='ga'?'Sprioc-ghlaonna LEADER':'LEADER targeted calls';
const fallbackP=l=>l==='ga'?`An ceann is déanaí: ${latest.area.ga}. Spriocdháta: ${date(latest.close,l)}.`:`Most recent: ${latest.area.en}. Closing date: ${date(latest.close,l)}.`;
const host=u=>u.replace(/^https?:\/\/(www\.)?/,'').split('/')[0];

const islandBlock=(l,full)=>{const t=S[l];const r=p=>+(3.2+Math.sqrt(p)*.62).toFixed(1);
return `<section class="isl" id="oileain"><div class="wrap">${full?"":`<h2>${t.islH}</h2><p style="margin-top:.8em">${t.islP}</p>`}<div class="isl-grid">
<svg class="map" viewBox="0 0 ${map.W} ${map.H}" role="img" aria-label="${t.mapL}"><path class="land" d="${map.d}"/>
${Object.entries(counties).map(([c,v])=>`<text class="reg" data-c="${c}" x="${v.x}" y="${v.y}" text-anchor="end">${v[l]}</text>`).join('')}
${[...islands].sort((a,b)=>b.pop-a.pop).map(i=>`<circle class="dot" data-c="${i.county}" data-id="${i.id}" data-n="${i.ga}" cx="${map.pts[i.id][0]}" cy="${map.pts[i.id][1]}" r="${r(i.pop)}"/>`).join('')}<text class="maplab"></text></svg>
<div><div class="tabs" role="group" aria-label="${t.tabsL}" hidden>${Object.entries(counties).map(([c,v])=>`<button type="button" data-c="${c}" aria-pressed="false">${v[l]}</button>`).join('')}</div>
${Object.entries(counties).map(([c,v])=>`<div class="county" data-c="${c}"><h3>${v[l]}</h3><table><thead><tr><th scope="col">${t.th[0]}</th><th scope="col" class="n">${t.th[1]}</th><th scope="col">${islands.some(i=>i.county===c&&i.travel.length)?t.th[2]:''}</th>${full?`<th scope="col">${islands.some(i=>i.county===c&&i.web)?(l==='ga'?'Suíomh':'Website'):''}</th>`:''}</tr></thead><tbody>${islands.filter(i=>i.county===c).map(i=>`<tr data-id="${i.id}"><th scope="row"><b lang="ga">${i.ga}</b><span lang="en">${i.en}</span></th><td class="n">${i.pop}</td><td>${i.travel.map(u=>`<a href="${u}">${host(u)}</a>`).join(' ')}</td>${full?`<td>${i.web?`<a href="${i.web}">${host(i.web)}</a>`:''}</td>`:''}</tr>`).join('')}</tbody></table></div>`).join('')}
<p class="note">${t.cen}</p></div></div></div></section>`};

const home=l=>({up,P})=>{const t=S[l];
const link=h=>h[0]==='#'?h:P(h);
return `<section class="hero"><div class="wrap hero-text"><h1>${t.h1}</h1><p class="lead">${t.lead}</p><div class="acts"><a class="btn" href="${P('leader')}">${t.a1}</a><a class="btn alt" href="#teagmhail">${t.a2}</a></div></div>
${scene}<div class="status"><div class="wrap"><div><strong data-call-h>${fallbackH(l)}</strong><p data-call-p>${fallbackP(l)}</p></div><p>${contactLine(t)}</p></div></div>${waves}</section>
<section><div class="wrap split"><div><h2>${t.needsH}</h2><p style="margin-top:.8em">${t.needsP}</p></div><ul class="needs">${t.needs.map(n=>`<li><a href="${link(n[3])}"><b>${n[0]}</b><span><em>${n[1]}</em>${n[2]}</span></a></li>`).join('')}</ul></div></section>
${islandBlock(l,false)}
<section id="nuacht"><div class="wrap news"><div class="news-l"><h2>${t.newsH}</h2><ul class="list">${news.map(n=>`<li><time datetime="${n.date}">${date(n.date,l)}</time><a href="${n.link}">${n[l]}</a></li>`).join('')}</ul><p><a href="${P('news')}">${t.newsA}</a></p></div>
<div class="news-r"><h2>${t.repH}</h2><ul class="list">${reports.map(n=>`<li><a href="${pickL(n.link,l)}">${n[l]}</a><small>${n.note[l]}</small></li>`).join('')}</ul></div></div></section>
<section class="contact" id="teagmhail"><div class="wrap g"><figure><img src="${up}assets/inis-oirr.webp" alt="${t.cap}" width="960" height="530"><figcaption>${t.cap}</figcaption></figure>
<div><h2>${t.conH}</h2><p class="big"><a href="tel:+3539975096">099 75096</a><br><a href="mailto:fios@oileain.ie">fios@oileain.ie</a></p><dl class="people">${t.ppl.map(p=>`<dt>${p[0]}</dt><dd>${p[1]}</dd>`).join('')}</dl><p><a href="${P('contact')}">${t.all}</a></p></div></div></section>
<div class="funders"><div class="wrap">${logos(l,up)}</div></div>`};

const leader=l=>({up,P})=>{const t=S[l],L=t.L;return `<section class="leader-top"><div class="wrap"><p class="crumb"><a href="${P('home')}">${t.title}</a> / <a href="${P('programmes')}">${PAGES[l].programmes.title}</a></p><div class="top-g"><div><h1>${L.title}</h1><p class="lead">${L.lead}</p></div>
<div class="now"><strong data-call-h>${fallbackH(l)}</strong><p data-call-p>${fallbackP(l)}</p><a class="btn" href="mailto:fios@oileain.ie?subject=${encodeURIComponent(l==='ga'?'LEADER: foirm Léirithe Spéise':'LEADER: Expression of Interest form')}">${L.ask}</a></div></div></div>${wave1('top-wave','#fff')}</section>
<section style="padding-top:28px"><div class="wrap who"><div><h2>${L.whoH}</h2><ul>${L.who.map(x=>`<li>${x}</li>`).join('')}</ul></div><div><h2>${L.whereH}</h2><ul>${L.where.map(x=>`<li>${x}</li>`).join('')}</ul></div></div></section>
<section class="themes"><div class="wrap split"><div><h2>${L.thH}</h2><p style="margin-top:.8em">${L.thP}</p></div><div>${L.themes.map(([h,s],i)=>`<details${i===0?'':' open'}><summary>${h}</summary>${s.some(x=>x[1])?`<dl>${s.map(x=>`<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}</dl>`:`<ul style="margin:0 0 22px;columns:2 15em;column-gap:32px">${s.map(x=>`<li style="padding:4px 0;break-inside:avoid;font-weight:700">${x[0]}</li>`).join('')}</ul>`}</details>`).join('')}</div></div></section>
<section><div class="wrap split"><h2>${L.stH}</h2><ol class="steps">${L.steps.map(s=>`<li><div><h3>${s[0]}</h3><p>${s[1]}</p></div></li>`).join('')}</ol></div></section>
<section class="calls"><div class="wrap"><h2>${L.caH}</h2><div class="tbl"><table><thead><tr>${L.cth.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${calls.map(c=>`<tr><th scope="row"><a href="${c.link}">${c.area[l]}</a><span>${c.theme[l]}</span></th><td><span class="pill" data-pill="${c.id}"></span></td><td data-l="${L.cth[2]}">${date(c.close,l)}</td><td data-l="${L.cth[3]}">${date(c.full,l)}</td><td data-l="${L.cth[4]}">${c.budget}</td><td data-l="${L.cth[5]}">${pickL(c.range,l)}</td></tr>`).join('')}</tbody></table></div></div></section>
<section class="help"><div class="wrap split"><div><h2>${L.heH}</h2></div><div><p style="font-size:1.3rem">${L.heP}</p><p class="big" style="margin-bottom:0"><a href="tel:+3539975096">099 75096</a><br><a href="mailto:fios@oileain.ie">fios@oileain.ie</a></p></div></div></section>
<div class="funders" style="border:0"><div class="wrap">${logos(l,up)}</div></div>`};

// ---- Inside pages ----
const head=(l,P,title,lead,crumbs=[],side='')=>`<section class="leader-top${side?'':' plain'}"><div class="wrap"><p class="crumb"><a href="${P('home')}">${S[l].title}</a>${crumbs.map(([k,n])=>` / <a href="${P(k)}">${n}</a>`).join('')}</p><div class="top-g"><div><h1${title.length>60?' class="long"':''}>${title}</h1>${lead?`<p class="lead">${lead}</p>`:''}</div>${side}</div></div>${wave1('top-wave','#fff')}</section>`;
const docL=(l,x)=>l==='ga'?x[1]:x[0];
const caseList=l=>`<ul>${CASES.map(c=>`<li><a href="${c[3]}">${c[0]?docL(l,c)+', '+c[2]:(l==='ga'?'Comhar na nOileán, ':'Comhar na nOileán, ')+c[2]}</a></li>`).join('')}</ul>`;
const prose=(l,k,crumbs)=>({P,up})=>{const p=PAGES[l][k];const b=p.body.replace('{{cases}}',caseList(l)).replace(/<table/g,'<table');
 return head(l,P,p.title,p.lead,crumbs)+`<section class="inside"><div class="wrap ${p.side?'cols':''}"><div class="prose">${b}</div>${p.side?`<aside class="side"><h2>${p.sideH}</h2>${p.side.replace('{{board}}',`<a href="${P('board')}">${p.boardL}</a>`)}</aside>`:''}</div></section>${k==='sicap'?`<div class="funders"><div class="wrap"><img class="strip" src="${up}assets/sicap-strip.webp" width="1400" height="283" alt="${l==='ga'?'Tá SICAP á chómhaoiniú ag Rialtas na hÉireann, tríd an Roinn Forbartha Tuaithe agus Pobail agus Gaeltachta, agus ag an Aontas Eorpach trí Chiste Sóisialta na hEorpa Plus faoin gClár Fostaíochta, Cuimsithe, Scileanna agus Oiliúna (EIST) 2021–2027':'SICAP is co-funded by the Irish Government, through the Department of Rural and Community Development and the Gaeltacht, and the European Union through the European Social Fund Plus under the Employment, Inclusion, Skills and Training (EIST) Programme 2021–2027'}"></div></div>`:''}`};
const progC=l=>[['programmes',PAGES[l].programmes.title]];
const B={
 programmes:l=>({P})=>{const p=PAGES[l].programmes;return head(l,P,p.title,p.lead)+`<section class="inside"><div class="wrap"><ul class="needs">${p.rows.map(r=>`<li><a href="${P(r[2])}"><b>${r[0]}</b><span>${r[1]}</span></a></li>`).join('')}</ul><p style="margin-top:32px">${p.old} <a href="${P('archive')}">${p.oldL}</a></p></div></section>`},
 rss:l=>prose(l,'rss',progC(l)),sicap:l=>prose(l,'sicap',progC(l)),walks:l=>prose(l,'walks',progC(l)),cdo:l=>prose(l,'cdo',progC(l)),projects:l=>prose(l,'projects',progC(l)),
 about:l=>prose(l,'about'),disclaimer:l=>prose(l,'disclaimer'),
 islands:l=>({P})=>head(l,P,PAGES[l].islands.title,S[l].islH+'. '+S[l].islP).replace('class="top-wave"','class="top-wave mist"').replace('fill="#fff" d="M0 40','fill="#e6eff5" d="M0 40')+islandBlock(l,true),
 news:l=>({P})=>{const p=PAGES[l].news;const posts=A.items.filter(i=>i.kind==='post').sort((a,b)=>a.date<b.date?1:-1);
  const tt=i=>i.title[l];
  const row=i=>`<li><time datetime="${i.date}">${date(i.date,l)}</time><a href="${P(i.key)}">${tt(i)}</a></li>`;
  const now=posts.filter(i=>i.date>='2024'),old=posts.filter(i=>i.date<'2024');
  return head(l,P,p.title,p.lead)+`<section class="inside"><div class="wrap news-all"><label class="find" hidden><span>${p.find}</span><input type="search" autocomplete="off" data-find></label><ul class="list news-l">${now.map(row).join('')}</ul><h2>${p.old}</h2><ul class="list news-l">${old.map(row).join('')}</ul><p data-none hidden>${p.none}</p></div></section>`},
 pubs:l=>({P})=>{const p=PAGES[l].pubs;const slug=A.issues;return head(l,P,p.title,p.lead+' '+p.pdf)+`<section class="inside"><div class="wrap pubs"><div><h2>${p.rep}</h2><ul class="list">${reports.map(n=>`<li><a href="${pickL(n.link,l)}">${n[l]}</a><small>${n.note[l]}</small></li>`).join('')}</ul><h2>${p.cases}</h2>${caseList(l).replace('<ul>','<ul class="list">')}</div><div><h2>${p.sli}</h2><p>${p.sliP}</p><ul class="list">${SLI.map(x=>`<li>${l==='ga'?`<a href="${x[2]}">${x[0]}</a> <small><a class="plainl" href="${x[3]}" lang="en">English</a></small>`:`<a href="${x[3]}">${x[1]}</a> <small><a class="plainl" href="${x[2]}" lang="ga">Gaeilge</a></small>`}</li>`).join('')}</ul><h2>${p.old}</h2><ul class="issues">${slug.map(x=>`<li><a href="${x.url}">${p.issue} ${x.n}<span>${x.when[l]}</span></a></li>`).join('')}</ul></div></div></section>`},
 board:l=>({P})=>{const p=PAGES[l].board;return head(l,P,p.title,p.lead,[['about',PAGES[l].about.title]])+`<section class="inside"><div class="wrap board">${p.groups.map(([h,m])=>`<div><h2>${h}</h2><ul>${m.map(([n,r])=>`<li><b>${n}</b><span>${r}</span></li>`).join('')}</ul></div>`).join('')}</div></section>`},
 contact:l=>({P,up})=>{const p=PAGES[l].contact,t=S[l];return head(l,P,p.title,p.lead)+`<section class="contact"><div class="wrap g"><div><h2>${p.office}</h2><p class="big"><a href="tel:+3539975096">099 75096</a><br><a href="mailto:fios@oileain.ie">fios@oileain.ie</a></p><p>Comhar na nOileán CTR<br>${t.addr}</p><p><a href="https://www.google.com/maps/search/?api=1&amp;query=H91+D27X">${p.map}</a><br><a href="https://www.facebook.com/comharnanoilean">Facebook</a><br><a href="https://www.instagram.com/comharnanoilean">Instagram</a></p></div><figure><img src="${up}assets/inis-oirr.webp" alt="${t.cap}" width="960" height="530"><figcaption>${t.cap}</figcaption></figure></div></section><section class="calls staff"><div class="wrap"><h2>${p.staff}</h2><div class="tbl"><table><thead><tr>${p.th.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${p.people.map(([n,r],i)=>`<tr><th scope="row"><b>${n}</b></th><td>${r}</td><td>${LINES[i][0]===null?'':`<a href="tel:+3539975096">099 75096</a>${LINES[i][0]?`, ${p.ext} ${LINES[i][0]}`:''}`}</td><td><a href="mailto:${LINES[i][1]}@oileain.ie">${LINES[i][1]}@oileain.ie</a></td></tr>`).join('')}</tbody></table></div></div></section>`},
 archive:l=>({P})=>{const p=PAGES[l].archive;const li=n=>`<li><a href="${P(n.key)}">${n.title[l]}</a>${n.kids.length?`<ul>${n.kids.map(li).join('')}</ul>`:''}</li>`;return head(l,P,p.title,p.lead,progC(l))+`<section class="inside"><div class="wrap tree"><ul>${A.tree.map(li).join('')}</ul></div></section>`},
 search:l=>({P,up})=>{const p=PAGES[l].search;return head(l,P,p.title,'')+`<section class="inside"><div class="wrap"><label class="find big-find"><span>${p.label}</span><input type="search" autocomplete="off" data-search="${up}search-${l}.json" data-root="${up}" data-none="${esc(p.none)}" data-type="${esc(p.type)}"></label><div aria-live="polite" data-results><p>${p.type}</p></div></div></section>`}
};
const archPage=(l,i)=>({P,up})=>{const p=PAGES[l].archive,parent=i.kind==='post'?['news',PAGES[l].news.title]:['archive',p.title];
 return head(l,P,i.title[l],i.kind==='post'?date(i.date,l):'',[parent])+`<section class="inside"><div class="wrap"><div class="prose old">${i.kind==='post'&&i.date>='2026'?'':`<p class="oldnote">${p.note}</p>`}${i.html.replace(/\{\{up\}\}/g,up)}</div></div></section>`};

fs.rmSync('docs',{recursive:true,force:true});
const strip=h=>h.replace(/<(style|script|svg)[\s\S]*?<\/\1>/g,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
let count=0;const index={ga:[],en:[]};
const write=(k,l,html)=>{const d='docs/'+pages[k][l];fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'index.html',html);count++;
 if(k!=='search'){const main=html.slice(html.indexOf('<main'),html.indexOf('</main>'));index[l].push([html.match(/<title>(.*?) – /)[1],pages[k][l],strip(main.slice(main.indexOf('</h1>'))).slice(0,2500),k.startsWith('a:')?1:0])}};
for(const l of ['ga','en']){
 write('home',l,shell(l,'home',home(l)));write('leader',l,shell(l,'leader',leader(l),{desc:S[l].L.lead}));
 for(const k in B)write(k,l,shell(l,k,B[k](l),{title:PAGES[l][k].title,desc:PAGES[l][k].lead||(k==='islands'?S[l].islP:'')}));
 for(const i of A.items)write(i.key,l,shell(l,i.key,archPage(l,i),{title:i.title[l],section:i.kind==='post'?'news':'archive'}));
 fs.writeFileSync(`docs/search-${l}.json`,JSON.stringify(index[l]));
}
for(const x of ['style.css','main.js','assets','fonts'])fs.cpSync('src/'+x,'docs/'+x,{recursive:true});
if(fs.existsSync('static'))fs.cpSync('static','docs',{recursive:true,filter:f=>!f.endsWith('READ-ME-FIRST.txt')});
let red=0;for(const [o,k] of Object.entries(OLD)){const d='docs'+o,to='../'.repeat(o.split('/').filter(Boolean).length)+pages[k].ga;if(fs.existsSync(d+'index.html'))throw new Error('Address clash: '+o);fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'index.html',`<!doctype html><html lang="ga"><meta charset="utf-8"><title>Comhar na nOileán CTR</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${to}"><p><a href="${to}">Bogadh an leathanach seo. This page has moved.</a></p></html>`);red++}
fs.renameSync('docs/assets/favicon.ico','docs/favicon.ico');
fs.writeFileSync('docs/.nojekyll','');
fs.writeFileSync('docs/robots.txt',DRAFT?'User-agent: *\nDisallow: /\n':'User-agent: *\nAllow: /\n');
fs.writeFileSync('docs/site.webmanifest',JSON.stringify({name:'Comhar na nOileán CTR',short_name:'Comhar na nOileán',lang:'ga',icons:[192,512].map(s=>({src:`assets/icon-${s}.png`,sizes:`${s}x${s}`,type:'image/png'})),theme_color:'#00527f',background_color:'#ffffff',display:'browser'}));
fs.writeFileSync('docs/404.html',`<!doctype html><html lang="ga"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Comhar na nOileán CTR</title><style>body{font:1.25rem/1.5 Georgia,serif;color:#08283b;max-width:34em;margin:15vh auto;padding:0 24px}a{color:#00527f}</style><h1>Níl an leathanach seo ann</h1><p>B’fhéidir gur bogadh é. Glaoigh orainn ag 099 75096 nó scríobh chuig <a href="mailto:fios@oileain.ie">fios@oileain.ie</a>.</p><p lang="en">This page doesn’t exist. It may have moved. Call us on 099 75096 or email <a href="mailto:fios@oileain.ie">fios@oileain.ie</a>.</p></html>`);
console.log(`Built ${count} pages and ${red} redirects into docs/`);
