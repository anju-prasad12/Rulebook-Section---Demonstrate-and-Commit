(function(){
  'use strict';
  var KEY = 'rulebook-section-mc4-v1';
  var $ = function(s){ return document.querySelector(s); };
  var $$ = function(s){ return [].slice.call(document.querySelectorAll(s)); };

  var EXAMPLE_RULE = 'When I use AI for my club summary, I will never post it before I have checked every date myself, because a wrong date makes members miss an event.';

  var example = {
    ini:'A.S.', secVer:'v1.0', secDate:'2027-01-04',
    task:'Weekly science club summary', mVer:'v1.1', apprBy:'Club coordinator',
    apprUse:'Drafting the summary table from my practice notes. Not for choosing events.',
    cp:'Before posting, I check every event name and date against the approved event list v2.',
    limits:'Not for events off the approved list or notes from other clubs. Stop if notes include member names or phone numbers.',
    ref1:'MC4_AS_TestLog', ref1v:'v1.0', ref2:'MC4_AS_CorrectRerun', ref2v:'v1.1', ref3:'MC4_AS_RehearsalRecord', ref3v:'v1.0', refSafe:true,
    hardQ:'How do you know the attendance numbers are right?',
    learned:'I learned that I must say which parts I cannot check, not just the parts I can.',
    changed:'I changed my limits from “use for all club notes” to “approved events only”.',
    cad:'Every Monday', start:'2027-01-04', cName:'Club coordinator', cRole:'Science club coordinator', cAgreed:true,
    retest:'The event list gets a new version, the tool changes, or the same mistake appears twice.',
    stopPlan:'Write the summary by hand, tell my checker, and record why.',
    rule:EXAMPLE_RULE,
    peer:'K.M.', peerDate:'2027-01-05', challenge:'What if you are in a hurry and the dates look right?',
    defence:'Looking right is not checking. It takes two minutes, and one wrong date cost us an event last term.',
    verdict:'Yes', improve:'',
    earlier:'MC3 section, v1.0', kept:true, deeper:'Checking numbers that come from other people’s notes.',
    declare:true, decIni:'A.S.', decDate:'2027-01-05'
  };

  var fields = $$('[data-k]');
  var mode = 'blank', mine = {};
  try{ mine = JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){ mine = {}; }

  function setField(el, v){
    if(el.type==='checkbox') el.checked=!!v;
    else if(el.type==='radio') el.checked=(v===el.value);
    else el.value = v==null ? '' : v;
  }
  function fill(d, ro){
    fields.forEach(function(el){
      setField(el, d[el.dataset.k]);
      if(el.type==='checkbox'||el.type==='radio') el.disabled=ro; else el.readOnly=ro;
    });
    refresh();
  }
  function collect(){
    var d={};
    fields.forEach(function(el){
      var k=el.dataset.k;
      if(el.type==='checkbox') d[k]=el.checked;
      else if(el.type==='radio'){ if(el.checked) d[k]=el.value; }
      else d[k]=el.value;
    });
    return d;
  }
  function cur(){ return mode==='example' ? example : collect(); }

  var savedEl=$('#saved'), t;
  function save(){
    refresh();
    if(mode!=='blank') return;
    mine=collect();
    try{ localStorage.setItem(KEY, JSON.stringify(mine)); savedEl.textContent='Saved on this device'; }catch(e){ savedEl.textContent=''; }
    clearTimeout(t); t=setTimeout(function(){ savedEl.textContent=''; },2000);
  }
  fields.forEach(function(el){
    var ev = (el.type==='checkbox'||el.type==='radio'||el.type==='date') ? 'change' : 'input';
    el.addEventListener(ev, save);
    if(el.type==='date') el.addEventListener('input', save);
  });

  /* ---------- Helpers ---------- */
  function addDays(iso,n){ var p=(iso||'').split('-'); if(p.length!==3) return null; var d=new Date(+p[0],+p[1]-1,+p[2]); if(isNaN(d)) return null; d.setDate(d.getDate()+n); return d; }
  function show(d){ return d ? d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}) : '–'; }
  function has(d){ for(var i=1;i<arguments.length;i++){ if(!((d[arguments[i]]||'')+'').trim()) return false; } return true; }
  function norm(s){ return (s||'').toLowerCase().replace(/[^a-z0-9]/g,''); }
  function looksPrivate(d){
    return Object.keys(d).some(function(k){ var v=d[k]; return typeof v==='string' && /\d{10,}/.test(v.replace(/[\s-]/g,'')); });
  }
  function fileName(d){
    var ini=(d.ini||'XX').replace(/[^A-Za-z]/g,'').toUpperCase()||'XX';
    var ver=(d.secVer||'v1.0').trim().replace(/\s+/g,'')||'v1.0';
    var date=d.secDate||'YYYY-MM-DD';
    return 'Rulebook_MC4_'+ini+'_'+ver+'_'+date;
  }
  function initials(n){ return (n||'').split(/[\s.]+/).filter(Boolean).slice(0,2).map(function(w){ return w.charAt(0).toUpperCase(); }).join(''); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }

  var CHECKS = [
    { t:'Version, date and initials', ok:function(d){ return has(d,'ini','secVer','secDate'); } },
    { t:'A. Task, method version, approved use, checkpoint and limits', ok:function(d){ return has(d,'task','mVer','apprBy','apprUse','cp','limits'); } },
    { t:'B. Three evidence references, with no copied material', ok:function(d){ return has(d,'ref1','ref1v','ref2','ref2v','ref3','ref3v') && d.refSafe; } },
    { t:'C. Demonstration lessons', ok:function(d){ return has(d,'hardQ','learned','changed'); } },
    { t:'D. Cadence, review dates, an agreed checker, re-test and stop plan', ok:function(d){ return has(d,'cad','cName','cRole','retest','stopPlan') && !!addDays(d.start,30) && d.cAgreed; } },
    { t:'E. Your rule, in your own words', ok:function(d){ return has(d,'rule') && (mode==='example' || norm(d.rule)!==norm(EXAMPLE_RULE)); } },
    { t:'F. Peer challenge, your answer and their verdict', ok:function(d){ return has(d,'peer','challenge','defence') && d.verdict && (d.verdict==='Yes' || has(d,'improve')); } },
    { t:'G. Earlier sections kept, and what comes next', ok:function(d){ return has(d,'earlier','deeper') && d.kept; } },
    { t:'Declaration signed', ok:function(d){ return d.declare && has(d,'decIni','decDate'); } }
  ];
  var PART_C = ['var(--royal)','var(--teal)','var(--pink)','var(--gold)','var(--violet)','var(--blue)','var(--green)','var(--pink)','var(--gold)'];
  var segWrap = $('#glanceMeter .segs');
  CHECKS.forEach(function(_,i){ var s=document.createElement('i'); s.style.setProperty('--sc', PART_C[i]); segWrap.appendChild(s); });

  function refresh(){
    var d=cur();
    $('#fileName').textContent = fileName(d)+'.txt';
    if(addDays(d.start,30)){ $('#d0').textContent=show(addDays(d.start,0)); $('#d30').textContent=show(addDays(d.start,30)); $('#d60').textContent=show(addDays(d.start,60)); $('#d90').textContent=show(addDays(d.start,90)); }
    else { $('#d0').textContent='–'; $('#d30').textContent='Pick a start date'; $('#d60').textContent='–'; $('#d90').textContent='–'; }

    /* checker */
    var name=(d.cName||'').trim(), aw=$('#agreeWarn'), av=$('#ckAv');
    aw.hidden = !(name && !d.cAgreed);
    aw.textContent = 'Ask '+name+' first. Only tick the box once they have agreed.';
    if(name){ av.textContent=initials(name); } else { av.innerHTML='<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>'; }
    av.classList.toggle('ok', !!(name && d.cAgreed));

    /* rule */
    var rule=(d.rule||'').trim(), low=rule.toLowerCase();
    $('#ruleWarn').hidden = !(mode==='blank' && has(d,'rule') && norm(d.rule)===norm(EXAMPLE_RULE));
    $$('#ruleParts span').forEach(function(s){
      var p=s.dataset.p, ok = p==='when' ? /when i use ai for/.test(low) : p==='will' ? /\b(always|never)\b/.test(low) : /\bbecause\b/.test(low);
      s.classList.toggle('on', ok);
    });
    $('#ruleQuote').hidden = !rule;
    $('#ruleText').textContent = rule;
    $('#ruleBy').textContent = '— '+((d.ini||'').trim()||'Me')+', '+((d.secVer||'').trim()||'v1.0');

    /* peer */
    $('#improveWrap').hidden = !(d.verdict==='Partly' || d.verdict==='Not yet');
    $('#peerAv').textContent = initials(d.peer)||'?';
    $('#meAv').textContent = initials(d.ini)||'Me';

    /* checks */
    var ul=$('#evList'), n=0; ul.innerHTML='';
    var segs=$$('#glanceMeter .segs i');
    CHECKS.forEach(function(c,i){ var ok=!!c.ok(d); if(ok) n++;
      var li=document.createElement('li'); li.innerHTML='<span class="st'+(ok?' done':'')+'">'+(ok?'Done':'To do')+'</span><span></span>';
      li.children[1].textContent=c.t;
      if(!ok){ li.className='go'; li.tabIndex=0; li.setAttribute('role','button'); li.addEventListener('click', function(){ showPage(i+1); }); li.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); showPage(i+1); } }); }
      ul.appendChild(li);
      segs[i].classList.toggle('on', ok);
      var tile=$('.plan-link[data-part="'+i+'"]'); if(tile) tile.classList.toggle('done', ok);
    });
    $('#glanceMeter b').textContent = n+' of 9 parts done';
    $('#glanceMeter').classList.toggle('full', n===CHECKS.length);
    var tl=$('#evTally');
    if(looksPrivate(d)){ tl.textContent='Something you typed looks like a phone or ID number. Remove it before you save.'; tl.className='tally warn'; }
    else if(n===CHECKS.length){ tl.textContent='All 9 done. Download your section and save it in your portfolio with the name shown in “About this section”.'; tl.className='tally ok'; }
    else { tl.textContent=n+' of 9 done'; tl.className='tally'; }
    $('#evRing').style.setProperty('--p', Math.round(n/CHECKS.length*100));
    $('#evNum').textContent = n+'/9';

    /* done page */
    $('#doneTally').textContent = n===CHECKS.length ? 'All 9 parts are done. Download your section and keep it in your portfolio.' : n+' of 9 parts done. Go to “Declare and save” to see what is left.';
    var tiles=[
      {v:n+'/9', t:'Parts done', c:'var(--teal)'},
      {v:d.verdict||'–', t:'Peer verdict', c:'var(--green)'},
      {v:(name && d.cAgreed)?'Yes':'Not yet', t:'Checker agreed', c:'var(--gold)'},
      {v:addDays(d.start,90)?show(addDays(d.start,90)):'–', t:'Day 90 review', c:'var(--violet)'}
    ];
    $('#sumTiles').innerHTML = tiles.map(function(x){ return '<div class="stile" style="--tc:'+x.c+'"><b>'+esc(x.v)+'</b><span>'+esc(x.t)+'</span></div>'; }).join('');
  }

  /* ---------- Import from earlier pages on this device ---------- */
  var plan=null, card=null;
  try{ plan=JSON.parse(localStorage.getItem('lab-rulebook-plan-v1')); }catch(e){}
  try{ card=JSON.parse(localStorage.getItem('demo-commitment-card-v1')); }catch(e){}
  if((plan && plan.t1name) || (card && card.task)){
    $('#importBox').hidden=false;
    $('#importBtn').addEventListener('click', function(){
      if(mode!=='blank') setMode('blank');
      function put(k,v){ if(v==null||v==='') return; mine[k]=v; $$('[data-k="'+k+'"]').forEach(function(el){ setField(el,v); }); }
      var p=plan||{}, c=card||{};
      put('task', p.t1name||c.task); put('mVer', p.t1ver||c.ver); put('cad', p.t1cad||[c.cad,c.when].filter(Boolean).join(', '));
      put('start', p.start||c.start); put('cName', p.cName||c.cName); put('cRole', p.cRole||c.cRole);
      if(p.cAgreed||c.cAgreed) put('cAgreed', true);
      put('retest', p.trRetest); put('stopPlan', p.trRetire);
      save();
      $('#importBtn').textContent='Filled in. Check every box.';
    });
  }

  /* ---------- Download ---------- */
  $('#dlBtn').addEventListener('click', function(){
    var d=cur(), L=[];
    function line(a,b){ L.push(a+': '+(((b==null?'':b)+'').trim()||'-')); }
    L.push('PERSONAL AI RULEBOOK · SECTION MC4 · DEMONSTRATE AND COMMIT');
    line('File', fileName(d)); line('Initials', d.ini); line('Section version', d.secVer); line('Date', d.secDate); L.push('');
    L.push('A. MY FINAL METHOD'); line('  Task', d.task); line('  Method version', d.mVer); line('  Approved by', d.apprBy); line('  Approved use', d.apprUse); line('  Checkpoint', d.cp); line('  Known limits', d.limits); L.push('');
    L.push('B. EVIDENCE OF TESTING (references)'); line('  Test log', (d.ref1||'')+' '+(d.ref1v||'')); line('  Correction and re-run', (d.ref2||'')+' '+(d.ref2v||'')); line('  Demonstration record', (d.ref3||'')+' '+(d.ref3v||''));
    line('  References only, nothing copied', d.refSafe?'Yes':'Not ticked'); L.push('');
    L.push('C. DEMONSTRATION LESSONS'); line('  Hardest question', d.hardQ); line('  Learned', d.learned); line('  Changed', d.changed); L.push('');
    L.push('D. 90-DAY COMMITMENT'); line('  How often', d.cad); line('  Reviews', [30,60,90].map(function(x){ return 'day '+x+' '+show(addDays(d.start,x)); }).join('; '));
    line('  Checker', (d.cName||'')+(d.cRole?' ('+d.cRole+')':'')); line('  Checker agreed', d.cAgreed?'Yes':'Not ticked'); line('  Re-test when', d.retest); line('  If it stops working or is not allowed', d.stopPlan); L.push('');
    L.push('E. MY RULE'); L.push('  '+((d.rule||'').trim()||'-')); L.push('');
    L.push('F. PEER DEFENCE'); line('  Peer', d.peer); line('  Date', d.peerDate); line('  Challenge', d.challenge); line('  My answer', d.defence); line('  Verdict', d.verdict); if(d.verdict!=='Yes') line('  Will change', d.improve); L.push('');
    L.push('G. LINKS AND NEXT STEPS'); line('  Builds on', d.earlier); line('  Earlier sections kept', d.kept?'Yes':'Not ticked'); line('  Go deeper on', d.deeper); L.push('');
    L.push('DECLARATION'); line('  Own work, own words, made-up or approved data, checker agreed', d.declare?'Yes':'Not ticked'); line('  Initials', d.decIni); line('  Date', d.decDate);
    var blob=new Blob([L.join('\n')],{type:'text/plain'}), a=document.createElement('a');
    a.href=URL.createObjectURL(blob); a.download=fileName(d)+'.txt'; document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },500);
  });
  $('#printBtn').addEventListener('click', function(){ window.print(); });
  $('#clearBtn').addEventListener('click', function(){
    if(!confirm('Clear your section on this device? Download it first if you want to keep it.')) return;
    mine={}; try{ localStorage.removeItem(KEY); }catch(e){} fill(mine,false);
  });

  /* ---------- Mode ---------- */
  var modeBtns=$$('[data-mode]');
  function setMode(m){
    if(mode==='blank' && m!=='blank') mine=collect();
    mode=m;
    modeBtns.forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.mode===m); });
    $('#exampleNote').hidden = m!=='example';
    $('#clearBtn').hidden = m!=='blank';
    document.body.classList.toggle('is-example', m==='example');
    fill(m==='example'?example:mine, m==='example');
  }
  modeBtns.forEach(function(b){ b.addEventListener('click', function(){
    setMode(b.dataset.mode);
    if(b.dataset.mode==='example' && deck.hidden) openDeck(0);
  }); });

  /* ---------- Slide deck: cover + Back / Next ---------- */
  var cover=$('#cover'), deck=$('#deck'), deckFoot=$('#deckFoot'), topbar=$('#topbar');
  var pages=$$('#deck > .page');
  var backBtn=$('#backBtn'), nextBtn=$('#nextBtn'), deckCount=$('#deckCount'), deckFill=$('#deckFill'), topFill=$('#topFill');
  var pg=0;
  function showPage(i){
    pg=Math.max(0,Math.min(pages.length-1,i));
    pages.forEach(function(p,idx){ p.hidden = idx!==pg; });
    nextBtn.hidden = pg===pages.length-1;
    nextBtn.querySelector('.label').textContent = pg===pages.length-2 ? 'Finish' : 'Next';
    backBtn.querySelector('.label').textContent = pg===0 ? 'Cover' : 'Back';
    deckCount.textContent = (pg+1)+' / '+pages.length;
    var pct = ((pg+1)/pages.length*100)+'%';
    deckFill.style.width = pct; topFill.style.width = pct;
    window.scrollTo(0,0);
  }
  function openDeck(i){
    cover.hidden = true; deck.hidden = false; deckFoot.hidden = false; topbar.hidden = false;
    showPage(i);
  }
  function closeDeck(){
    deck.hidden=true; deckFoot.hidden=true; topbar.hidden=true;
    cover.hidden=false; window.scrollTo(0,0);
  }
  $('#startBtn').addEventListener('click', function(){ openDeck(0); });
  backBtn.addEventListener('click', function(){ if(pg===0) closeDeck(); else showPage(pg-1); });
  nextBtn.addEventListener('click', function(){ showPage(pg+1); });
  $$('[data-goto]').forEach(function(b){
    b.addEventListener('click', function(){ openDeck(parseInt(b.dataset.goto,10)); });
  });
  $('#restartBtn').addEventListener('click', closeDeck);
  document.addEventListener('keydown', function(e){
    if(deck.hidden || /INPUT|TEXTAREA|BUTTON|SELECT/.test((e.target||{}).tagName||'')) return;
    if(e.key==='ArrowRight' && pg<pages.length-1) showPage(pg+1);
    if(e.key==='ArrowLeft') { if(pg===0) closeDeck(); else showPage(pg-1); }
  });

  setMode('blank');
})();
