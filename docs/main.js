// Works out which LEADER calls are open today (Irish time), so nobody has to edit the page when a call opens or closes.
// To see how the site looks on another day, add ?date=2026-04-01 to the address.
function start(){
  const root=document.documentElement; root.classList.add('js');
  const lang=root.lang, ga=lang==='ga';
  const T=ga?{open:'Ar oscailt',soon:'Le hoscailt',closed:'Dúnta'}:{open:'Open',soon:'Opens soon',closed:'Closed'};
  const q=new URLSearchParams(location.search).get('date');
  const today=window.__date||(/^\d{4}-\d\d-\d\d$/.test(q||'')?q:new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Dublin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()));
  const el=document.getElementById('calls-data');
  if(el){
    const calls=JSON.parse(el.textContent);
    const st=c=>today<c.open?'soon':today<=c.close?'open':'closed';
    const open=calls.filter(c=>st(c)==='open'), soon=calls.filter(c=>st(c)==='soon');
    const last=calls.filter(c=>st(c)==='closed').sort((a,b)=>a.close<b.close?1:-1)[0];
    root.classList.toggle('call-open',open.length>0);
    const uniq=a=>[...new Set(a)];
    let h,p;
    if(open.length){
      const lines=uniq(open.sort((x,y)=>x.close<y.close?-1:1).map(c=>ga?`${c.area}: go dtí ${c.closeText}`:`${c.area}: until ${c.closeText}`));
      h=ga?(open.length>1?`Tá ${open.length} sprioc-ghlao LEADER ar oscailt anois`:'Tá sprioc-ghlao LEADER ar oscailt anois')
          :(open.length>1?`${open.length} LEADER targeted calls are open now`:'A LEADER targeted call is open now');
      p=lines.join('. ')+'.';
    }else if(soon.length){
      const n=soon.sort((a,b)=>a.open<b.open?-1:1)[0];
      h=ga?'Osclófar sprioc-ghlao LEADER go luath':'A LEADER targeted call opens soon';
      p=ga?`${n.area}, ón ${n.openText}.`:`${n.area}, from ${n.openText}.`;
    }else{
      h=ga?'Níl aon sprioc-ghlao LEADER ar oscailt faoi láthair':'No LEADER targeted call is open at the moment';
      p=last?(ga?`An ceann is déanaí: ${last.area}. Dúnadh é ar an ${last.closeText}.`:`The most recent was for the ${last.area} and closed on ${last.closeText}.`):'';
    }
    document.querySelectorAll('[data-call-h]').forEach(e=>e.textContent=h+'.');
    document.querySelectorAll('[data-call-p]').forEach(e=>e.textContent=p);
    calls.forEach(c=>{const e=document.querySelector(`[data-pill="${c.id}"]`);if(e){const s=st(c);e.textContent=T[s];e.className='st '+s}});
  }
  const mb=document.querySelector('.menu'),nav=document.querySelector('.nav');
  mb.onclick=()=>{const o=nav.classList.toggle('show');mb.setAttribute('aria-expanded',o)};
  addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('show')){nav.classList.remove('show');mb.setAttribute('aria-expanded',false);mb.focus()}});

  const map=document.querySelector('.map.live');
  if(map){
    const lab=map.querySelector('.maplab'), dots=[...map.querySelectorAll('.dot')];
    const pick=c=>{
      document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c));
      document.querySelectorAll('.county').forEach(s=>s.hidden=s.dataset.c!==c);
      dots.forEach(d=>d.classList.toggle('on',d.dataset.c===c));
      map.querySelectorAll('.reg').forEach(r=>r.classList.toggle('on',r.dataset.c===c));
      hi();
    };
    const hi=id=>{
      dots.forEach(d=>d.classList.toggle('hi',d.dataset.id===id));
      const d=dots.find(x=>x.dataset.id===id);
      lab.textContent=d?d.dataset.n:'';
      if(d){lab.setAttribute('x',+d.getAttribute('cx')+ +d.getAttribute('r')+7);lab.setAttribute('y',+d.getAttribute('cy')+6)}
    };
    document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>pick(b.dataset.c));
    dots.forEach(d=>{d.onclick=()=>{pick(d.dataset.c);hi(d.dataset.id)};d.onmouseenter=()=>hi(d.dataset.id);d.onmouseleave=()=>hi()});
    map.querySelectorAll('.reg').forEach(r=>r.onclick=()=>pick(r.dataset.c));
    document.querySelectorAll('.county tbody tr').forEach(r=>{r.onmouseenter=()=>hi(r.dataset.id);r.onmouseleave=()=>hi();r.onfocus=()=>hi(r.dataset.id)});
    document.querySelector('.tabs').hidden=false;
    const go=()=>{const h=location.hash.slice(1);pick(['dg','me','g','ck'].includes(h)?h:'g')};
    addEventListener('hashchange',go);go();
  }
  // Find a notice on the news page
  const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const f=document.querySelector('[data-find]');
  if(f){
    f.closest('label').hidden=false;
    f.oninput=()=>{const w=plain(f.value).split(/\s+/).filter(Boolean);let n=0;document.querySelectorAll('.news-all li').forEach(li=>{const ok=w.every(x=>plain(li.textContent).includes(x));li.hidden=!ok;n+=ok});document.querySelector('[data-none]').hidden=n>0};
  }
  // Site search
  const s=document.querySelector('[data-search]');
  if(s){
    const out=document.querySelector('[data-results]');let idx;
    const say=t=>{const p=document.createElement('p');p.textContent=t;out.replaceChildren(p)};
    const run=async()=>{
      const w=plain(s.value).split(/\s+/).filter(x=>x.length>1);
      if(!w.length)return say(s.dataset.type);
      idx=idx||(await (await fetch(s.dataset.search)).json()).map(([t,u,b,a])=>({t,u,b,a,pt:plain(t),pb:plain(b)}));
      const hit=idx.filter(d=>w.every(x=>d.pt.includes(x)||d.pb.includes(x))).map(d=>({d,n:w.reduce((k,x)=>k+(d.pt.includes(x)?5:0)+(d.pb.includes(x)?1:0),0)-d.a*4})).sort((a,b)=>b.n-a.n).slice(0,30);
      if(!hit.length)return say(s.dataset.none);
      const ul=document.createElement('ul');ul.className='list';
      for(const {d} of hit){const li=document.createElement('li'),a=document.createElement('a'),q=document.createElement('small');a.href=s.dataset.root+d.u;a.innerHTML=d.t;let i=Math.max(0,d.pb.indexOf(w[0])-50);if(i)i=d.b.indexOf(' ',i)+1;q.textContent=(i?'… ':'')+d.b.slice(i,i+170).replace(/\s\S*$/,'')+' …';li.append(a,q);ul.append(li)}
      out.replaceChildren(ul);
    };
    s.oninput=run;const q0=new URLSearchParams(location.search).get('q');if(q0){s.value=q0;run()}
  }
}
start();
