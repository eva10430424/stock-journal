/* ================= 📰 盤記：每日盤記 / 題材日曆 / 資料來源 ================= */
const JKEY='stockJournal.daily', EKEY='stockJournal.events', LKEY='stockJournal.links';
let dailies=JSON.parse(localStorage.getItem(JKEY)||'[]');
let events=JSON.parse(localStorage.getItem(EKEY)||'[]');
let links=JSON.parse(localStorage.getItem(LKEY)||'null');
const persistD=()=>localStorage.setItem(JKEY,JSON.stringify(dailies));
const persistE=()=>localStorage.setItem(EKEY,JSON.stringify(events));
const persistL=()=>localStorage.setItem(LKEY,JSON.stringify(links));
const NKEY='stockJournal.notes';
let notes=JSON.parse(localStorage.getItem(NKEY)||'[]');
const persistN=()=>localStorage.setItem(NKEY,JSON.stringify(notes));
let editingNid=null, noteQ='';
let mktTab='day', editingDid=null, editingEid=null, editingLid=null;
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,5);

/* ---------- 預設資料來源 ---------- */
const DEFAULT_LINKS=[
  ['台股官方盤後','臺灣證券交易所','https://www.twse.com.tw/zh/','上市收盤、漲跌／漲停家數、三大法人、融資融券：交易資訊／盤後資訊'],
  ['台股官方盤後','櫃檯買賣中心','https://www.tpex.org.tw/','上櫃收盤、漲跌、三大法人、融資融券：上櫃／交易資訊'],
  ['台股官方盤後','臺灣期貨交易所','https://www.taifex.com.tw/','交易資訊 → 三大法人 → 區分各期貨契約，契約選「臺股期貨」'],
  ['台股官方盤後','公開資訊觀測站','https://mops.twse.com.tw/','重大訊息、月營收、財報、法說會、處置股'],
  ['族群與 K 線','Yahoo 奇摩股市','https://tw.stock.yahoo.com/','個股 K 線、類股漲幅排行、漲幅排行'],
  ['族群與 K 線','Goodinfo 台灣股市資訊網','https://goodinfo.tw/tw/index.asp','產業分類、法人買賣超、融資融券、歷年資料'],
  ['族群與 K 線','HiStock 嗨投資','https://histock.tw/','族群強弱、漲停家數、法人連買'],
  ['族群與 K 線','WantGoo 玩股網','https://www.wantgoo.com/','族群強弱、籌碼'],
  ['族群與 K 線','CMoney','https://www.cmoney.tw/','籌碼 K 線、融資變化'],
  ['題材排隊','政府電子採購網','https://web.pcc.gov.tw/','政府採購、國防標案、資安標案'],
  ['題材排隊','國防部','https://www.mnd.gov.tw/','政策、採購'],
  ['題材排隊','經濟部','https://www.moea.gov.tw/','政策、補助、期限'],
  ['題材排隊','數位發展部','https://moda.gov.tw/','數位政策、資安（含資安署）'],
  ['題材排隊','NIST 後量子密碼 PQC','https://csrc.nist.gov/projects/post-quantum-cryptography','資安標準'],
  ['題材排隊','美國 FCC','https://www.fcc.gov/','低軌衛星、通訊執照與監管'],
  ['新聞交叉確認','鉅亨網','https://news.cnyes.com/',''],
  ['新聞交叉確認','工商時報','https://www.ctee.com.tw/',''],
  ['新聞交叉確認','經濟日報','https://money.udn.com/',''],
  ['新聞交叉確認','中央社','https://www.cna.com.tw/',''],
  ['新聞交叉確認','MoneyDJ','https://www.moneydj.com/',''],
  ['美股方向','Finviz 族群熱力圖','https://finviz.com/map.ashx','一眼看哪一區在漲'],
  ['美股方向','Yahoo Finance','https://finance.yahoo.com/','HACK、SOXX、XBI 等族群 ETF'],
  ['美股方向','TradingView','https://www.tradingview.com/','族群 ETF 走勢'],
  ['美股方向','Nasdaq 財報行事曆','https://www.nasdaq.com/market-activity/earnings','大廠財報與法說日期'],
  ['蔡正華公開紀錄','YouTube 搜尋「金錢道」','https://www.youtube.com/results?search_query=%E9%87%91%E9%8C%A2%E9%81%93+%E8%94%A1%E6%AD%A3%E8%8F%AF','看影片日期、標題和章節'],
  ['蔡正華公開紀錄','Google 搜尋「蔡正華 金錢道」','https://www.google.com/search?q=%E8%94%A1%E6%AD%A3%E8%8F%AF+%E9%87%91%E9%8C%A2%E9%81%93','粉專、工商時報、經濟日報、鉅亨號舊貼文'],
].map(([group,name,url,note],i)=>({id:'d'+i,group,name,url,note}));
if(!links){links=DEFAULT_LINKS;persistL()}

