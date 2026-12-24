// Builds the site into /docs. Run: node build.mjs   (no packages to install)
import fs from 'node:fs';
import {PAGES,LINES,CASES,SLI} from './content/pages.mjs';
import {loadArchive} from './archive.mjs';
const J=f=>JSON.parse(fs.readFileSync(`content/${f}.json`,'utf8'));
const calls=J('calls'),news=J('news'),reports=J('reports'),islands=J('islands'),map=J('map');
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
 nav:['Maoiniú agus Cláir','Na hOileáin','Nuacht agus Folúntais','Foilseacháin','Fúinn','Teagmháil'],srch:'Cuardaigh',
 h1:'An Chuideachta Forbartha Áitiúil do na hoileáin amach ó chósta na hÉireann',
 lead:'Tacaíonn Comhar na nOileán CTR le pobail 29 oileán chónaithe, agus leis na Trí Leithinis in Iarthar Chorcaí, trí LEADER, SICAP, an Scéim Shóisialta Tuaithe agus cláir eile. Tá ár n-oifig ar Inis Oírr.',
 a1:'Maoiniú agus cláir',a2:'Déan teagmháil leis an oifig',callL:'Sprioc-ghlaonna LEADER',home:'Baile',
 progH:'Cláir',progT:['Clár','Cad a chuireann sé ar fáil','Teagmháil'],
 prog:[['LEADER 2023–2027','leader','Maoiniú do choistí pobail, comharchumainn, fiontair phobail agus daoine aonair.','Oifigigh forbartha, 099 75096'],
  ['Scéim Shóisialta Tuaithe','rss','Obair pháirtaimseartha agus tacaíocht ioncaim d’fheirmeoirí agus d’iascairí. Tá scéim phíolótach ann do chónaitheoirí tuaithe atá 50 bliain d’aois nó níos sine.','Máirín Ní Chonghaile, folíne 102'],
  ['SICAP 2024–2028','sicap','Tacaíocht do dhaoine agus do phobail faoi mhíbhuntáiste ar Oileáin na Gaillimhe agus ar Oileáin Iarthar Chorcaí.','An oifig, 099 75096'],
  ['An Scéim Siúlóide','walks','Maoiniú d’úinéirí agus d’úsáideoirí talún chun siúlóidí ceadaithe a fhorbairt agus a chothabháil.','Joe Ó Curraoin, folíne 100']],
 progA:'Gach clár agus tionscadal',
 islH:'Na hoileáin',islP:'Tá 2,961 duine ina gcónaí ar na 29 oileán seo, de réir Dhaonáireamh 2022.',islA:'Daonra, báid agus suíomhanna gréasáin',
 mapL:'Léarscáil d’oileáin chónaithe na hÉireann. Tá an t-eolas céanna sa liosta.',tabsL:'Roghnaigh contae',th:['Oileán','Daonra','Taisteal'],none:'',
 cen:'Daonra de réir Dhaonáireamh 2022. Tá méid gach ciorcail ag brath ar an daonra.',
 newsH:'Nuacht agus folúntais',newsA:'Gach fógra',repH:'Tuarascálacha',
 addr:'Inis Oírr, Oileáin Árann, Co. na Gaillimhe, H91 D27X',reg:'RCN 20067519<br>CRO 448764<br>CHY 17899',disc:'Séanadh',fund:'Maoinithe ag',map:'Léarscáil',vis:'Fís, misean agus luachanna',board:'Baill an Bhoird',arch:'Iarchláir',
 L:{crumb:'Cláir',title:'LEADER 2023–2027',lead:'Maoiniú chun fiontar nó tionscadal pobail a fhorbairt nó a fheabhsú ar na hoileáin agus sna Trí Leithinis.',ask:'Iarr foirm Léirithe Spéise le ríomhphost',
  whoH:'Cé atá incháilithe',whoP:'Tá an clár oscailte do na grúpaí seo ar Oileáin Dhún na nGall, Mhaigh Eo, na Gaillimhe agus Chorcaí, agus sna Trí Leithinis:',who:['Coistí pobail','Comharchumainn','Fiontair phobail','Daoine aonair atá ag forbairt fiontair nó tionscadail'],
  thH:'Téamaí maoinithe',thP:'Is as sprioc-ghlaonna a foilsíodh cheana na samplaí thíos. Tá téarmaí dá chuid féin ag gach glao nua.',
  themes:[['Forbairt Eacnamaíoch agus Cruthú Post',[['An Geilleagar Glas',''],['Éagsúlú Talmhaíochta',''],['Turasóireacht agus Áineas Tuaithe',''],['Forbairt Fiontraíochta',''],['Táirgeadh Bia Tuaithe',''],['Fiontair Shóisialta, Phobail agus Chomharchumainn','']]],
   ['Bonneagar Tuaithe agus Cuimsiú Sóisialta',[['Bonneagar Tuaithe','Ionaid phobail, siúlóidí, áiseanna spóirt, foirgnimh oidhreachta'],['Seirbhísí Inrochtana','Rochtain do dhaoine faoi mhíchumas, cúram leanaí, tionscnaimh bia áitiúil'],['Nascacht Dhigiteach a Bharrfheabhsú','Moil dhigiteacha, cianobair, scileanna digiteacha'],['Óige na Tuaithe','Moil óige, oiliúint agus meantóireacht, fiontraíocht óige']]],
   ['Forbairt Inbhuanaithe agus Athrú Aeráide',[['Forbairt Inbhuanaithe na Timpeallachta Tuaithe','Crainn dúchasacha, cosaint gnáthóg, múiríniú pobail'],['Acmhainn Athraithe Aeráide a Thógáil',''],['Maolú agus Oiriúnú don Athrú Aeráide','Fuinneamh in-athnuaite, insliú, luchtú feithiclí leictreacha, cosaint an chósta']]]],
  stH:'Iarratas a dhéanamh',stP:'Osclaítear maoiniú trí sprioc-ghlaonna, téama amháin agus grúpa oileán amháin ag an am. Tá trí chéim ann.',steps:[['Léiriú Spéise','Iarr an fhoirm ar an oifig agus seol ar ais í roimh an spriocdháta.'],['Seiceáil incháilitheachta','Sna glaonna is déanaí, cuireadh in iúl d’iarratasóirí laistigh de cheithre seachtaine tar éis an spriocdháta an raibh a dtionscadal incháilithe.'],['Iarratas iomlán','Tugtar cuireadh d’iarratasóirí incháilithe iarratas iomlán a dhéanamh faoin dara spriocdháta.']],
  caH:'Sprioc-ghlaonna',cth:['Glao','Stádas','Spriocdháta Léirithe Spéise','Iarratas iomlán','Buiséad','Deontas'],
  off:'Oifigigh Forbartha',heP:'Labhair le hoifigeach forbartha sula dtosaíonn tú ar an bhfoirm.'}},
