/* shown small inside the representations page: only the picture */
if(/[?&]embed=1/.test(location.search)){document.documentElement.classList.add('embed');
  /* each picture is centred in its tile and shrunk to fit it whole, so every tile has the same space round its picture
     (17 December 2026, Sarah-Jane: big gaps under some pictures, none under others). Pictures draw after loading, so it
     refits for a few seconds and on every resize. */
  (function(){
    function box(){return document.querySelector('.nl,.rwrap');}
    function fit(){var b=box(); if(!b) return; b.style.transform=''; var h=b.scrollHeight, H=innerHeight, k=h>H?H/h:1;
      b.style.transformOrigin='50% 0'; b.style.transform='translateY('+Math.max(0,(H-h*k)/2)+'px) scale('+k+')';}
    addEventListener('load',fit); addEventListener('resize',fit);
    var n=0, iv=setInterval(function(){fit(); if(++n>12) clearInterval(iv);},500);
  })();
}