/* ---------- 每日盤記欄位 ---------- */
const CHECKS=[['intra','盤中：券商 App 看類股漲幅、漲停集中在哪'],['after','收盤後：證交所、櫃買、期交所的法人、融資、期貨'],['us','晚上：美股族群 ETF'],['weekly','每週：更新未來 90 天題材日曆']];
const D_GROUPS=[
  ['🕘 盤中（券商 App）',[['strong','強勢族群','text','例：散熱、CPO、軍工'],['limitSec','漲停集中族群','text','例：資安 3 檔、低軌衛星 2 檔']]],
  ['📊 盤後（證交所／櫃買）',[['taiex','加權指數','num'],['taiexChg','加權漲跌點','num'],['otc','櫃買指數','num'],['otcChg','櫃買漲跌點','num'],
    ['adv','上漲家數','num'],['dec','下跌家數','num'],['limUp','漲停家數','num'],['limDn','跌停家數','num'],
    ['fi','外資買賣超（億）','num'],['it','投信買賣超（億）','num'],['dl','自營商買賣超（億）','num'],['margin','融資增減（億）','num'],['short','融券增減（張）','num']]],
  ['📈 期交所（臺股期貨）',[['fiOI','外資淨未平倉（口）','num'],['itOI','投信淨未平倉（口）','num']]],
  ['📢 公開資訊觀測站',[['news','重大訊息／月營收／處置股','area','今天要注意的公告']]],
  ['🇺🇸 美股族群 ETF（%）',[['soxx','SOXX 半導體','num'],['hack','HACK 資安','num'],['xbi','XBI 生技','num'],['usNote','其他／昨晚最強族群','text','例：軟體、核能']]],
  ['🧠 心得',[['note','今日觀察','area','盤勢、族群輪動、自己的情緒'],['plan','明日計畫','area','要觀察的族群、個股、價位']]],
];
const D_FIELDS=D_GROUPS.flatMap(g=>g[1]);

function updatePctHints(){
  [['taiex','taiexChg'],['otc','otcChg']].forEach(([c,g])=>{const el=$('p_'+g); if(!el)return;
    const v=pctOf($('d_'+c).value,$('d_'+g).value);
    el.innerHTML=v==null?($('d_'+g).value&&!$('d_'+c).value?'<span class="muted">填入收盤指數就會算出 %</span>':''):`= <span class="${cls(v)}">${v>0?'+':''}${v.toFixed(2)}%</span>`});
}
function buildDayForm(){
  $('dChecks').innerHTML=CHECKS.map(([k,l])=>`<label style="display:flex;gap:8px;align-items:flex-start;margin:6px 0;color:var(--text);font-size:14px"><input type="checkbox" id="dc_${k}" style="width:auto;margin-top:3px">${l}</label>`).join('');
  $('dFields').innerHTML=D_GROUPS.map(([title,fs])=>{
    const nums=fs.filter(f=>f[2]==='num'), others=fs.filter(f=>f[2]!=='num');
    return `<h3 style="margin:18px 0 0">${title}</h3>`+
      others.filter(f=>f[2]==='text').map(([k,l,,ph])=>`<label>${l}</label><input id="d_${k}" placeholder="${ph||''}">`).join('')+
      (nums.length?`<div class="grid2">${nums.map(([k,l])=>`<div><label>${l}</label><input id="d_${k}" type="number" step="any">${['taiexChg','otcChg'].includes(k)?`<div class="hint" id="p_${k}"></div>`:''}</div>`).join('')}</div>`:'')+
      others.filter(f=>f[2]==='area').map(([k,l,,ph])=>`<label>${l}</label><textarea id="d_${k}" placeholder="${ph||''}"></textarea>`).join('');
  }).join('');
}

