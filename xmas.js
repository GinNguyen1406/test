/* Bunniihaus · tuyết rơi Noel & Năm mới, phủ toàn trang. Chỉ là lớp hiệu ứng: không đụng nội dung, i18n, dữ liệu.
   Xem bản gốc để so sánh: thêm ?xmas=off vào địa chỉ. */
(function(){
  var q = new URLSearchParams(location.search).get('xmas');
  try{ if(q) sessionStorage.setItem('xm', q); else q = sessionStorage.getItem('xm'); }catch(e){}
  if(q === 'off') return;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function rnd(a,b){ return a + Math.random()*(b-a); }
  var layer = document.createElement('div');
  layer.className = 'xm-snow';
  layer.setAttribute('aria-hidden','true');

  var N = 54;
  for(var i=0;i<N;i++){
    var depth = Math.random();                 /* 0 = xa, 1 = gần */
    var flake = Math.random() < .28;           /* ~1/4 là bông tuyết 6 cánh */
    var s = flake ? 10 + depth*9 : 4 + depth*8; /* bông 10–19px, hạt 4–12px */
    var f = document.createElement('span');
    f.className = 'xm-flake ' + (flake ? 'xm-star6' : 'xm-dot');
    f.style.cssText =
      '--x:'+rnd(0,100).toFixed(1)+'%;--s:'+s.toFixed(1)+'px;'+
      '--d:'+(20 - depth*11 + rnd(-1.5,1.5)).toFixed(1)+'s;'+   /* hạt gần rơi nhanh hơn */
      '--w:-'+rnd(0,20).toFixed(1)+'s;'+
      '--dx:'+rnd(-50,50).toFixed(0)+'px;'+
      '--o:'+(.55 + depth*.4).toFixed(2)+';'+
      '--b:'+(depth < .25 ? '.6px' : '0px');
    layer.appendChild(f);
  }
  document.body.appendChild(layer);
})();