en:{title:'Comhar na nOileán CTR',desc:'Funding, work and support for Ireland’s island communities and the Three Peninsulas in West Cork.',
 draft:'Draft for review. This site is not live yet.',skip:'Skip to content',menu:'Menu',navL:'Main menu',other:'Gaeilge',
 nav:['Funding and Programmes','The Islands','News and Vacancies','Publications','About','Contact'],srch:'Search',
 h1:'The Local Development Company for Ireland’s offshore islands',
 lead:'Comhar na nOileán CTR supports the communities of 29 inhabited islands, and the Three Peninsulas in West Cork, through LEADER, SICAP, the Rural Social Scheme and other programmes. Our office is on Inis Oírr.',
 a1:'Funding and programmes',a2:'Contact the office',callL:'LEADER targeted calls',home:'Home',
 progH:'Programmes',progT:['Programme','What it provides','Contact'],
 prog:[['LEADER 2023–2027','leader','Funding for community groups, co-operatives, community enterprises and individuals.','Development officers, 099 75096'],
  ['Rural Social Scheme','rss','Part-time work and income support for farmers and fishers. A pilot scheme is open to rural residents aged 50 or over.','Máirín Ní Chonghaile, ext. 102'],
  ['SICAP 2024–2028','sicap','Support for disadvantaged people and communities on the Galway Islands and West Cork Islands.','The office, 099 75096'],
  ['Walks Scheme','walks','Funding for landowners and land users to develop and maintain approved walking routes.','Joe Ó Curraoin, ext. 100']],
 progA:'All programmes and projects',
 islH:'The islands',islP:'2,961 people live on these 29 islands, according to Census 2022.',islA:'Population, ferries and websites',
 mapL:'Map of Ireland’s inhabited islands. The same information is in the list.',tabsL:'Choose a county',th:['Island','Population','Travel'],none:'',
 cen:'Population from Census 2022. Circle size reflects population.',
 newsH:'News and vacancies',newsA:'All notices',repH:'Reports',
 addr:'Inis Oírr, Aran Islands, Co. Galway, H91 D27X',reg:'RCN 20067519<br>CRO 448764<br>CHY 17899',disc:'Disclaimer',fund:'Funded by',map:'Map',vis:'Vision, mission and values',board:'Board members',arch:'Previous programmes',
 L:{crumb:'Programmes',title:'LEADER 2023–2027',lead:'Funding to develop or improve a business or community project on the islands and the Three Peninsulas.',ask:'Request an Expression of Interest form by email',
  whoH:'Who can apply',whoP:'The programme is open to the following on the Donegal, Mayo, Galway and Cork Islands and the Three Peninsulas:',who:['Community groups','Co-operatives','Community enterprises','Individuals developing an enterprise or project'],
  thH:'Funding themes',thP:'The examples below are from calls already published. Each new call has its own terms.',
  themes:[['Economic Development and Job Creation',[['The Green Economy',''],['Agricultural Diversification',''],['Rural Tourism and Recreation',''],['Enterprise Development',''],['Rural Food Production',''],['Social, Community and Co-operative Enterprises','']]],
   ['Rural Infrastructure and Social Inclusion',[['Rural Infrastructure','Community centres, walking trails, sports facilities, heritage buildings'],['Accessible Services','Access for people with disabilities, childcare, local food initiatives'],['Optimising Digital Connectivity','Digital hubs, remote working, digital skills'],['Rural Youth','Youth hubs, training and mentoring, youth enterprise']]],
   ['Sustainable Development and Climate Change',[['Sustainable Development of the Rural Environment','Native trees, habitat protection, community composting'],['Climate Change Capacity Building',''],['Climate Change Mitigation and Adaptation','Renewable energy, insulation, electric vehicle charging, coastal protection']]]],
  stH:'How to apply',stP:'Funding opens through targeted calls, each for a particular theme and group of islands. There are three steps.',steps:[['Expression of Interest','Request the form from our office and return it before the closing date.'],['Eligibility check','In the most recent calls, applicants were told within four weeks of the closing date whether their project was eligible.'],['Full application','Eligible applicants are invited to make a full application by a second closing date.']],
  caH:'Targeted calls',cth:['Call','Status','Expression of Interest due','Full application due','Budget','Grant'],
  off:'Development Officers',heP:'Please speak to a development officer before you start the form.'}}
};

