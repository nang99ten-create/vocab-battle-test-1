/* T thẳng, P/Z cung phải/trái, Q đoạn học, Y ngã ba, O đảo tròn,
 * B cầu, H hầm. Số sau dấu +/- là độ chênh cao tính bằng mét. */
window.DuaTuyen = (() => {
  'use strict';
  const DS = 2.5, {sin, cos, PI} = Math;
  function doc(text) {
    return text.split(/\s+/).map(c => {
      const [,l,a,r,dy] = /^([TPZQYOBH])(\d+)(?::(\d+))?([+-]\d+)?$/.exec(c);
      return {c,l,a:+a,r:+r||0,dy:+dy||0};
    });
  }
  function tinh(D, side = -1) {
    const K = doc(D.khuc), cho = [], forks = [], khuc = [];
    for (const [i,q] of K.entries()) {
      q.start = khuc.length;
      q.n = Math.round((q.r ? q.r*q.a*PI/180 : q.a)/DS);
      q.s = q.start*DS;
      for(let j=0;j<q.n;j++) khuc.push(i);
      if(q.l==='Q') cho.push({l:'D',a:q.start+42,b:q.start+78});
      if('YO'.includes(q.l)) forks.push({a:q.s,b:q.s+q.n*DS,round:q.l==='O'});
    }
    const N=khuc.length, R={N,n:N,K,khuc,cho,forks,ds:DS,L:N*DS};
    for(const k of 'x y z tx tz dx dy dz ux uy uz rx ry rz k doc w ro nen loai'.split(' ')) R[k]=new Float32Array(N);
    R.w.fill(D.rong/2);
    let x=0,z=0,y=D.nang,angle=0;
    for(const q of K) {
      const turn=(q.l==='P'?1:q.l==='Z'?-1:0)*q.a*PI/180;
      // Hai hướng đối xứng qua trục dọc, cùng ds, cùng tọa độ và tiếp tuyến ở hai đầu.
      const heading=u=>angle+turn*u+('YO'.includes(q.l)?side*(q.l==='O'?.88:.48)*sin(2*PI*u):0);
      const height=u=>y+q.dy*u*u*(3-2*u);
      for(let j=0;j<q.n;j++){
        const i=q.start+j,u=j/q.n,v=(j+1)/q.n,h=heading(u),mid=heading((u+v)/2);
        const dy=(height(v)-height(u))/DS, run=Math.sqrt(1-dy*dy);
        R.x[i]=x; R.z[i]=z; R.y[i]=height(u);
        R.k[i]=(heading(v)-h)/DS; R.doc[i]=Math.asin(dy);
        R.tx[i]=R.rz[i]=sin(h); R.tz[i]=-cos(h); R.rx[i]=cos(h);
        R.dx[i]=run*sin(h); R.dy[i]=dy; R.dz[i]=-run*cos(h);
        R.ux[i]=-dy*sin(h); R.uy[i]=run; R.uz[i]=dy*cos(h);
        R.loai[i]=+(q.l==='B'); R.nen[i]=q.l==='B'?0:R.y[i];
        x+=DS*run*sin(mid); z-=DS*run*cos(mid);
      }
      angle+=turn; y+=q.dy;
    }
    return R;
  }
  return {DS,doc,tinh};
})();
