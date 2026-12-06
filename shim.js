/* The Daily English — GitHub Pages version.
   Stands in for window.claude so the same page runs without claude.ai:
   - db: reads the published issues from data/index.json + data/days/<date>.json
   - tts: the browser's own speech voices (Web Speech API)
   - sample / user: not available here (AI features stay in the Claude version) */
(function(){
  const CLAUDE_URL='https://claude.ai/artifact/4PUtPWqja3MG454oMu3oyx';

  async function loadDays(){
    const idx=await fetch('data/index.json',{cache:'no-cache'}).then(r=>{ if(!r.ok) throw new Error('index'); return r.json(); });
    const dates=(idx.days||[]).slice().sort().reverse().slice(0,60);
    const docs=await Promise.all(dates.map(d=>fetch('data/days/'+d+'.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null)));
    return docs.filter(x=>x&&x.date);
  }
  function query(path){
    return {
      orderBy(){ return this; }, limit(){ return this; },
      onSnapshot(ok,fail){
        if(path!=='days'){ ok({docs:[]}); return ()=>{}; }
        loadDays().then(list=>ok({docs:list.map(x=>({id:x.date,data:()=>x}))})).catch(e=>fail&&fail(e));
        return ()=>{};
      }
    };
  }
  const db={ collection:query };

  function makeTts(){
    const ss=window.speechSynthesis; if(!ss||!window.SpeechSynthesisUtterance) return null;
    let stateCbs=[], lineCbs=[], queue=[], i=0, rate=1, state='idle', token=0;
    const emit=s=>{ state=s; stateCbs.forEach(f=>{ try{f({state:s});}catch(e){} }); };
    const pickVoice=()=>{ const v=ss.getVoices().filter(v=>/^en[-_]/i.test(v.lang));
      return v.find(x=>/en[-_]GB/i.test(x.lang)&&/natural|online|google/i.test(x.name))||v.find(x=>/natural|online|google/i.test(x.name))||v.find(x=>/en[-_]GB/i.test(x.lang))||v[0]||null; };
    function next(t){
      if(t!==token) return;
      if(i>=queue.length){ emit('idle'); return; }
      const ln=queue[i], u=new SpeechSynthesisUtterance(ln.text), voice=pickVoice();
      if(voice){ u.voice=voice; u.lang=voice.lang; } else u.lang='en-GB';
      u.rate=rate;
      u.onstart=()=>{ if(t!==token) return; lineCbs.forEach(f=>{ try{f({id:ln.id});}catch(e){} }); };
      u.onend=()=>{ if(t!==token) return; i++; next(t); };
      u.onerror=()=>{ if(t!==token) return; i++; next(t); };
      ss.speak(u);
    }
    if(ss.getVoices().length===0 && 'onvoiceschanged' in ss) ss.onvoiceschanged=()=>{};
    return {
      speak(lines){ token++; ss.cancel(); queue=lines||[]; i=0; rate=(queue[0]&&queue[0].rate)||rate; emit('speaking'); next(token); return Promise.resolve(); },
      stop(){ token++; ss.cancel(); emit('idle'); },
      pause(){ if(state==='speaking'){ ss.pause(); emit('paused'); } },
      resume(){ if(state==='paused'){ ss.resume(); emit('speaking'); } },
      setRate(r){ rate=r; if(state!=='idle'){ const t=++token; ss.cancel(); emit('speaking'); next(t); } },
      onState(f){ stateCbs.push(f); }, onLine(f){ lineCbs.push(f); }
    };
  }
  const tts=makeTts();

  window.claude={ use(name){
    if(name==='db') return Promise.resolve(db);
    if(name==='tts') return tts?Promise.resolve(tts):Promise.reject(new Error('no tts'));
    return Promise.reject(new Error('not available on this site'));
  }};

  /* banner pointing to the Claude version for the AI features, and AI messages rewritten */
  document.addEventListener('DOMContentLoaded',()=>{
    const head=document.querySelector('header.mast');
    if(head){ const p=document.createElement('p'); p.className='webnote';
      p.innerHTML='로그인 없이 보는 웹판이에요. AI 작문 첨삭 · 단어 뜻 풀이 · BBC 기사로 수업 만들기 · 학습 플랜은 <a href="'+CLAUDE_URL+'" target="_blank" rel="noopener">Claude판</a>에서 쓸 수 있어요. 기록은 이 브라우저에 저장돼요.';
      head.after(p); }
    const st=document.createElement('style');
    st.textContent='.webnote{font-size:13px;line-height:1.5;margin:8px auto 0;max-width:860px;padding:8px 12px;border:1px dashed currentColor;border-radius:8px;opacity:.85}.webnote a{font-weight:700}@media(max-width:640px){.webnote{font-size:12px;margin:8px 12px 0;padding:6px 10px}}';
    document.head.append(st);
    const fix=n=>{ if(n&&n.id==='lkKo'&&/Claude 앱에서|claude\.ai\)에서 로그인/.test(n.textContent)){ n.textContent='오늘 단어 목록에 없는 단어예요. 아래 네이버·구글 사전에서 뜻을 볼 수 있어요.'; return; }
      if(n&&/Claude 앱에서|claude\.ai\)에서 로그인/.test(n.textContent)){ n.innerHTML='이 기능은 <a href="'+CLAUDE_URL+'" target="_blank" rel="noopener">Claude판</a>에서 쓸 수 있어요.'; } };
    new MutationObserver(ms=>ms.forEach(m=>{ if(m.target.nodeType===1) fix(m.target); else fix(m.target.parentElement); })).observe(document.body,{subtree:true,childList:true,characterData:true});
  });
})();