// ---- Templates ----
function shell(l,key,body,o1={}){
  const {title:pt,desc:pd,extra='',section=key}=o1;
  const t=S[l],o=l==='ga'?'en':'ga',path=pages[key][l],up='../'.repeat(path.split('/').filter(Boolean).length)||'./';
  const P=(k,x=l,h='')=>`${up}${pages[k][x]}${h}`;
  const sec=(...k)=>k.includes(section);
  const nav=[[P('programmes'),sec('programmes','leader','rss','sicap','walks','cdo','projects','archive')],[P('islands'),sec('islands')],[P('news'),sec('news')],[P('pubs'),sec('pubs')],[P('about'),sec('about','board')],[P('contact'),sec('contact')]];
  const title=key==='home'?`${t.title} – ${l==='ga'?'Forbairt áitiúil ar na hoileáin':'Local development on the islands'}`:`${pt||t.L.title} – ${t.title}`;
  const desc=esc((pd||t.desc).replace(/<[^>]+>/g,''));
  const js=calls.map(c=>({id:c.id,open:c.open,close:c.close,area:c.area[l],closeText:date(c.close,l),openText:date(c.open,l)}));
  return `<!doctype html>
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}">${DRAFT||o1.noindex?'\n<meta name="robots" content="noindex">':''}
<link rel="alternate" hreflang="${o}" href="${P(key,o)}"><link rel="alternate" hreflang="${l}" href="${P(key)}">
<link rel="icon" href="${up}favicon.ico" sizes="32x32"><link rel="icon" href="${up}assets/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${up}assets/apple-touch-icon.png"><link rel="manifest" href="${up}site.webmanifest"><meta name="theme-color" content="#00527f">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website">
<link rel="preload" href="${up}fonts/alegreya.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${up}style.css"></head>
<body><a class="skip" href="#main">${t.skip}</a>
${DRAFT?`<div class="draft"><div class="wrap"><p>${t.draft}</p></div></div>`:''}
<header><div class="util"><div class="wrap"><p><a href="tel:+3539975096">099 75096</a><a href="mailto:fios@oileain.ie">fios@oileain.ie</a></p>
${key==='search'?'':`<form action="${P('search')}" role="search"><label for="q">${t.srch}</label><input id="q" name="q" type="search" autocomplete="off"><button>${t.srch}</button></form>`}
<a class="lang" href="${P(key,o)}" lang="${o}" hreflang="${o}">${t.other}</a></div></div>
<div class="wrap head"><a class="brand" href="${P('home')}"><img src="${up}assets/emblem.svg" alt="" width="64" height="64"><span>Comhar na<br>nOileán CTR</span></a>
<button class="menu" type="button" aria-expanded="false" aria-controls="nav">${t.menu}</button>
<nav class="nav" id="nav" aria-label="${t.navL}"><ul>${nav.map(([h,c],i)=>`<li><a href="${h}"${c?' aria-current="page"':''}>${t.nav[i]}</a></li>`).join('')}</ul></nav></div></header>
<main id="main">${relink(body({up,P}),P)}</main>
<footer><div class="wrap fg"><div><p class="fname">Comhar na nOileán CTR</p><p>${t.addr}<br><a href="https://www.google.com/maps/search/?api=1&amp;query=H91+D27X">${t.map}</a></p><p><a href="tel:+3539975096">099 75096</a><br><a href="mailto:fios@oileain.ie">fios@oileain.ie</a></p></div>
<ul><li><a href="${P('about')}">${t.vis}</a></li><li><a href="${P('board')}">${t.board}</a></li><li><a href="${P('archive')}">${t.arch}</a></li><li><a href="${P('disclaimer')}">${t.disc}</a></li></ul>
<ul><li><a href="https://www.facebook.com/comharnanoilean">Facebook</a></li><li><a href="https://www.instagram.com/comharnanoilean">Instagram</a></li></ul>
<p class="nums">${t.reg}</p></div></footer>
<script type="application/json" id="calls-data">${JSON.stringify(js).replace(/</g,'\\u003c')}</script><script src="${up}main.js" defer></script>${extra}</body></html>`;
}
const logos=(l,up)=>`<img src="${up}assets/ireland2040.webp" width="800" height="250" alt="${l==='ga'?'Rialtas na hÉireann, Tionscadal Éireann 2040. Arna chomhchistiú ag an Roinn Forbartha Tuaithe agus Pobail agus Gaeltachta':'Government of Ireland, Project Ireland 2040. Co-funded by the Department of Rural and Community Development and the Gaeltacht'}"><img src="${up}assets/orf.webp" width="500" height="279" alt="${l==='ga'?'Ár dTodhchaí Tuaithe':'Our Rural Future'}"><img class="eu" src="${up}assets/eu.webp" width="800" height="203" alt="${l==='ga'?'Arna chomhchistiú ag an Aontas Eorpach':'Co-funded by the European Union'}">`;
const funders=(l,up)=>`<section class="funders"><div class="wrap"><h2>${S[l].fund}</h2><div>${logos(l,up)}</div></div></section>`;
const latest=[...calls].sort((a,b)=>a.close<b.close?1:-1)[0];
const fallbackH=l=>l==='ga'?'Sprioc-ghlaonna LEADER.':'LEADER targeted calls.';
const fallbackP=l=>l==='ga'?`An ceann is déanaí: ${latest.area.ga}. Spriocdháta: ${date(latest.close,l)}.`:`Most recent: ${latest.area.en}. Closing date: ${date(latest.close,l)}.`;
const host=u=>u.replace(/^https?:\/\/(www\.)?/,'').split('/')[0];

