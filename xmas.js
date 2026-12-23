/* Bunniihaus · Noel & Năm mới hero · BẢN DEMO. Bật bằng ?xmas=1|2|3, tắt bằng ?xmas=off.
   Chỉ thêm lớp trang trí vào hero; không đụng tới nội dung, i18n hay dữ liệu sản phẩm. */
(function(){
  var q = new URLSearchParams(location.search).get('xmas');
  var store = null; try{ store = sessionStorage.getItem('xm'); }catch(e){}
  var v = q || store || '1';
  if(q){ try{ sessionStorage.setItem('xm', q); }catch(e){} }
  if(['1','2','3','off'].indexOf(v) < 0) v = '1';
  var EN = (window.LANG === 'en') || location.pathname.indexOf('/en') === 0;
  var root = document.documentElement;
  var hero = document.querySelector('section.hero');
  var shop = !!(hero && hero.querySelector('.hl'));
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function rnd(a,b){ return a + Math.random()*(b-a); }

  function switcher(){
    var s = el('nav','xm-switch'); s.setAttribute('aria-label','Demo');
    s.appendChild(el('span','',EN ? 'Preview' : 'Xem thử'));
    [['1', EN?'Snow globe':'Quả cầu tuyết'],['2', EN?'Gift wrap':'Quà Noel'],['3', EN?'Hello 2027':'Chào 2027'],['off', EN?'Original':'Bản gốc']].forEach(function(o){
      var a = el('a', v === o[0] ? 'on' : '', o[1]);
      a.href = location.pathname + '?xmas=' + o[0];
      if(v === o[0]) a.setAttribute('aria-current','true');
      s.appendChild(a);
    });
    document.body.appendChild(s);
  }

  if(!hero){ return; }
  if(v === 'off'){ switcher(); return; }
  root.classList.add('xm','xm-' + v);

  var layer = el('div','xm-layer'); layer.setAttribute('aria-hidden','true');
  var back  = el('div','xm-back');  back.setAttribute('aria-hidden','true');
  hero.appendChild(layer); hero.insertBefore(back, hero.firstChild);

  /* chip dưới badge (trang chủ) hoặc trên dòng Authentic (shop) */
  var chip = el('p','xm-chip');
  var anchorHome = hero.querySelector('.hero-badge');
  var anchorShop = hero.querySelector('.hey');
  function putChip(html){
    chip.innerHTML = html;
    if(anchorHome) anchorHome.insertAdjacentElement('afterend', chip);
    else if(anchorShop) anchorShop.parentNode.insertBefore(chip, anchorShop);
  }
  var svgTree = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l4.2 6H13.5l4 5.2h-3l3.5 4.8H6l3.5-4.8h-3l4-5.2H7.8z" fill="currentColor"/><rect x="10.5" y="18" width="3" height="4" rx=".8" fill="#8A5A3C"/></svg>';
  var svgGift = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2.2" fill="#D8334F"/><rect x="10.5" y="9" width="3" height="12" fill="#fff"/><rect x="2" y="6" width="20" height="4.5" rx="1.6" fill="#E8546D"/><path d="M12 6C9 6 7.5 2.5 9.8 2.2 11.6 2 12 4.3 12 6zm0 0c3 0 4.5-3.5 2.2-3.8C12.4 2 12 4.3 12 6z" fill="#D8334F"/></svg>';
  var svgStar = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" fill="currentColor"/></svg>';

  /* ── tuyết ── */
  function snow(n){
    for(var i=0;i<n;i++){
      var f = el('span','xm-flake'), s = rnd(3,9);
      f.style.cssText = 'left:'+rnd(0,100).toFixed(1)+'%;width:'+s.toFixed(1)+'px;height:'+s.toFixed(1)+'px;--d:'+rnd(9,18).toFixed(1)+'s;--w:-'+rnd(0,18).toFixed(1)+'s;--dx:'+rnd(-40,40).toFixed(0)+'px;opacity:'+rnd(.55,.95).toFixed(2);
      layer.appendChild(f);
    }
  }
  function setH(){ layer.style.setProperty('--xmh', (hero.offsetHeight + 24) + 'px'); }

  /* ── đèn dây (phương án 2) ── */
  var garland = null;
  function buildGarland(){
    if(garland) garland.remove();
    garland = el('div','');
    var w = hero.clientWidth, swags = Math.max(2, Math.round(w/380)), depth = shop ? 20 : 28, top = shop ? 4 : 2;
    var pts = [], bulbs = Math.max(8, Math.round(w/44)), colors = ['#FF5C93','#FFD36B','#5BAEE0','#3FA37F','#E8546D','#FFF3B8'];
    function y(x){ var t = (x*swags)%1; return top + depth*4*t*(1-t); }
    for(var x=0;x<=1.0001;x+=1/120) pts.push((x*w).toFixed(1)+','+y(x).toFixed(1));
    garland.innerHTML = '<svg class="xm-wire" viewBox="0 0 '+w+' 60" preserveAspectRatio="none" aria-hidden="true"><path d="M'+pts.join(' L')+'"/></svg>';
    for(var i=0;i<bulbs;i++){
      var px = (i+.5)/bulbs, b = el('span','xm-bulb');
      b.style.cssText = 'left:'+(px*100).toFixed(2)+'%;top:'+(y(px)+1).toFixed(1)+'px;--c:'+colors[i%colors.length]+';--t:'+rnd(1.8,3.4).toFixed(1)+'s;--w:-'+rnd(0,3).toFixed(1)+'s';
      garland.appendChild(b);
    }
    layer.appendChild(garland);
  }

  /* ── sao lấp lánh (phương án 3) ── */
  function stars(n){
    var cols = ['#E9A93A','#F6C760','#FF5C93','#5BAEE0','#FFFFFF'];
    for(var i=0;i<n;i++){
      var s = el('span','xm-star');
      s.style.cssText = 'left:'+rnd(2,96).toFixed(1)+'%;top:'+rnd(4,92).toFixed(1)+'%;--s:'+rnd(9,24).toFixed(0)+'px;--c:'+cols[i%cols.length]+';--t:'+rnd(2.2,4.4).toFixed(1)+'s;--w:-'+rnd(0,4).toFixed(1)+'s';
      layer.appendChild(s);
    }
  }

  var stage = hero.querySelector('.stage');
  var stageWrap = hero.querySelector('.stage-wrap');

  if(v === '1'){
    putChip(svgTree + (EN ? 'A cosy Christmas' : 'Giáng sinh ấm áp'));
    snow(reduce ? 0 : (shop ? 26 : 40));
    var mound = el('div','xm-mound');
    mound.innerHTML = '<svg viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40C50 18 90 24 140 38s100 18 150-4 80-8 110 4v52H0z" fill="#fff"/><path d="M0 40C50 18 90 24 140 38s100 18 150-4 80-8 110 4" fill="none" stroke="#DCEBF6" stroke-width="2"/></svg>';
    if(stage){
      stage.appendChild(mound);
      var base = el('div','xm-base', EN ? 'Merry Christmas' : 'Giáng sinh vui vẻ'); base.setAttribute('aria-hidden','true');
      stageWrap.appendChild(base);
    } else { hero.appendChild(mound); }
  }
  if(v === '2'){
    putChip(svgGift + (EN ? 'Christmas gifts from Bunniihaus' : 'Quà Noel từ Bunniihaus'));
    snow(reduce ? 0 : 12);
    buildGarland();
    if(stageWrap){
      var bow = el('div','xm-bow'); bow.setAttribute('aria-hidden','true');
      bow.innerHTML = '<svg viewBox="0 0 120 80"><path d="M60 46C42 18 8 14 6 34c-2 18 30 20 54 12z" fill="#E8546D"/><path d="M60 46C78 18 112 14 114 34c2 18-30 20-54 12z" fill="#E8546D"/><path d="M60 46C44 26 22 26 18 36c-3 8 18 12 42 10z" fill="#D8334F"/><path d="M60 46C76 26 98 26 102 36c3 8-18 12-42 10z" fill="#D8334F"/><path d="M60 46L40 76l12-3 8-14 8 14 12 3z" fill="#C42A45"/><rect x="50" y="38" width="20" height="16" rx="6" fill="#B02239"/></svg>';
      stageWrap.appendChild(bow);
    }
  }
  if(v === '3'){
    var end = new Date('2027-01-01T00:00:00+07:00');
    var upd = function(){
      var ms = end - new Date(), d = Math.floor(ms/864e5), h = Math.floor(ms%864e5/36e5), t;
      if(ms <= 0) t = EN ? 'Happy New Year 2027!' : 'Chúc mừng năm mới 2027!';
      else if(d >= 1) t = EN ? (d + (d === 1 ? ' day' : ' days') + ' until 2027') : ('Còn ' + d + ' ngày nữa là 2027');
      else t = EN ? (h + ' hours until 2027') : ('Còn ' + h + ' giờ nữa là 2027');
      chip.innerHTML = svgStar + t;
    };
    putChip(''); upd(); setInterval(upd, 6e4);
    var yr = el('div','xm-year','2027');
    if(stage){ yr.className += ' xm-year-in'; stage.insertBefore(yr, stage.firstChild); } else { back.appendChild(yr); }
    stars(reduce ? 10 : 18);
  }

  setH();
  var rz; window.addEventListener('resize', function(){ clearTimeout(rz); rz = setTimeout(function(){ setH(); if(v==='2') buildGarland(); }, 150); });
  switcher();
})();
