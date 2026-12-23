// Turns the saved copy of the old oileain.ie into clean archive pages.
import fs from 'node:fs';
const dec=s=>s.replace(/&#(\d+);/g,(m,n)=>String.fromCodePoint(+n)).replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"');
export const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const IMG=JSON.parse(fs.readFileSync('content/archive-images.json','utf8'));
// Old pages rewritten as new pages, so not repeated in the archive
const REWRITTEN=/^\/($|claracha-programmes\/($|leader-2023|sicap-2024|sceim-|an-sceim|riarachan-ar-son-maoiniu)|tionscadail|na-hoileain|escape|foilseachain|cartlann-archive|posts-page|vision|baile-home|seanadh|iar-chlaracha-previous-programmes\/$)/;
const VOID=['br','hr','img'];const KEEP=new Set(['p','strong','em','br','ul','ol','li','a','table','thead','tbody','tr','td','th','h2','h3','h4','img','blockquote','sup','hr']);
const MAP={h1:'h2',b:'strong',i:'em'};
export function clean(html){
 html=html.replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style)[\s\S]*?<\/\1>/gi,'');
 html=html.replace(/<iframe[^>]*src="([^"]+)"[\s\S]*?<\/iframe>/gi,(m,u)=>/youtube|vimeo/.test(u)?`<p><a href="${u.replace('/embed/','/watch?v=').replace(/\?feature.*/,'')}">Físeán / Video</a></p>`:'');
 let out='';const stack=[];
 for(const tok of html.match(/<[^>]+>|[^<]+/g)||[]){
  const m=tok.match(/^<(\/)?([a-z0-9]+)([^>]*)>$/i);
  if(!m){out+=tok.replace(/\s+/g,' ');continue}
  let t=m[2].toLowerCase();t=MAP[t]||t;const at=n=>(m[3].match(new RegExp(`\\b${n}="([^"]*)"`,'i'))||[])[1];
  if(!KEEP.has(t))continue;
  if(m[1]){const i=stack.lastIndexOf(t);if(i<0)continue;while(stack.length>i){const x=stack.pop();if(x!=='!a')out+=`</${x==='table'?'table></div':x}>`}continue}
  if(t==='img'){const k=dec(at('src')||'').split('uploads/').pop().replace(/-\d+x\d+(\.\w+)$/,'$1');if(IMG[k])out+=`<img src="{{up}}assets/${IMG[k]}" alt="${esc(dec(at('alt')||''))}">`;continue}
  if(VOID.includes(t)){out+=`<${t}>`;continue}
  if(t==='a'){let u=dec(at('href')||'').trim();const sl=u.match(/safelinks\.protection\.outlook\.com\/\?url=([^&]+)/);if(sl)u=decodeURIComponent(sl[1]);
   if(/^[^\s:\/]+@[^\s\/]+$/.test(u))u='mailto:'+u;
   if(!/^(https?:\/\/[^\s]+|mailto:[^\s]+|tel:.*)$/.test(u)){stack.push('a!');stack.pop();continue}
   out+=`<a href="${esc(u)}">`;stack.push('a');continue}
  if(['p','h2','h3','h4'].includes(t)&&['p','h2','h3','h4'].includes(stack[stack.length-1])){out+=`</${stack.pop()}>`}
  const cs=['colspan','rowspan'].map(n=>at(n)?` ${n}="${+at(n)||1}"`:'').join('');
  out+=t==='table'?'<div class="tbl"><table>':`<${t}${t==='td'||t==='th'?cs:''}>`;stack.push(t);
 }
 while(stack.length){const x=stack.pop();out+=`</${x==='table'?'table></div':x}>`}
 let prev;do{prev=out;out=out.replace(/<(strong|em|p|h2|h3|h4|li|ul|ol|a|sup)(?: [^>]*)?>(\s|&nbsp;|<br>)*<\/\1>/g,' ').replace(/<\/strong>(\s*)<strong>/g,'$1').replace(/<\/em>(\s*)<em>/g,'$1')}while(out!==prev);
 out=out.replace(/<(h[234])>\s*<strong>([\s\S]*?)<\/strong>\s*<\/\1>/g,'<$1>$2</$1>').replace(/(<br>\s*){3,}/g,'<br><br>').replace(/&nbsp;/g,' ');
 return out.trim();
}
const TT={ // hand-written titles, by the last part of the old address
'426':['Oibrí forbartha líonra réigiúnach: Feirmeoireacht Shóisialta','Regional network development worker: Social Farming'],
'leader-2014-2020-2':['LEADER 2014–2022: Tograí ceadaithe','LEADER 2014–2022: Approved projects'],
'clar-idirthreimhseach-leader-transitional-leader-programme':['Clár Idirthréimhseach LEADER','Transitional LEADER Programme'],
'spriocghlaochanna-oscailte-go-dti-targeted-calls-open-until-31-01-2017':['Sprioc-ghlaonna go dtí 31/01/2017','Targeted calls until 31/01/2017'],
'targeted-call-18-04-17-12-05-17':['Sprioc-ghlao 18/04/17 – 12/05/17','Targeted call 18/04/17 – 12/05/17'],
'co-chorcai-tionscnamh-um-fhorbairt-phobail-2018-co-cork-community-development-initiative-2018':['Co. Chorcaí: Tionscnamh um Fhorbairt Phobail 2018','Co. Cork: Community Development Initiative 2018'],
'riarachan-ar-son-administration-on-behalf-of-comhdhail-oileain-na-heireann':['Riarachán ar son Chomhdháil Oileáin na hÉireann','Administration on behalf of Comhdháil Oileáin na hÉireann'],
'mayo-islands-targeted-closed-call-renewable-energy-1st-november-30th-november-2018':['Sprioc-ghlao Fuinneamh In-athnuaite: Samhain 2018','Targeted call, Renewable Energy: November 2018'],
'previous-closed-calls':['Sprioc-ghlaonna atá thart','Previous targeted calls'],
'sprioc-ghlaoch-ata-thart-previous-targeted-calls-that-are-finished':['Sprioc-ghlaonna go dtí 31/01/2017','Targeted calls until 31/01/2017'],
'sprioc-ghlaoch-leader-targeted-call-leader':['Sprioc-ghlaonna 30/10/18 – 07/12/18','Targeted calls 30/10/18 – 07/12/18'],
'sicap-you-tube-video-leaflet':['Físeán SICAP','SICAP video'],'sicap-2018-2022-2':['SICAP 2018–2023','SICAP 2018–2023'],'sicap':['SICAP 2015–2017','SICAP 2015–2017'],'leader-2014-2020':['LEADER 2014–2022','LEADER 2014–2022'],
'lcdp':['LCDP: Clár Forbartha Áitiúla agus Pobail','LCDP: Local and Community Development Programme'],
'iarthar-chorcai-west-cork':['Iarthar Chorcaí','West Cork'],
'clar-forbartha-tuaithe-rural-development-programme-2007-2013':['LEADER: Clár Forbartha Tuaithe 2007–2013','LEADER: Rural Development Programme 2007–2013'],
'deontais-leader-ceadaithe-go-data-ag-comhar-na-noilean-leader-grants-approved-to-date-by-comhar-na-noilean':['Deontais LEADER ceadaithe','LEADER grants approved'],
'targeted-call-cork-islands':['Sprioc-ghlao LEADER: Oileáin Chorcaí','LEADER targeted call: Cork Islands'],
'glao-sprioc-dhirithe-oileain-dhun-na-ngall':['Dhá sprioc-ghlao LEADER: Oileáin Dhún na nGall','Two LEADER targeted calls: Donegal Islands'],
'sceim-soisialta-tuaithe-sst':['Scéim Shóisialta Tuaithe: trí fholúntas','Rural Social Scheme: three vacancies'],
'rft-for-development-officer-for-phase-two-of-the-blueway-for-the-small-islands-of-donegal':['Tairiscintí: Oifigeach Forbartha do Bhealach Gorm oileáin bheaga Dhún na nGall','Tender: Development Officer for the Blueway for the small islands of Donegal'],
'targeted-call-galway-islands-sprioc-ghlaoch-oileain-na-gaillimhe':['Sprioc-ghlao LEADER: Oileáin na Gaillimhe','LEADER targeted call: Galway Islands'],
'targeted-call-mayo-islands-sprioc-ghlaoch-oileain-mhaigh-eo':['Sprioc-ghlao LEADER: Oileáin Mhaigh Eo','LEADER targeted call: Mayo Islands'],
'sprioc-ghlaoch-oileain-na-gaillimhe-targeted-call-galway-islands':['Sprioc-ghlao LEADER: Oileáin na Gaillimhe, 2024','LEADER targeted call: Galway Islands, 2024'],
'post-oifigeach-forbartha-oileain-dhun-na-ngall':['Folúntas: Oifigeach Forbartha, Oileáin Dhún na nGall','Vacancy: Development Officer, Donegal Islands'],
'rft-for-the-provision-of-a-video-to-promote-outdoor-activity-on-the-offshore-islands-in-donegal-mayo-galway-and-cork-out-and-about-on-the-offshore-islands':['Tairiscintí: físeán ar ghníomhaíochtaí amuigh faoin aer ar na hoileáin','Tender: video to promote outdoor activity on the offshore islands'],
'eip-glaoch-ar-fheirmeoiri-an-oileain-calling-island-farmers':['EIP: Glao ar fheirmeoirí na n-oileán','EIP: Calling island farmers'],
'leader-food-initiative-projects-for-artisan-micro-and-small-food-producers':['Tionscnamh Bia LEADER do tháirgeoirí beaga bia','LEADER Food Initiative for artisan, micro and small food producers'],
'fastnet-film-festival-an-gearrscannan-gaeilge-is-fearr-best-irish-language-short-film':['Fastnet Film Festival: An Gearrscannán Gaeilge is Fearr','Fastnet Film Festival: Best Irish Language Short Film'],
'comhar-na-noilean-announce-funding-boost-for-social-enterprises':['Maoiniú breise d’fhiontair shóisialta','Funding boost for social enterprises'],
'west-cork-lcdc-community-development-initiative-2018':['LCDC Iarthar Chorcaí: Tionscnamh um Fhorbairt Phobail 2018','West Cork LCDC: Community Development Initiative 2018'],
'important-notice-regarding-right-of-way':['Fógra tábhachtach faoi cheart slí','Important notice regarding right of way'],
'734-2':['Cruinniú d’fheirmeoirí, Ionad an Chroisbhealaigh, Árainn Mhór','Meeting for farmers, Ionad an Chroisbhealaigh, Árainn Mhór'],
'calling-all-farmers-meeting-in-inishbofin-community-centre-in-regards-to-european-innovation-partnerships-applications':['Cruinniú d’fheirmeoirí, Inis Bó Finne','Meeting for farmers, Inishbofin'],
'post-lan-aimseartha-riarthoir-saoire-maithreachais':['Folúntas: Riarthóir lánaimseartha (saoire mháithreachais)','Vacancy: Full-time administrator (maternity leave)'],
'5-spas-nua-ar-an-sceim-soisialta-tuaithe-5-new-places-for-rural-social-scheme':['Cúig áit nua ar an Scéim Shóisialta Tuaithe','Five new places on the Rural Social Scheme'],
'preas-raiteas-costas-ailiniu-le-polasaithe-rialtais-comhlacht-na-noilean-doite':['Preasráiteas: Costas ailínithe le polasaithe rialtais (Gaeilge)','Press release: The cost of complying with government policy (in Irish)'],
'press-release-the-cost-of-complying-with-government-policy-galway-island-company-sacrificed':['Preasráiteas: Costas ailínithe le polasaithe rialtais (Béarla)','Press release: The cost of complying with government policy'],
'preas-raiteas-eileamh-ar-oileain-na-heireann-a-aithint-mar-fho-reigiun-ar-leith-press-statement-a-call-for-the-irish-islands-to-be-recognised-as-a-specific-standalone-sub-regional-area':['Preasráiteas: Éileamh go n-aithneofaí na hoileáin mar fho-réigiún ar leith','Press statement: A call for the islands to be recognised as a standalone sub-region'],
'suirbhe-do-sholathrai-turasoireachta-ar-na-hoileain-amach-on-gcosta-survey-for-tourism-providers-on-the-offshore-islands':['Suirbhé do sholáthraithe turasóireachta agus do ghnóanna beaga','Survey for tourism providers and small businesses'],
'sicap-imeachtai-events':['SICAP: Imeachtaí','SICAP: Events']};
function titles(raw,path){

 if(/iarthar-chorcai-west-cork\/iarthar-chorcai-west-cork\/$/.test(path))return {ga:'Iarthar Chorcaí: toghranna',en:'West Cork: electoral divisions'};
 const k=path.split('/').filter(Boolean).pop();if(TT[k])return {ga:esc(TT[k][0]),en:esc(TT[k][1])};
 const t=esc(dec(raw).trim().replace(/\s+/g,' '));
 const p=t.split(/\s*(?:\/|\\)\s*(?=[^\d])/);
 if(p.length===2&&p[0].length>3&&p[1].length>3&&!/\d$/.test(p[0].slice(-1)+'x'.slice(1)))return {ga:p[0].replace(/\s*[–:]\s*$/,'').trim(),en:p[1].trim()};
 return {ga:t,en:t};
}
export function loadArchive(){
 const d=JSON.parse(fs.readFileSync('backup/oileain-ie-content.json','utf8'));const seen=new Set(),items=[];
 for(const [kind,list] of [['page',d.pages],['post',d.posts]])for(const x of list){
  const path=new URL(x.link).pathname;if(kind==='page'&&REWRITTEN.test(path))continue;
  const segs=path.split('/').filter(Boolean);let slug=segs[segs.length-1].slice(0,60).replace(/-+$/,'');while(seen.has(kind+slug))slug+='-2';seen.add(kind+slug);
  items.push({kind,path,slug,key:'a:'+kind+':'+slug,title:titles(x.title,path),date:(x.date||x.mod).slice(0,10),html:clean(x.html)})}
 const tree=[],nodes=items.filter(i=>i.kind==='page').sort((a,b)=>a.path.length-b.path.length);nodes.forEach(n=>n.kids=[]);
 for(const n of nodes){const par=nodes.filter(p=>p!==n&&n.path.startsWith(p.path)).sort((a,b)=>b.path.length-a.path.length)[0];(par?par.kids:tree).push(n)}
 const arch=d.pages.find(p=>p.link.includes('/cartlann-archive/')).html;const issues=[];
 for(const m of arch.matchAll(/<a[^>]*href="([^"]+\.pdf)"[^>]*>([\s\S]*?)<\/a>/g)){const t=dec(m[2].replace(/<[^>]+>/g,''));const n=+t.match(/Eagrán\s*0?(\d+)/)[1];const g=t.split(/\s*\/\s*|,\s*(?=Issue)/);const w=s=>s.replace(/^(Eagrán|Issue)\s*\d+,?\s*/i,'').replace(/^\w/,c=>c.toUpperCase());issues.push({n,url:m[1].replace('http:','https:'),when:{ga:w(g[0]),en:w(g[1]||g[0])}})}
 return {items,tree,issues};
}