const dotR=p=>+(3.2+Math.sqrt(p)*.62).toFixed(1);
const mapSvg=(l,live)=>`<svg class="map${live?' live':''}" viewBox="${live?'0 0 '+map.W+' '+map.H:'0 0 '+map.W+' '+map.H}" role="img" aria-label="${S[l].mapL}"><path class="land" d="${map.d}"/>
${Object.entries(counties).map(([c,v])=>`<text class="reg" data-c="${c}" x="${v.x}" y="${v.y}" text-anchor="end">${v[l]}</text>`).join('')}
${[...islands].sort((a,b)=>b.pop-a.pop).map(i=>`<circle class="dot" data-c="${i.county}" data-id="${i.id}" data-n="${i.ga}" cx="${map.pts[i.id][0]}" cy="${map.pts[i.id][1]}" r="${dotR(i.pop)}"/>`).join('')}<text class="maplab"></text></svg>`;
const islandBlock=l=>{const t=S[l];return `<section class="inside"><div class="wrap isl-grid"><div>${mapSvg(l,true)}<p class="note">${t.cen}</p></div>
<div><div class="tabs" role="group" aria-label="${t.tabsL}" hidden>${Object.entries(counties).map(([c,v])=>`<button type="button" data-c="${c}" aria-pressed="false">${v[l]}</button>`).join('')}</div>
${Object.entries(counties).map(([c,v])=>`<div class="county" data-c="${c}"><h2>${v[l]}</h2><table><thead><tr><th scope="col">${t.th[0]}</th><th scope="col" class="n">${t.th[1]}</th><th scope="col">${islands.some(i=>i.county===c&&i.travel.length)?t.th[2]:''}</th><th scope="col">${islands.some(i=>i.county===c&&i.web)?(l==='ga'?'Suíomh':'Website'):''}</th></tr></thead><tbody>${islands.filter(i=>i.county===c).map(i=>`<tr data-id="${i.id}"><th scope="row"><b lang="ga">${i.ga}</b><span lang="en">${i.en}</span></th><td class="n">${i.pop}</td><td>${i.travel.map(u=>`<a href="${u}">${host(u)}</a>`).join(' ')}</td><td>${i.web?`<a href="${i.web}">${host(i.web)}</a>`:''}</td></tr>`).join('')}</tbody></table></div>`).join('')}</div></div></section>`};
const reportList=l=>`<ul class="list">${reports.map(n=>`<li><a href="${pickL(n.link,l)}">${n[l]}</a><small>${n.note[l]}</small></li>`).join('')}</ul>`;

