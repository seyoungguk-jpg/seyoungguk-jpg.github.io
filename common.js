// ===== 신청 데이터 저장: 더마랩 세미나와 같은 구글시트 웹앱(awesomewellspalounge 계정). 유입경로 칸에 "조아핏 A/B/C"가 붙어 구분됩니다 =====
var ENDPOINT = 'https://script.google.com/macros/s/AKfycbyhZeWg46dOWAYMptcp7MLb8JmhtMYLCAYUkuuD-RDDhEK1PtslCKWShLzDFOMV0_QJ/exec';
var PHONE = '01087501056';
var LP = window.LP || {tag:'조아핏', smsTag:'조아핏 문의', btnText:'신청하기', need:['name','phone']};

(function(){
  var q = new URLSearchParams(location.search);
  var s = [q.get('utm_source'), q.get('utm_campaign'), q.get('utm_content')].filter(Boolean).join(' / ');
  var el = document.getElementById('source');
  if (el) el.value = LP.tag + ' | ' + (s || (document.referrer ? 'ref: ' + document.referrer : 'direct'));
})();

var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('on'); io.unobserve(e.target);} }); }, {threshold:.12});
document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el); });

var sticky = document.getElementById('sticky');
new IntersectionObserver(function(es){ sticky.classList.toggle('hide', es[0].isIntersecting); }, {threshold:.15}).observe(document.getElementById('applyForm'));

document.getElementById('policyTg').addEventListener('click', function(){ document.getElementById('policy').classList.toggle('open'); });

function smsHref(body){ var sep = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? '&' : '?'; return 'sms:' + PHONE + sep + 'body=' + encodeURIComponent(body); }
document.getElementById('smsLink').href = smsHref('[' + LP.smsTag + '] 성함/연락처: ');

var ph = document.getElementById('phone');
ph.addEventListener('input', function(){
  var d = ph.value.replace(/\D/g,'').slice(0,11);
  ph.value = d.length < 4 ? d : d.length < 8 ? d.slice(0,3)+'-'+d.slice(3) : d.slice(0,3)+'-'+d.slice(3,d.length-4)+'-'+d.slice(-4);
});

var form = document.getElementById('applyForm'), msg = document.getElementById('formMsg'), btn = document.getElementById('submitBtn');
form.addEventListener('submit', function(e){
  e.preventDefault();
  for (var i=0;i<LP.need.length;i++){ var el = document.getElementById(LP.need[i]); if(!el.value.trim()){ msg.textContent='필수 항목을 입력해 주세요.'; el.focus(); return; } }
  if (ph.value.replace(/\D/g,'').length < 10){ msg.textContent='연락처를 정확히 입력해 주세요.'; ph.focus(); return; }
  if (!document.getElementById('agree').checked){ msg.textContent='개인정보 수집·이용에 동의해 주세요.'; return; }
  var fd = new FormData(form);
  if (LP.beforeSend) LP.beforeSend(fd);
  var rid = Date.now().toString(36) + Math.random().toString(36).slice(2,8);
  fd.set('rid', rid);
  var data = new URLSearchParams(fd);
  btn.disabled = true; btn.textContent = '접수 중...'; msg.textContent='';
  function done(){
    if (window.fbq) fbq('track','Lead', {content_name:LP.tag});
    document.getElementById('doneSms').href = smsHref('[' + LP.smsTag + ' 신청 완료] ' + document.getElementById('name').value + ' 입니다. 안내 부탁드립니다.');
    document.getElementById('doneModal').classList.add('on');
    form.reset(); btn.textContent = '신청 완료';
  }
  function fail(){
    msg.textContent='전송에 실패했습니다. 잠시 후 다시 시도하시거나 010-8750-1056으로 전화·문자 주세요.';
    btn.disabled = false; btn.textContent = LP.btnText;
  }
  function fallback(){
    // 같은 rid로 한 번 더 보냄(서버에서 중복 방지)
    var sent = false;
    try { if (navigator.sendBeacon) sent = navigator.sendBeacon(ENDPOINT, new Blob([data.toString()], {type:'application/x-www-form-urlencoded'})); } catch(e){}
    fetch(ENDPOINT, {method:'POST', mode:'no-cors', credentials:'omit', body:data}).then(done).catch(function(){ sent ? done() : fail(); });
  }
  var ctrl = window.AbortController ? new AbortController() : null;
  var to = setTimeout(function(){ if (ctrl) ctrl.abort(); }, 12000);
  fetch(ENDPOINT + '?' + data.toString(), {method:'GET', credentials:'omit', cache:'no-store', signal: ctrl ? ctrl.signal : undefined})
    .then(function(r){ return r.json(); })
    .then(function(j){ clearTimeout(to); if (j && j.ok) done(); else fallback(); })
    .catch(function(){ clearTimeout(to); fallback(); });
});

// 공통: 화면에 보일 때만 재생되는 "영상형" 스테이지 헬퍼
function Stage(el, build){
  var timers = [], running = false, prog = el.querySelector('.prog');
  function T(fn, ms){ timers.push(setTimeout(fn, ms)); }
  function stop(){ timers.forEach(clearTimeout); timers = []; running = false; }
  function run(){
    running = true;
    var total = build(T);
    if (prog){ prog.style.transition='none'; prog.style.width='0'; void prog.offsetWidth; prog.style.transition='width '+total+'ms linear'; prog.style.width='100%'; }
    T(run, total);
  }
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches){ el.classList.add('static'); }
  new IntersectionObserver(function(es){
    if (es[0].isIntersecting){ if(!running) run(); } else { stop(); }
  }, {threshold:.35}).observe(el);
}
function setCap(cap, i, b, p){
  cap.classList.add('sw');
  setTimeout(function(){ cap.innerHTML = '<i>'+i+'</i><b>'+b+'</b><p>'+p+'</p>'; cap.classList.remove('sw'); }, 220);
}
