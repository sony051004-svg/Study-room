/* 하루치 진도표 → 하위 페이지 슬림 복귀 바 (second.html 전용 보조)
 * second.html 에서 `?date=YYYY-MM-DD&item=<과목키>` 로 넘어오면 페이지 맨 위에
 *   [← 1/1(금) 진도표로 돌아가기]  [✓ 영어 완료 체크하고 돌아가기]
 * 슬림 바를 띄운다. 완료 체크를 누르면 localStorage 의 그 날짜·과목 체크를 '1'로 저장하고
 * (+10 XP · +5 P 는 아직 안 되어 있을 때만 한 번) second.html?date=...&done=<과목키> 로 돌아간다.
 * date 파라미터가 없으면 아무 것도 하지 않는다. */
(function () {
  var LABELS = { kor: '국어', math: '수학', soc: '사회', sci: '과학', eng: '영어', read: '독서', art: '예체능·도덕' };
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  var params;
  try { params = new URLSearchParams(window.location.search); } catch (e) { return; }
  var date = params.get('date') || '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
  var item = params.get('item') || '';
  var label = LABELS[item] || '';

  function dateText(k) {
    var p = k.split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return Number(p[1]) + '/' + Number(p[2]) + ' (' + WD[d.getDay()] + ')';
  }
  function getNum(k) {
    var v = parseInt(localStorage.getItem(k) || '0', 10);
    return (isFinite(v) && v > 0) ? v : 0;
  }
  function keyFor() { return 'nb_jan2027_' + date + '_' + item; }
  function isDone() { try { return localStorage.getItem(keyFor()) === '1'; } catch (e) { return false; } }
  function award() {
    try {
      localStorage.setItem('nb_xp', String(getNum('nb_xp') + 10));
      localStorage.setItem('nb_pts', String(getNum('nb_pts') + 5));
    } catch (e) {}
  }
  function backHref(done) {
    return 'second.html?date=' + encodeURIComponent(date) + (done && label ? '&done=' + encodeURIComponent(item) : '');
  }

  function build() {
    var css = '' +
      '#jan-return-bar{position:sticky;top:0;z-index:9999;display:flex;align-items:center;justify-content:space-between;gap:6px 10px;flex-wrap:wrap;padding:8px 14px;background:#14261F;color:#FFFDF7;font-family:-apple-system,BlinkMacSystemFont,"Malgun Gothic","Apple SD Gothic Neo",sans-serif;font-size:13px;font-weight:800;line-height:1.3;box-shadow:0 4px 16px rgba(0,0,0,.22)}' +
      '#jan-return-bar a.jrb-back{color:#FFFDF7;text-decoration:none;background:rgba(255,255,255,.15);padding:7px 13px;border-radius:999px;white-space:nowrap}' +
      '#jan-return-bar a.jrb-back:hover{background:rgba(255,255,255,.26)}' +
      '#jan-return-bar .jrb-what{font-size:12px;font-weight:700;color:#BFD3C8;flex:1 1 auto;text-align:center;min-width:0}' +
      '#jan-return-bar #janReturnDone{border:none;cursor:pointer;font-family:inherit;font-size:13px;font-weight:800;padding:8px 14px;border-radius:999px;background:#0D9468;color:#fff;white-space:nowrap}' +
      '#jan-return-bar #janReturnDone:hover{filter:brightness(1.08)}' +
      '#jan-return-bar #janReturnDone.jrb-already{background:rgba(255,255,255,.16);color:#D7F5E7}' +
      'body.jrb-on .hdr,body.jrb-on .topbar{top:var(--jrb-h,46px)!important}' +
      'body.jrb-on .detail{top:calc(74px + var(--jrb-h,46px))!important}' +
      '@media(max-width:620px){#jan-return-bar .jrb-what{display:none}#jan-return-bar{justify-content:center}}';
    var st = document.createElement('style');
    st.id = 'jan-return-bar-style';
    st.textContent = css;
    document.head.appendChild(st);

    var bar = document.createElement('div');
    bar.id = 'jan-return-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', '진도표로 돌아가기');
    bar.innerHTML =
      '<a class="jrb-back" id="janReturnBack" href="' + backHref(false) + '">← ' + dateText(date) + ' 진도표로 돌아가기</a>' +
      '<span class="jrb-what"></span>' +
      (label ? '<button type="button" id="janReturnDone"></button>' : '');
    document.body.insertBefore(bar, document.body.firstChild);
    document.body.classList.add('jrb-on');

    var what = bar.querySelector('.jrb-what');
    var doneBtn = document.getElementById('janReturnDone');
    function syncHeight() {
      var h = bar.offsetHeight || 46;
      document.documentElement.style.setProperty('--jrb-h', h + 'px');
    }
    syncHeight();
    window.addEventListener('resize', syncHeight);
    window.addEventListener('load', syncHeight);
    if (window.ResizeObserver) { try { new ResizeObserver(syncHeight).observe(bar); } catch (e) {} }

    function paint() {
      var done = isDone();
      if (what) what.textContent = label ? (label + (done ? ' 완료!' : ' 공부 중')) : '';
      if (doneBtn) {
        doneBtn.textContent = done ? ('✓ ' + label + ' 완료됨 · 돌아가기') : ('✓ ' + label + ' 완료 체크하고 돌아가기');
        if (done) doneBtn.classList.add('jrb-already'); else doneBtn.classList.remove('jrb-already');
      }
    }
    paint();
    if (doneBtn) {
      doneBtn.addEventListener('click', function () {
        var was = isDone();
        try { localStorage.setItem(keyFor(), '1'); } catch (e) {}
        if (!was) award();
        window.location.href = backHref(true);
      });
    }
  }

  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build);
})();