const home=l=>({up,P})=>{const t=S[l];
return `<section class="intro"><div class="wrap"><div><h1>${t.h1}</h1><p class="lead">${t.lead}</p><p class="acts"><a class="btn" href="${P('programmes')}">${t.a1}</a><a href="${P('contact')}">${t.a2}</a></p></div>
<figure><img src="${up}assets/inis-oirr.webp" alt="${l==='ga'?'Tithe agus Caisleán Uí Bhriain os cionn an chladaigh ar Inis Oírr':'Houses and O’Brien’s Castle above the shore on Inis Oírr'}" width="960" height="576"><figcaption>Inis Oírr</figcaption></figure></div></section>
<div class="wrap"><div class="notice"><h2>${t.callL}</h2><p><strong data-call-h>${fallbackH(l)}</strong> <span data-call-p>${fallbackP(l)}</span></p><a href="${P('leader',l,'#glaonna')}">${l==='ga'?'Sonraí na nglaonna':'Call details'}</a></div></div>
<section><div class="wrap"><h2>${t.progH}</h2><table class="prog"><thead><tr>${t.progT.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${t.prog.map(p=>`<tr><th scope="row"><a href="${P(p[1])}">${p[0]}</a></th><td>${p[2]}</td><td>${p[3]}</td></tr>`).join('')}</tbody></table><p class="more"><a href="${P('programmes')}">${t.progA}</a></p></div></section>
<section class="tint"><div class="wrap news"><div><h2>${t.newsH}</h2><ul class="list dated">${news.map(n=>`<li><time datetime="${n.date}">${date(n.date,l)}</time><a href="${n.link}">${n[l]}</a></li>`).join('')}</ul><p class="more"><a href="${P('news')}">${t.newsA}</a></p></div>
<div><h2>${t.repH}</h2>${reportList(l)}<p class="more"><a href="${P('pubs')}">${PAGES[l].pubs.title}</a></p></div></div></section>
<section><div class="wrap home-isl"><div><h2>${t.islH}</h2><p>${t.islP}</p><dl>${Object.entries(counties).map(([c,v])=>`<dt><a href="${P('islands',l,'#'+c)}">${v[l]}</a></dt><dd>${islands.filter(i=>i.county===c).map(i=>l==='ga'?i.ga:i.en).join(', ')}</dd>`).join('')}</dl><p class="more"><a href="${P('islands')}">${t.islA}</a></p></div>${mapSvg(l,false)}</div></section>
${funders(l,up)}`};

