// Every vein of the keepsake starts at one of the lights on the map.
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => { x = clamp(x); return x*x*(3-2*x); };
function rim(u) {
  const angle = (u-.5)*2.76;
  const notch = 1-.33*Math.exp(-Math.abs(u-.5)*40);
  const radius = (1+.024*Math.cos(u*52)+.009*Math.sin(u*128))*notch;
  return [Math.sin(angle)*radius, -Math.cos(angle)*radius];
}
export function gatherLeaf(project, count, start, done) {
  const canvas = document.createElement('canvas');
  canvas.id = 'ginkgo'; canvas.setAttribute('aria-hidden','true');
  document.body.append(canvas);
  const g = canvas.getContext('2d'), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w,h,sources;
  return {
    cancel() { canvas.remove(); },
    step(now) {
      const t = (now-start)*(reduced?2:1);
      if (t>6.2) { canvas.remove(); done(); return; }
      if (w!==innerWidth || h!==innerHeight) {
        w=innerWidth; h=innerHeight;
        const dpr=Math.min(devicePixelRatio,1.5);
        canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
        g.setTransform(dpr,0,0,dpr,0,0);
        sources=Array.from({length:count},(_,i)=>project(i));
      }
      const exit=ease((t-4.9)/1.3);
      g.clearRect(0,0,w,h);
      canvas.style.opacity=1-exit;
      g.fillStyle=`rgba(21,29,35,${.76*ease(t/1.6)})`; g.fillRect(0,0,w,h);
      const r=Math.min(w*.35,h*.37)*(1+.13*exit);
      const cx=w*.5, cy=h*.63-exit*h*.08;
      const fill=ease((t-1.65)/1.6);
      g.save(); g.translate(cx,cy); g.rotate(-.08); g.scale(r,r);
      g.globalAlpha=fill;
      const gold=g.createLinearGradient(-.8,-1,.7,.08);
      gold.addColorStop(0,'#fff0ad'); gold.addColorStop(.38,'#e6ad4b'); gold.addColorStop(.66,'#ffda7b'); gold.addColorStop(1,'#a76c29');
      g.fillStyle=gold; g.strokeStyle='#ffedaf'; g.lineWidth=.005;
      g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(-.5,-.12,...rim(0));
      for(let i=1;i<=160;i++) g.lineTo(...rim(i/160));
      g.quadraticCurveTo(.52,-.15,0,0); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(0,-.014); g.quadraticCurveTo(.015,.18,-.09,.31);
      g.lineWidth=.016; g.strokeStyle='#edc573'; g.stroke();
      g.restore();
      for(let i=0;i<count;i++) {
        const u=(i+.5)/count, [rx,ry]=rim(u);
        const x=cx+r*(rx*Math.cos(.08)+ry*Math.sin(.08)), y=cy+r*(-rx*Math.sin(.08)+ry*Math.cos(.08));
        const [sx,sy]=sources[i], p=ease((t-.12-(i%8)*.067)/2.35);
        const bendX=(sx+x)/2+(u-.5)*r, bendY=Math.min(sy,y)-r*.32;
        const position=v=>[(1-v)**2*sx+2*(1-v)*v*bendX+v*v*x,(1-v)**2*sy+2*(1-v)*v*bendY+v*v*y];
        if(p<1 && !reduced) {
          g.beginPath();
          for(let j=0;j<=12;j++) { const pt=position(Math.max(0,p-.17+j*.17/12)); if(j)g.lineTo(...pt);else g.moveTo(...pt); }
          g.lineWidth=1.4; g.strokeStyle='#ffeab4b3'; g.stroke();
        }
        const vein=ease((t-2-(i%5)*.08)/1.3);
        if(vein) {
          g.beginPath(); g.moveTo(cx,cy);
          g.quadraticCurveTo(cx+(x-cx)*.42,cy+(y-cy)*.22,x,y);
          g.strokeStyle=`rgba(143,84,32,${vein*.55})`; g.lineWidth=1; g.stroke();
        }
        const [px,py]=position(p);
        const radius=(2+1.2*Math.sin(i+t*3))*(1-.8*fill);
        g.fillStyle='#fff2c7'; g.shadowBlur=9; g.shadowColor='#ffdc7e';
        g.beginPath(); g.arc(px,py,radius,0,Math.PI*2); g.fill(); g.shadowBlur=0;
      }
    }
  };
}