/* ---------- 共用 ---------- */
/* 漲跌幅 % ＝ 漲跌點 ÷ 前一日收盤（今日收盤 − 漲跌點） */
const pctOf=(close,chg)=>close==null||chg==null||close===''||chg===''||+close-+chg===0?null:+chg/(+close-+chg)*100;
const pctC=(close,chg)=>{const v=pctOf(close,chg);return v==null?'':`<span class="${cls(v)}">（${v>0?'+':''}${v.toFixed(2)}%）</span>`};
const numC=(v,d=0,suf='')=>v==null||v===''?'<span class="muted">—</span>':`<span class="${cls(v)}">${v>0?'+':''}${fmt(v,d)}${suf}</span>`;
const daysUntil=d=>Math.round((new Date(d+'T00:00:00')-new Date(today()+'T00:00:00'))/864e5);
function openLink(url){
  if(!/^https?:\/\//i.test(url)){alert('網址要以 http:// 或 https:// 開頭');return}
  if(typeof isApp!=='undefined'&&isApp) location.href=url; // APK：交給手機瀏覽器開
  else window.open(url,'_blank','noopener');
}

/* ---------- 展開／摺疊、檢視、選單、刪除確認 ---------- */
const OKEY='stockJournal.open2';
let openState=JSON.parse(localStorage.getItem(OKEY)||'{}'); // id → true/false
const isOpen=(id,def=true)=>id in openState?openState[id]:def;
function rerenderAll(){if(typeof render==='function')render();renderMkt()}
function toggleOpen(id,def=true){openState[id]=!isOpen(id,def);localStorage.setItem(OKEY,JSON.stringify(openState));rerenderAll()}
function setAllOpen(ids,v){ids.forEach(id=>openState[id]=v);localStorage.setItem(OKEY,JSON.stringify(openState));rerenderAll()}
const chev=(id,def=true)=>`<button class="chev" aria-label="展開或摺疊" onclick="event.stopPropagation();toggleOpen('${id}',${def})">${isOpen(id,def)?'▾':'▸'}</button>`;
const toolbar=(ids,def=true)=>ids.length?`<div class="row" style="justify-content:flex-end;gap:6px;margin:0 0 8px">
  <button class="btn ghost mini" onclick='setAllOpen(${JSON.stringify(ids)},true)'>全部展開</button>
  <button class="btn ghost mini" onclick='setAllOpen(${JSON.stringify(ids)},false)'>全部摺疊</button></div>`:'';
const qUrl=u=>JSON.stringify(u).replace(/"/g,'&quot;');

/* 檢視視窗：唯讀，右上角 ⋮ 才能編輯／刪除 */
let viewing=null; // {type,id}
function showView(type,id,title,html){
  viewing={type,id}; $('vTitle').textContent=title; $('vBody').innerHTML=html; hideMenu();
  if(!dlgV.open) dlgV.showModal(); dlgV.querySelector('.dlg-body').scrollTop=0;
}
const V_OPEN={day:()=>openDay,cal:()=>openEvent,note:()=>openNote,trade:()=>openForm,strat:()=>openStrat};
const V_DEL={day:()=>deleteDay,cal:()=>deleteEvent,note:()=>deleteNote,trade:()=>deleteTrade,strat:()=>deleteStrat};
const V_VIEW={day:()=>viewDay,cal:()=>viewEvent,note:()=>viewNote,trade:()=>viewTrade,strat:()=>viewStrat};
function refreshView(){if(viewing&&dlgV.open)V_VIEW[viewing.type]()(viewing.id)}
function vMenu(btn){showMenu(btn,[['✏️ 編輯',()=>{const v=viewing;dlgV.close();V_OPEN[v.type]()(v.id)}],
  ['🗑 刪除',()=>{const v=viewing;V_DEL[v.type]()(v.id)},'danger']])}
/* 浮動選單 */
let menuItems=[];
function showMenu(btn,items){
  menuItems=items; const m=$('popMenu'), host=btn.closest('dialog')||document.body;
  if(m.parentNode!==host) host.appendChild(m);
  m.innerHTML=items.map(([l,,c],i)=>`<button class="${c||''}" onclick="event.stopPropagation();const f=menuItems[${i}][1];hideMenu();f()">${l}</button>`).join('');
  const r=btn.getBoundingClientRect(); m.style.top=(r.bottom+4)+'px'; m.style.right=Math.max(8,innerWidth-r.right)+'px'; m.classList.remove('hidden');
}
function hideMenu(){$('popMenu').classList.add('hidden')}
document.addEventListener('click',e=>{if(!e.target.closest('#popMenu')&&!e.target.closest('.dots'))hideMenu()},true);
/* 刪除二次確認：輸入「刪除」 */
let delAction=null;
function confirmDelete(what,fn){
  delAction=fn; $('xWhat').textContent=what; $('xInput').value=''; $('xBtn').disabled=true;
  $('dlgX').showModal(); setTimeout(()=>$('xInput').focus(),50);
}
function doDelete(){if($('xInput').value.trim()!=='刪除')return; $('dlgX').close(); const f=delAction; delAction=null; f&&f()}
/* 編輯表單按「取消」：編輯中的回到檢視，新增的直接關閉 */
function cancelEdit(t){
  const dlg={D:dlgD,E:dlgE,N:dlgN,L:dlgL}[t], id={D:editingDid,E:editingEid,N:editingNid,L:null}[t];
  guardClose(dlg,()=>{if(id) ({D:viewDay,E:viewEvent,N:viewNote})[t](id)});
}

function renderMkt(){
  document.querySelectorAll('#mktTabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===mktTab));
  if(mktTab==='day') renderDays(); else if(mktTab==='cal') renderEvents(); else if(mktTab==='note') renderNotes(); else renderLinks();
}
document.querySelectorAll('#mktTabs button').forEach(b=>b.onclick=()=>{mktTab=b.dataset.t;renderMkt();window.scrollTo(0,0)});
function mktAdd(){mktTab==='day'?openDay():mktTab==='cal'?openEvent():mktTab==='note'?openNote():openLinkForm()}

/* ---------- 每日盤記 ---------- */
function daySummary(d){
  const tags=[d.strong,d.limitSec].filter(Boolean).join('、').split(/[,，、]/).map(s=>s.trim()).filter(Boolean).slice(0,6).map(s=>`<span class="tag">${esc(s)}</span>`).join('');
  return `${d.taiex!=null?`<div class="row" style="margin-top:6px;font-size:14px"><span>加權 ${fmt(d.taiex,2)}</span><span>${numC(d.taiexChg,2)}${pctC(d.taiex,d.taiexChg)}</span></div>`:''}
    ${d.otc!=null?`<div class="row" style="margin-top:2px;font-size:14px"><span>櫃買 ${fmt(d.otc,2)}</span><span>${numC(d.otcChg,2)}${pctC(d.otc,d.otcChg)}</span></div>`:''}
    ${d.fi!=null||d.it!=null||d.dl!=null?`<div style="font-size:13px;margin-top:4px">外資 ${numC(d.fi,1)}　投信 ${numC(d.it,1)}　自營 ${numC(d.dl,1)} 億</div>`:''}
    ${d.limUp!=null||d.adv!=null?`<div style="font-size:13px;margin-top:2px" class="muted">漲 ${d.adv??'—'}／跌 ${d.dec??'—'}　漲停 ${d.limUp??'—'}　${d.fiOI!=null?`外資期貨 ${fmt(d.fiOI)} 口`:''}</div>`:''}
    ${d.soxx!=null||d.hack!=null||d.xbi!=null?`<div style="font-size:13px;margin-top:2px">🇺🇸 SOXX ${numC(d.soxx,1,'%')}　HACK ${numC(d.hack,1,'%')}　XBI ${numC(d.xbi,1,'%')}</div>`:''}
    ${tags?`<div style="margin-top:6px">${tags}</div>`:''}
    ${d.plan?`<div class="v" style="margin-top:6px;font-size:13px">📌 ${esc(d.plan)}</div>`:d.note?`<div class="v" style="margin-top:6px;font-size:13px">${esc(d.note)}</div>`:''}`;
}
function renderDays(){
  const list=[...dailies].sort((a,b)=>b.date.localeCompare(a.date));
  const has=list.find(d=>d.date===today());
  let html=`<div class="card"><div class="row"><div><strong>今天 ${today()}</strong><div class="muted" style="font-size:13px">${has?`已完成 ${CHECKS.filter(([k])=>has.checks?.[k]).length}/4 項`:'還沒寫今天的盤記'}</div></div>
    <button class="btn" onclick="${has?`viewDay('${has.id}')`:'openDay()'}">${has?'查看今天':'寫今天'}</button></div>
    ${has?`<div style="margin-top:8px">${CHECKS.map(([k,l])=>`<span class="tag ${has.checks?.[k]?'active':''}">${has.checks?.[k]?'✓':'○'} ${l.split('：')[0]}</span>`).join('')}</div>`:''}</div>`;
  const recent=list.slice(0,5).filter(d=>d.fi!=null||d.it!=null);
  if(recent.length>=2){
    const sum=k=>recent.reduce((a,d)=>a+(+d[k]||0),0);
    html+=`<div class="card"><div class="row" style="cursor:pointer" onclick="toggleOpen('sumbox',true)"><h3 style="margin:0">近 ${recent.length} 筆合計</h3>${chev('sumbox',true)}</div>
      ${isOpen('sumbox',true)?`<div class="grid2" style="font-size:14px;margin-top:10px">
      <div>外資 ${numC(sum('fi'),1,' 億')}</div><div>投信 ${numC(sum('it'),1,' 億')}</div>
      <div>自營商 ${numC(sum('dl'),1,' 億')}</div><div>融資 ${numC(sum('margin'),1,' 億')}</div></div>
      ${list[0].fiOI!=null?`<div style="font-size:14px;margin-top:6px">外資台指期淨未平倉（最新）${numC(list[0].fiOI,0,' 口')}${list[1]&&list[1].fiOI!=null?`，較前一筆 ${numC(list[0].fiOI-list[1].fiOI,0,' 口')}`:''}</div>`:''}`:''}</div>`;
  }
  if(!list.length) html+=`<div class="empty">還沒有盤記<br><br><span style="font-size:13px">每天收盤後花 10 分鐘，<br>把族群、法人、融資、期貨記下來，<br>一段時間後就看得出資金流向。</span></div>`;
  html+=toolbar(list.map(d=>d.id));
  html+=list.map(d=>{
    const done=CHECKS.filter(([k])=>d.checks?.[k]).length, o=isOpen(d.id);
    return `<div class="card trade" onclick="viewDay('${d.id}')">
      <div class="row"><div class="row" style="justify-content:flex-start;gap:6px">${chev(d.id)}<strong>${d.date}</strong></div>
        <span style="font-size:13px">${!o&&d.taiexChg!=null?(pctOf(d.taiex,d.taiexChg)!=null?pctC(d.taiex,d.taiexChg).replace(/[（）]/g,''):numC(d.taiexChg,2))+'　':''}<span class="muted" style="font-size:12px">${done}/4 ✓</span></span></div>
      ${o?daySummary(d):''}</div>`}).join('');
  $('mktBox').innerHTML=html;
}
function viewDay(id){
  const d=dailies.find(x=>x.id===id); if(!d)return;
  const SIGNED={taiexChg:2,otcChg:2,fi:1,it:1,dl:1,margin:1,short:0,fiOI:0,itOI:0,soxx:1,hack:1,xbi:1};
  const val=(k,t)=>t!=='num'?`<span style="white-space:pre-wrap">${esc(d[k])}</span>`:
    k in SIGNED?numC(d[k],SIGNED[k],['soxx','hack','xbi'].includes(k)?'%':'')+(k==='taiexChg'?pctC(d.taiex,d.taiexChg):k==='otcChg'?pctC(d.otc,d.otcChg):''):fmt(d[k],['taiex','otc'].includes(k)?2:0);
  const html=`<div style="margin:8px 0">${CHECKS.map(([k,l])=>`<div style="font-size:14px;margin:4px 0">${d.checks?.[k]?'✅':'⬜'} ${l}</div>`).join('')}</div>`+
    D_GROUPS.map(([title,fs],gi)=>{
      const filled=fs.filter(([k])=>d[k]!=null&&d[k]!=='');
      if(!filled.length) return '';
      return `<details class="vsec" open><summary>${title}</summary>${filled.map(([k,l,t])=>t==='area'?
        `<div class="k">${l}</div><div class="v">${val(k,t)}</div>`:
        `<div class="row" style="font-size:14px;padding:4px 0;border-bottom:1px solid var(--line)"><span class="muted">${l}</span><span>${val(k,t)}</span></div>`).join('')}</details>`}).join('')+
    `<div class="muted" style="font-size:12px;margin-top:12px">最後修改 ${fmtTime(d.updated||Date.now())}</div>`;
  showView('day',id,`📝 ${d.date} 盤記`,html);
}
function openDay(id){
  editingDid=id||null; const d=dailies.find(x=>x.id===id)||{};
  $('dHead').textContent=id?'編輯盤記':'新增盤記';
  $('dDate').value=d.date||today();
  CHECKS.forEach(([k])=>$('dc_'+k).checked=!!d.checks?.[k]);
  D_FIELDS.forEach(([k])=>$('d_'+k).value=d[k]??''); updatePctHints();
  dlgD.showModal(); dlgD.querySelector('.dlg-body').scrollTop=0;
}
function saveDay(){
  const date=$('dDate').value||today();
  const dup=dailies.find(x=>x.date===date&&x.id!==editingDid);
  if(dup&&!confirm(`${date} 已經有一筆盤記，要再新增一筆嗎？\n（按取消回去修改日期）`))return;
  const d={id:editingDid||uid('j'),date,checks:{},updated:Date.now()};
  CHECKS.forEach(([k])=>d.checks[k]=$('dc_'+k).checked);
  D_FIELDS.forEach(([k,,t])=>{const v=$('d_'+k).value.trim();d[k]=t==='num'?(v===''?null:+v):v});
  const wasEdit=!!editingDid;
  dailies=wasEdit?dailies.map(x=>x.id===d.id?d:x):[...dailies,d];
  persistD(); dlgD.close(); renderMkt(); if(wasEdit) viewDay(d.id);
}
function deleteDay(id){const d=dailies.find(x=>x.id===id);confirmDelete(`${d.date} 的盤記`,()=>{dailies=dailies.filter(x=>x.id!==id);persistD();dlgV.close();renderMkt()})}

/* ---------- 題材日曆 ---------- */
const E_CATS=['政策','標案','展會','財報／法說','月營收','標準／監管','其他'];
let showPast=false;
const evBadge=e=>{const n=daysUntil(e.date), ne=e.end?daysUntil(e.end):n;return {n,ne,txt:n>0?`D-${n}`:ne>=0?(n===0?'今天':'進行中'):'已過'}};
function evDetail(e){
  return `${e.stocks?`<div style="font-size:13px;margin-top:4px">🎯 ${esc(e.stocks)}</div>`:''}
    ${e.note?`<div class="v" style="margin-top:6px;font-size:13px">${esc(e.note)}</div>`:''}
    ${e.url?`<div style="margin-top:6px"><button class="btn ghost mini" onclick="event.stopPropagation();openLink(${qUrl(e.url)})">🔗 來源</button></div>`:''}`;
}
function renderEvents(){
  const last=Math.max(0,...events.map(e=>e.updated||0));
  const ago=last?Math.floor((Date.now()-last)/864e5):null;
  const up=events.filter(e=>daysUntil(e.end||e.date)>=0).sort((a,b)=>a.date.localeCompare(b.date));
  const past=events.filter(e=>daysUntil(e.end||e.date)<0).sort((a,b)=>b.date.localeCompare(a.date));
  let html=`<div class="card" style="font-size:14px">${ago==null?'還沒有題材事件。把未來 90 天的政策、標案、展會、財報日期排進來，提早佈局。':
    ago>=7?`<span class="down">⏰ 題材日曆已經 ${ago} 天沒更新，該做每週檢查了</span>`:`上次更新：${ago===0?'今天':ago+' 天前'}`}
    <div class="muted" style="font-size:12px;margin-top:4px">未來 90 天內 ${up.filter(e=>daysUntil(e.date)<=90).length} 件</div></div>`;
  html+=toolbar([...up,...(showPast?past:[])].map(e=>e.id));
  const card=e=>{const b=evBadge(e), o=isOpen(e.id);
    return `<div class="card trade" onclick="viewEvent('${e.id}')" style="${b.ne<0?'opacity:.6':''}">
      <div class="row"><div class="row" style="justify-content:flex-start;gap:6px;min-width:0">${chev(e.id)}<div style="min-width:0"><span class="tag">${esc(e.cat||'其他')}</span><strong>${esc(e.title)}</strong></div></div><span class="tag ${b.n<=7&&b.ne>=0?'testing':''}" style="white-space:nowrap">${b.txt}</span></div>
      ${o?`<div class="muted" style="font-size:13px;margin-top:4px">${e.date}${e.end&&e.end!==e.date?' ～ '+e.end:''}</div>${evDetail(e)}`:''}</div>`};
  let month='';
  html+=up.map(e=>{const m=e.date.slice(0,7);const h=m!==month?`<div class="muted" style="margin:14px 4px 6px;font-size:13px">${m}</div>`:'';month=m;return h+card(e)}).join('');
  if(past.length) html+=`<button class="btn ghost block" style="margin-top:6px" onclick="showPast=!showPast;renderEvents()">${showPast?'隱藏':'顯示'}已過去的事件（${past.length}）</button>`+(showPast?past.map(card).join(''):'');
  $('mktBox').innerHTML=html;
}
function viewEvent(id){
  const e=events.find(x=>x.id===id); if(!e)return; const b=evBadge(e);
  showView('cal',id,'📅 題材',`<div class="row" style="margin-top:6px"><span class="tag">${esc(e.cat||'其他')}</span><span class="tag ${b.n<=7&&b.ne>=0?'testing':''}">${b.txt}</span></div>
    <h3 style="margin:10px 0 4px;font-size:18px">${esc(e.title)}</h3>
    <div class="muted" style="font-size:14px">${e.date}${e.end&&e.end!==e.date?' ～ '+e.end:''}</div>
    ${e.stocks?`<div class="k" style="margin-top:12px">相關個股／族群</div><div class="v">${esc(e.stocks)}</div>`:''}
    ${e.note?`<div class="k" style="margin-top:12px">筆記</div><div class="v">${esc(e.note)}</div>`:''}
    ${e.url?`<button class="btn ghost block" style="margin-top:14px" onclick="openLink(${qUrl(e.url)})">🔗 開啟來源</button>`:''}
    <div class="muted" style="font-size:12px;margin-top:12px">最後修改 ${fmtTime(e.updated||Date.now())}</div>`);
}
function openEvent(id){
  editingEid=id||null; const e=events.find(x=>x.id===id)||{};
  $('eHead').textContent=id?'編輯題材':'新增題材';
  $('eDate').value=e.date||today(); $('eEnd').value=e.end||''; $('eTitle').value=e.title||'';
  $('eCat').innerHTML=E_CATS.map(c=>`<option ${c===(e.cat||'政策')?'selected':''}>${c}</option>`).join('');
  $('eStocks').value=e.stocks||''; $('eUrl').value=e.url||''; $('eNote').value=e.note||'';
  dlgE.showModal(); dlgE.querySelector('.dlg-body').scrollTop=0;
}
function saveEvent(){
  const title=$('eTitle').value.trim(), date=$('eDate').value; if(!title||!date){alert('請填寫日期和事件名稱');return}
  const e={id:editingEid||uid('e'),date,end:$('eEnd').value||'',title,cat:$('eCat').value,stocks:$('eStocks').value.trim(),url:$('eUrl').value.trim(),note:$('eNote').value.trim(),updated:Date.now()};
  const wasEdit=!!editingEid;
  events=wasEdit?events.map(x=>x.id===e.id?e:x):[...events,e];
  persistE(); dlgE.close(); renderMkt(); if(wasEdit) viewEvent(e.id);
}
function deleteEvent(id){const e=events.find(x=>x.id===id);confirmDelete(`題材「${e.title}」`,()=>{events=events.filter(x=>x.id!==id);persistE();dlgV.close();renderMkt()})}

/* ---------- 自由筆記 ---------- */
const fmtTime=t=>new Date(t).toLocaleString('zh-TW',{year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
const noteHead=n=>{const lines=(n.body||'').split('\n');return {head:n.title||lines[0]||'（無標題）',rest:n.title?n.body:lines.slice(1).join('\n').trim()}};
function renderNotes(){
  if(!$('noteSearch')){
    $('mktBox').innerHTML=`<div class="card" style="padding:10px"><input id="noteSearch" placeholder="🔍 搜尋筆記"></div><div id="noteList"></div>`;
    $('noteSearch').value=noteQ;
    $('noteSearch').addEventListener('input',e=>{noteQ=e.target.value;renderNoteList()});
  }
  renderNoteList();
}
function renderNoteList(){
  const q=noteQ.trim().toLowerCase();
  const list=[...notes].sort((a,b)=>b.updated-a.updated).filter(n=>!q||(n.title+' '+n.body).toLowerCase().includes(q));
  $('noteList').innerHTML=list.length?toolbar(list.map(n=>n.id))+list.map(n=>{
    const {head,rest}=noteHead(n), o=isOpen(n.id);
    return `<div class="card trade" onclick="viewNote('${n.id}')">
    <div class="row"><div class="row" style="justify-content:flex-start;gap:6px;min-width:0">${chev(n.id)}<strong style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(head)}</strong></div><span class="muted" style="font-size:12px;white-space:nowrap">${new Date(n.updated).toLocaleDateString('zh-TW')}</span></div>
    ${o&&rest?`<div class="v" style="margin-top:8px;font-size:14px">${esc(rest)}</div>`:''}</div>`}).join('')
    :`<div class="empty">${notes.length?'沒有符合的筆記':'還沒有筆記<br>點右下角 ＋ 隨手記下任何想法'}</div>`;
}
function viewNote(id){
  const n=notes.find(x=>x.id===id); if(!n)return;
  showView('note',id,'🗒 筆記',`${n.title?`<h3 style="margin:10px 0;font-size:18px">${esc(n.title)}</h3>`:''}
    <div class="v" style="font-size:15px;line-height:1.7;margin-top:${n.title?0:10}px">${esc(n.body)||'<span class="muted">（沒有內文）</span>'}</div>
    <div class="muted" style="font-size:12px;margin-top:16px">建立 ${fmtTime(n.created)}　最後修改 ${fmtTime(n.updated)}</div>`);
}
function openNote(id){
  editingNid=id||null; const n=notes.find(x=>x.id===id)||{};
  $('nHead').textContent=id?'編輯筆記':'新增筆記';
  $('nTitle').value=n.title||''; $('nBody').value=n.body||'';
  $('nMeta').textContent=id?`建立 ${fmtTime(n.created)}　最後修改 ${fmtTime(n.updated)}`:'';
  dlgN.showModal(); dlgN.querySelector('.dlg-body').scrollTop=0;
  if(!id) setTimeout(()=>$('nTitle').focus(),50);
}
function saveNote(){
  const title=$('nTitle').value.trim(), body=$('nBody').value.replace(/\s+$/,'');
  if(!title&&!body.trim()){dlgN.close();return}
  const old=notes.find(x=>x.id===editingNid);
  const n={id:editingNid||uid('n'),title,body,created:old?.created||Date.now(),updated:(old&&old.title===title&&old.body===body)?old.updated:Date.now()};
  notes=old?notes.map(x=>x.id===n.id?n:x):[...notes,n];
  persistN(); dlgN.close(); renderMkt(); if(old) viewNote(n.id);
}
function deleteNote(id){const n=notes.find(x=>x.id===id);confirmDelete(`筆記「${noteHead(n).head}」`,()=>{notes=notes.filter(x=>x.id!==id);persistN();dlgV.close();renderMkt()})}

/* ---------- 資料來源 ---------- */
function renderLinks(){
  const groups=[...new Set(links.map(l=>l.group||'其他'))], gid=g=>'g:'+g;
  $('mktBox').innerHTML=`<div class="card muted" style="font-size:13px">點名稱直接開網頁；點 ⋮ 可以編輯或刪除。<br>每天四件事：盤中看券商 App 類股排行 → 收盤後查證交所／櫃買／期交所 → 晚上看美股族群 ETF → 每週更新題材日曆。</div>`+
    toolbar(groups.map(gid),true)+
    groups.map(g=>{const o=isOpen(gid(g),true), items=links.filter(l=>(l.group||'其他')===g);
      return `<div class="card"><div class="row" style="cursor:pointer" onclick="toggleOpen(${qUrl(gid(g))},true)"><div class="row" style="justify-content:flex-start;gap:6px"><span class="chev">${o?'▾':'▸'}</span><h3 style="margin:0">${esc(g)}</h3></div><span class="muted" style="font-size:12px">${items.length} 個</span></div>
      ${o?items.map(l=>`
      <div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">
        <div style="flex:1;min-width:0;cursor:pointer" onclick="openLink(${qUrl(l.url)})">
          <div style="color:var(--accent);font-weight:600">${esc(l.name)} ↗</div>${l.note?`<div class="muted" style="font-size:12px">${esc(l.note)}</div>`:''}</div>
        <button class="dots" aria-label="更多" onclick="event.stopPropagation();linkMenu(this,'${l.id}')">⋮</button></div>`).join(''):''}</div>`}).join('')+
    `<button class="btn ghost block" onclick="confirmDelete('目前的清單，並恢復成預設資料來源（你自己新增的會被移除）',()=>{links=DEFAULT_LINKS;persistL();renderLinks()})">恢復預設清單</button>`;
}
function linkMenu(btn,id){showMenu(btn,[['✏️ 編輯',()=>openLinkForm(id)],['🗑 刪除',()=>deleteLinkItem(id),'danger']])}
function openLinkForm(id){
  editingLid=id||null; const l=links.find(x=>x.id===id)||{};
  $('lHead').textContent=id?'編輯連結':'新增連結';
  $('lGroups').innerHTML=[...new Set(links.map(x=>x.group))].map(g=>`<option value="${esc(g)}">`).join('');
  $('lGroup').value=l.group||''; $('lName').value=l.name||''; $('lUrl').value=l.url||'https://'; $('lNote').value=l.note||'';
  dlgL.showModal();
}
function saveLinkItem(){
  const name=$('lName').value.trim(), url=$('lUrl').value.trim();
  if(!name||!/^https?:\/\/.+/i.test(url)){alert('請填寫名稱和完整網址（https:// 開頭）');return}
  const l={id:editingLid||uid('l'),group:$('lGroup').value.trim()||'其他',name,url,note:$('lNote').value.trim()};
  links=editingLid?links.map(x=>x.id===l.id?l:x):[...links,l];
  persistL(); dlgL.close(); renderMkt();
}
function deleteLinkItem(id){const l=links.find(x=>x.id===id);confirmDelete(`連結「${l.name}」`,()=>{links=links.filter(x=>x.id!==id);persistL();renderMkt()})}

const dlgD=$('dlgD'), dlgE=$('dlgE'), dlgL=$('dlgL'), dlgN=$('dlgN'), dlgV=$('dlgV');
$('xInput').addEventListener('input',e=>$('xBtn').disabled=e.target.value.trim()!=='刪除');
$('xInput').addEventListener('keydown',e=>{if(e.key==='Enter')doDelete()});
dlgV.addEventListener('close',()=>{viewing=null;hideMenu()});
[['D',dlgD],['E',dlgE],['N',dlgN],['L',dlgL]].forEach(([t,d])=>d._onCancel=()=>cancelEdit(t)); // Esc／返回鍵也走同一套防呆
buildDayForm(); ['taiex','taiexChg','otc','otcChg'].forEach(k=>$('d_'+k).addEventListener('input',updatePctHints));
render(); renderMkt();