// ---- Inside pages ----
const crumb=(l,P,cs)=>`<nav class="crumb" aria-label="${l==='ga'?'Conair':'Breadcrumb'}"><a href="${P('home')}">${S[l].home}</a>${cs.map(([k,n])=>`<a href="${P(k)}">${n}</a>`).join('')}</nav>`;
const PROG=['leader','rss','sicap','walks','cdo','projects'];
const progName=(l,k)=>k==='leader'?S[l].L.title:PAGES[l][k].title;
const progNav=(l,P,key)=>`<nav class="sub" aria-label="${PAGES[l].programmes.title}"><h2>${PAGES[l].programmes.title}</h2><ul>${PROG.map(k=>`<li><a href="${P(k)}"${k===key?' aria-current="page"':''}>${progName(l,k)}</a></li>`).join('')}</ul></nav>`;
const mail=(n,x)=>`<a href="mailto:${n}@oileain.ie">${n}@oileain.ie</a>`;
const leader=l=>({up,P})=>{const t=S[l],L=t.L,C=PAGES[l].contact;const off=[5,6,7];return head(l,P,L.title,L.lead,[['programmes',PAGES[l].programmes.title]])+`<section class="inside"><div class="wrap cols"><div class="prose">
<div class="notice in"><p><strong data-call-h>${fallbackH(l)}</strong> <span data-call-p>${fallbackP(l)}</span></p></div>
<h2>${L.whoH}</h2><p>${L.whoP}</p><ul>${L.who.map(x=>`<li>${x}</li>`).join('')}</ul>
<h2>${L.stH}</h2><p>${L.stP}</p><ol>${L.steps.map(s=>`<li><b>${s[0]}.</b> ${s[1]}</li>`).join('')}</ol>
<p><a href="mailto:fios@oileain.ie?subject=${encodeURIComponent(l==='ga'?'LEADER: foirm Léirithe Spéise':'LEADER: Expression of Interest form')}">${L.ask}</a></p>
<h2>${L.thH}</h2><p>${L.thP}</p>${L.themes.map(([h,x])=>`<h3>${h}</h3><ul>${x.map(y=>`<li>${y[0]}${y[1]?`: ${y[1].charAt(0).toLowerCase()+y[1].slice(1)}`:''}</li>`).join('')}</ul>`).join('')}</div>
<aside><div class="who"><h2>${C.title}</h2><p>${L.heP}</p><p class="rl">${L.off}</p><ul>${off.map(i=>`<li><b>${C.people[i][0]}</b><br>${LINES[i][0]?`099 75096, ${C.ext} ${LINES[i][0]}<br>`:''}${mail(LINES[i][1])}</li>`).join('')}</ul></div>${progNav(l,P,'leader')}</aside></div></section>
<section class="calls" id="glaonna"><div class="wrap"><h2>${L.caH}</h2><div class="tbl"><table><thead><tr>${L.cth.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${calls.map(c=>`<tr><th scope="row"><a href="${c.link}">${c.area[l]}</a><span>${c.theme[l]}</span></th><td data-l="${L.cth[1]}"><span class="st" data-pill="${c.id}"></span></td><td data-l="${L.cth[2]}">${date(c.close,l)}</td><td data-l="${L.cth[3]}">${date(c.full,l)}</td><td data-l="${L.cth[4]}">${c.budget}</td><td data-l="${L.cth[5]}">${pickL(c.range,l)}</td></tr>`).join('')}</tbody></table></div></div></section>
${funders(l,up)}`};

