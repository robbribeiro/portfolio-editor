import { drawSignature } from "./drawSignature";
import { useLayoutEffect, useRef, useState } from "react";

let cachedAssets = null;
let assetsPromise = null;

export function preloadHeroAssets() {
  if (cachedAssets) return Promise.resolve(cachedAssets);
  if (!assetsPromise) {
    const images = ["dock", "snow", "left_sign", "right_sign"].map(name => {
      const image = new Image();
      image.src = "/media/hero/" + name + ".webp";
      return image;
    });
    assetsPromise = Promise.all(images.map(image => image.decode()))
      .then(() => { cachedAssets = images; return images; })
      .catch(err => { assetsPromise = null; throw err; });
  }
  return assetsPromise;
}

function paint(canvas, brand, line, [dock, forts, left, right]) {
  const W = canvas.clientWidth, H = canvas.clientHeight;
  if (!W || !H) return;
  const d = Math.min(devicePixelRatio, 3, 3200 / Math.max(W,H));
  let c = canvas.getContext("2d");
function gradient(top,bottom,...colors){
  const g=c.createLinearGradient(0,top,0,bottom)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
}
  canvas.width=W*d;canvas.height=H*d
  const w=900*W/H, mobile=w<850
  c.setTransform(H*d/900,0,0,H*d/900,0,0)
  c.lineJoin='round'
  c.fillStyle='#fff'
  c.fillRect(0,0,w,900)
  // Keep the mountain ridge wide, independently of the height of the snowfield.
  const portrait=w<850
  const width=portrait?960:1480
  const sky=portrait?Math.max(40,245-w*.2):0
  const ridge=portrait?Math.min(350,w*.54):450
  c.fillStyle=gradient(0,sky+1,'#003975','#004c91')
  c.fillRect(0,0,w,sky+1)
  const scale=portrait?Math.min(.60,w/885):Math.min(1.1,w/1370)
  for(const side of (portrait?[0,1]:[0])){
    c.save()
    c.translate(side*w,900)
    c.scale(side?scale:-scale,scale)
    c.drawImage(forts,0,0,525,330,-525,-330,525,330)
    c.restore()
  }
  if(portrait){
    c.drawImage(dock,275,0,width,400,0,sky,w,ridge)
  }else{
    c.save()
    c.scale(w/1480,1.125)
    c.clip(new Path2D('M0 0H1480V800L1130 800L1130 580L360 495L0 390Z'))
    c.drawImage(dock,0,0,width,800,0,0,width,800)
    c.fillStyle=gradient(693,737,"#ffffff00","#ffffff")
    c.fillRect(1130,693,350,107)
    c.restore()
  }
  if(portrait){
    c.save()
    const zoom=Math.min(.76,w/740)
    c.translate(w,900)
    c.scale(zoom,zoom)
    c.clip(new Path2D('M0 -440 L-95 -405 L-235 -363 L-355 -300 V0 H0Z'))
    c.drawImage(dock,1094,283,355,440,-355,-440,355,440)
    c.restore()
  }
  const unit = portrait ? Math.min(.85,w/700) : Math.min(1.24,w/1480)
  const leftY = portrait ? sky + ridge * .53 : 342
  const rightY = portrait ? sky + ridge * .62 : 235
  c.drawImage(left, w*.071 - 32*unit, leftY, 65*unit, 73*unit)
  c.drawImage(right, w*.914 - 28*unit, rightY, 56*unit, 64*unit)
  c = brand.getContext("2d")
  brand.width = canvas.width
  brand.height = canvas.height
  c.setTransform(H*d/900,0,0,H*d/900,0,0)
  c.lineJoin="round"
  c.save();c.translate(w/2,470)
  const s=Math.min(w*(mobile?.00072:.00046),1.04)
  c.scale(s,s);drawSignature(c,line);c.restore()
}

export default function SnowHero({lang}) {
  const landscape = useRef(null);
  const brand = useRef(null);
  const [failed, setFailed] = useState(false);
  const line = lang === "pt" ? "EDITOR DE VÍDEOS" : "VIDEO EDITOR";
  useLayoutEffect(() => {
    let disposed = false;
    let activeAssets = cachedAssets;
    function render() {
      if (disposed || !landscape.current || !brand.current || !activeAssets) return;
      paint(landscape.current, brand.current, line, activeAssets);
    }
    const resize = new ResizeObserver(render);
    if (activeAssets) {
      render();
      resize.observe(landscape.current);
    } else {
      preloadHeroAssets()
        .then(assets => {
          if (disposed) return;
          activeAssets = assets;
          setFailed(false);
          render();
          resize.observe(landscape.current);
        })
        .catch(() => { if (!disposed) setFailed(true); });
    }
    return () => { disposed = true; resize.disconnect(); };
  }, [line]);
  return <section className="snow-hero">
    <canvas ref={landscape} aria-hidden="true" />
    <h1 className={failed ? "hero-fallback" : "sr-only"}>Rob<br/>{line}</h1>
    <canvas ref={brand} aria-hidden="true" />
  </section>;
}

