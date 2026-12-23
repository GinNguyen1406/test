/* Bunniihaus · tuyết rơi Noel & Năm mới, phủ toàn trang. Chỉ là lớp hiệu ứng: không đụng nội dung, i18n, dữ liệu.
   Xem bản gốc để so sánh: thêm ?xmas=off vào địa chỉ. */
(function(){
  var q = new URLSearchParams(location.search).get('xmas');
  try{ if(q) sessionStorage.setItem('xm', q); else q = sessionStorage.getItem('xm'); }catch(e){}
  if(q === 'off') return;
  /* Tự tắt sau hết ngày 02/01/2027 (giờ VN). Sau đó có thể xoá xmas.css, xmas.js và 2 dòng gắn trong index.html, shop.html. */
  if(Date.now() >= new Date('2027-01-03T00:00:00+07:00').getTime()) return;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function rnd(a,b){ return a + Math.random()*(b-a); }
  var layer = document.createElement('div');
  layer.className = 'xm-snow';
  layer.setAttribute('aria-hidden','true');

  var N = 23;
  for(var i=0;i<N;i++){
    var depth = Math.random();                 /* 0 = xa, 1 = gần */
    var s = 9 + depth*12;                      /* 9–21px */
    var f = document.createElement('span');
    f.className = 'xm-flake ' + (Math.random() < .5 ? 'xm-blue' : 'xm-white');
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