const head=(l,P,title,lead,crumbs=[])=>`<div class="top"><div class="wrap">${crumb(l,P,crumbs)}<h1${title.length>60?' class="long"':''}>${title}</h1>${lead?`<p class="lead">${lead}</p>`:''}</div></div>`;
const docL=(l,x)=>l==='ga'?x[1]:x[0];
const caseList=l=>`<ul>${CASES.map(c=>`<li><a href="${c[3]}">${c[0]?docL(l,c)+', '+c[2]:(l==='ga'?'Comhar na nOileán, ':'Comhar na nOileán, ')+c[2]}</a></li>`).join('')}</ul>`;
const prose=(l,k,crumbs)=>({P,up})=>{const p=PAGES[l][k];const b=p.body.replace('{{cases}}',caseList(l)).replace(/<table/g,'<table');
 return head(l,P,p.title,p.lead,crumbs)+`<section class="inside"><div class="wrap ${p.side?'cols':''}"><div class="prose">${b}</div>${p.side?`<aside><div class="who"><h2>${p.sideH}</h2>${p.side.replace('{{board}}',`<a href="${P('board')}">${p.boardL}</a>`)}</div>${PROG.includes(k)?progNav(l,P,k):''}</aside>`:''}</div></section>${k==='sicap'?`<section class="funders"><div class="wrap"><h2>${S[l].fund}</h2><img class="strip" src="${up}assets/sicap-strip.webp" width="1400" height="283" alt="${l==='ga'?'Tá SICAP á chómhaoiniú ag Rialtas na hÉireann, tríd an Roinn Forbartha Tuaithe agus Pobail agus Gaeltachta, agus ag an Aontas Eorpach trí Chiste Sóisialta na hEorpa Plus faoin gClár Fostaíochta, Cuimsithe, Scileanna agus Oiliúna (EIST) 2021–2027':'SICAP is co-funded by the Irish Government, through the Department of Rural and Community Development and the Gaeltacht, and the European Union through the European Social Fund Plus under the Employment, Inclusion, Skills and Training (EIST) Programme 2021–2027'}"></div></section>`:''}`};
