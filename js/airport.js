// A translucent print on the three panes of the original terminal illustration.
import * as THREE from 'three';

const clamp = x => Math.max(0, Math.min(1, x));
export function airport(k) {
  k.noFill();
  k.ground('floor');
  const wall = k.card('airport_window', 0, -8.2, 8, { yaw: 0 });
  k.card('o29_03', .8, -1.7, 1.9, { yaw: 0 });
  const passenger = k.card('s24v3_01', -4.1, -.8, 4.4, { yaw: 0 });
  k.rock(passenger, .014, 4);
  const canvas = document.createElement('canvas');
  canvas.width = 1040; canvas.height = 340;
  const g = canvas.getContext('2d'), map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.generateMipmaps = false; map.minFilter = THREE.LinearFilter;
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(8*1040/340, 8),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }));
  pane.position.set(0,4,.12);
  wall.pivot.add(pane);
  const plane = k.images.o24_03, tower = k.images.o24_02;
  const bridge = k.images.o08_06;
  const disk = (x,y,r,color) => {
    g.beginPath(); g.arc(x,y,r,0,2*Math.PI); g.fillStyle=color; g.fill();
  };
  function horizon(u, moon) {
    if (u < 0 || u > 1) return;
    const x = 77 + 878*u, y = 169 - 92*Math.sin(Math.PI*u);
    const halo = g.createRadialGradient(x,y,4,x,y,54);
    halo.addColorStop(0,moon?'#dbf1fb88':'#ffebafa8'); halo.addColorStop(1,'#ffecd000');
    disk(x,y,54,halo);
    if (moon) {
      g.beginPath(); g.arc(x,y,15,.36*Math.PI,1.58*Math.PI);
      g.quadraticCurveTo(x-6,y+5,x+15*Math.cos(.36*Math.PI),y+15*Math.sin(.36*Math.PI));
      g.fillStyle='#fff2c7'; g.fill();
    } else disk(x,y,15,'#fff1b3');
  }
  let last = -1, status;
  k.on('arrive', () => {
    last = -1;
    status = document.createElement('div'); status.className = 'flight-log';
    status.innerHTML = '<span></span><time></time><i></i>';
    document.querySelector('#note .notes').append(status);
  });
  k.on('leave', () => { status?.remove(); status = null; });
  k.tick(t => {
    // Sixteen seconds on the page span one complete 05:00-to-05:00 day.
    const frame = Math.floor(Math.min(16,t)*16);
    if (frame === last) return;
    last = frame;
    const elapsed = frame/256*24, hour = 5 + elapsed;
    const elevation = Math.sin((hour-6)*Math.PI/12);
    const night = clamp(.42 - elevation*1.8);
    const twilight = clamp(1-Math.abs(elevation)*3);
    k.setMoodPos(night*2.65 + twilight*.34);
    g.clearRect(0,0,1040,340); g.save();
    g.beginPath(); g.roundRect(34,54,970,210,[24,24,0,0]); g.clip();
    g.beginPath(); g.rect(34,54,315,210); g.rect(360,54,320,210); g.rect(692,54,312,210); g.clip();
    const sky = g.createLinearGradient(0,54,0,250);
    sky.addColorStop(0,`rgba(20,41,82,${.1+.79*night})`);
    sky.addColorStop(.54,`rgba(${Math.round(63+170*twilight)},${Math.round(72+63*twilight)},106,${.15+.64*night+.16*twilight})`);
    sky.addColorStop(1,`rgba(18,39,57,${night*.76})`);
    g.fillStyle=sky; g.fillRect(34,54,970,210);
    for (let i=0;i<41;i++) disk(40+(i*137)%956,57+(i*43)%73,i%6===0?1.5:.85,`rgba(255,247,215,${night*.92})`);
    horizon((hour-6)/12,false); horizon(((hour+6)%24)/12,true);
    // Low silhouettes sit in the existing far bank, like a second layer of cut paper.
    const guangzhou = clamp((hour-8)/3)*clamp((25-hour)/3);
    for (const [im,x,y,h,alpha] of [[bridge,760,184,27,1-guangzhou],[tower,780,183,64,guangzhou]]) {
      if (!im || alpha<=0) continue;
      g.globalAlpha=.83*alpha; g.drawImage(im,x,y-h,h*im.width/im.height,h);
    }
    g.globalAlpha=1;
    for(let i=0;i<44;i++) disk(44+i*22,211+(i%2)*2,1.6,`rgba(255,217,139,${.28+.68*night})`);
    const inbound = hour >= 16, u = clamp((hour-(inbound?17:6))/5);
    const dir=inbound?-1:1, height=Math.sin(Math.PI*u);
    const x=inbound?928-821*u:107+821*u, y=205-88*height;
    g.save(); g.translate(x,y); g.rotate(-dir*.25*Math.cos(Math.PI*u)*Math.min(1,height*5));
    g.scale(-dir,1);
    const ph=34, pw=plane.width/plane.height*ph;
    g.drawImage(plane,-pw/2,-ph,pw,ph); g.restore();
    g.restore(); map.needsUpdate=true;
    if(status) {
      const minutes=Math.floor(hour*60)%1440;
      status.querySelector('time').textContent=(hour>=24?'次日 ':'')+String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
      status.firstChild.textContent=hour<6?'杭州 · 候机':hour<11?'杭州 → 广州':hour<17?'广州 · 停留':hour<22?'广州 → 杭州':'杭州 · 归来';
      status.lastChild.style.transform='scaleX('+elapsed/24+')';
    }
  });
}