const progC=l=>[['programmes',PAGES[l].programmes.title]];
const B={
 programmes:l=>({P})=>{const p=PAGES[l].programmes;return head(l,P,p.title,p.lead)+`<section class="inside"><div class="wrap"><dl class="plist">${p.rows.map(r=>`<dt><a href="${P(r[2])}">${r[0]}</a></dt><dd>${r[1]}</dd>`).join('')}</dl><p class="more">${p.old} <a href="${P('archive')}">${p.oldL}</a></p></div></section>`},
 rss:l=>prose(l,'rss',progC(l)),sicap:l=>prose(l,'sicap',progC(l)),walks:l=>prose(l,'walks',progC(l)),cdo:l=>prose(l,'cdo',progC(l)),projects:l=>prose(l,'projects',progC(l)),
 about:l=>prose(l,'about'),disclaimer:l=>prose(l,'disclaimer'),
 islands:l=>({P})=>head(l,P,PAGES[l].islands.title,PAGES[l].islands.lead)+islandBlock(l),
 news:l=>({P})=>{const p=PAGES[l].news;const posts=A.items.filter(i=>i.kind==='post').sort((a,b)=>a.date<b.date?1:-1);
  const tt=i=>i.title[l];
  const row=i=>`<li><time datetime="${i.date}">${date(i.date,l)}</time><a href="${P(i.key)}">${tt(i)}</a></li>`;
  const now=posts.filter(i=>i.date>='2024'),old=posts.filter(i=>i.date<'2024');
  return head(l,P,p.title,p.lead)+`<section class="inside"><div class="wrap news-all"><label class="find" hidden><span>${p.find}</span><input type="search" autocomplete="off" data-find></label><ul class="list dated">${now.map(row).join('')}</ul><h2>${p.old}</h2><ul class="list dated">${old.map(row).join('')}</ul><p data-none hidden>${p.none}</p></div></section>`},
 pubs:l=>({P})=>{const p=PAGES[l].pubs;const slug=A.issues;return head(l,P,p.title,p.lead+' '+p.pdf)+`<section class="inside"><div class="wrap pubs"><div><h2>${p.rep}</h2>${reportList(l)}<h2>${p.cases}</h2>${caseList(l).replace('<ul>','<ul class="list">')}</div><div><h2>${p.sli}</h2><p>${p.sliP}</p><ul class="list">${SLI.map(x=>`<li>${l==='ga'?`<a href="${x[2]}">${x[0]}</a> <small><a class="plainl" href="${x[3]}" lang="en">English</a></small>`:`<a href="${x[3]}">${x[1]}</a> <small><a class="plainl" href="${x[2]}" lang="ga">Gaeilge</a></small>`}</li>`).join('')}</ul><h2>${p.old}</h2><ul class="issues">${slug.map(x=>`<li><a href="${x.url}">${p.issue} ${x.n}<span>${x.when[l]}</span></a></li>`).join('')}</ul></div></div></section>`},
 board:l=>({P})=>{const p=PAGES[l].board;return head(l,P,p.title,p.lead,[['about',PAGES[l].about.title]])+`<section class="inside"><div class="wrap board">${p.groups.map(([h,m])=>`<div><h2>${h}</h2><ul>${m.map(([n,r])=>`<li><b>${n}</b><span>${r}</span></li>`).join('')}</ul></div>`).join('')}</div></section>`},
 contact:l=>({P,up})=>{const p=PAGES[l].contact,t=S[l];return head(l,P,p.title,p.lead)+`<section class="inside"><div class="wrap office"><div><h2>${p.office}</h2><p>Comhar na nOileán CTR<br>${t.addr.replace(/, /g,'<br>')}</p></div><div><h2>${p.reach}</h2><p><a href="tel:+3539975096">099 75096</a><br><a href="mailto:fios@oileain.ie">fios@oileain.ie</a></p><p><a href="https://www.google.com/maps/search/?api=1&amp;query=H91+D27X">${p.map}</a></p></div></div></section><section class="calls staff"><div class="wrap"><h2>${p.staff}</h2><div class="tbl"><table><thead><tr>${p.th.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${p.people.map(([n,r],i)=>`<tr><th scope="row"><b>${n}</b></th><td>${r}</td><td>${LINES[i][0]===null?'':`<a href="tel:+3539975096">099 75096</a>${LINES[i][0]?`, ${p.ext} ${LINES[i][0]}`:''}`}</td><td><a href="mailto:${LINES[i][1]}@oileain.ie">${LINES[i][1]}@oileain.ie</a></td></tr>`).join('')}</tbody></table></div></div></section>`},
 archive:l=>({P})=>{const p=PAGES[l].archive;const li=n=>`<li><a href="${P(n.key)}">${n.title[l]}</a>${n.kids.length?`<ul>${n.kids.map(li).join('')}</ul>`:''}</li>`;return head(l,P,p.title,p.lead,progC(l))+`<section class="inside"><div class="wrap tree"><ul>${A.tree.map(li).join('')}</ul></div></section>`},
 search:l=>({P,up})=>{const p=PAGES[l].search;return head(l,P,p.title,'')+`<section class="inside"><div class="wrap"><label class="find big-find"><span>${p.label}</span><input type="search" autocomplete="off" data-search="${up}search-${l}.json" data-root="${up}" data-none="${esc(p.none)}" data-type="${esc(p.type)}"></label><div aria-live="polite" data-results><p>${p.type}</p></div></div></section>`}
};
const archPage=(l,i)=>({P,up})=>{const p=PAGES[l].archive,parent=i.kind==='post'?['news',PAGES[l].news.title]:['archive',p.title];
 return head(l,P,i.title[l],i.kind==='post'?date(i.date,l):'',[parent])+`<section class="inside"><div class="wrap"><div class="prose old">${i.kind==='post'&&i.date>='2026'?'':`<p class="oldnote">${p.note}</p>`}${i.html.replace(/\{\{up\}\}/g,up)}</div></div></section>`};

fs.rmSync('docs',{recursive:true,force:true});
const strip=h=>h.replace(/<(style|script|svg)[\s\S]*?<\/\1>/g,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&#(\d+);/g,(m,n)=>String.fromCodePoint(+n)).replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
let count=0;const index={ga:[],en:[]};
const write=(k,l,html)=>{const d='docs/'+pages[k][l];fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'index.html',html);count++;
 if(k!=='search'){const main=html.slice(html.indexOf('<main'),html.indexOf('</main>'));index[l].push([html.match(/<title>(.*) – [^–]*<\/title>/)[1],pages[k][l],strip(main.slice(main.indexOf('</h1>'))).slice(0,2500),k.startsWith('a:')?1:0])}};
for(const l of ['ga','en']){
 write('home',l,shell(l,'home',home(l)));write('leader',l,shell(l,'leader',leader(l),{desc:S[l].L.lead}));
 for(const k in B)write(k,l,shell(l,k,B[k](l),{title:PAGES[l][k].title,desc:PAGES[l][k].lead}));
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
