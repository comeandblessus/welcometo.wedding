/* Welcome To Wedding — cinematic effects for the Temple theme.
 * Loaded after temples.js and before wedding.js on temple pages. The engine calls:
 *   TempleFX.init(ctx)      once at boot (ctx: petals, sparks, u, lang)
 *   TempleFX.intro(scene)   the opening: sealed invitation, doors, courtyard, reveal, which then stays on as the top of the page (scene: guest, names, date, place, svg, still, settle)
 *   TempleFX.decorate(root) after every render (rays, lanterns, tap-to-offer-flowers)
 * Pure CSS + canvas + WebAudio; no libraries, no media files.
 */
(function () {
  'use strict';
  var ctx = null, ac = null;
  var EA = (window.WTW_BASE || '').replace(/\/$/, '') + '/assets/openings/';   // painted envelope and seal

  var CSS = [
    '.tfx{position:fixed;inset:0;z-index:100;overflow:hidden;background:#120507;color:#f6e7c8;-webkit-tap-highlight-color:transparent;transition:opacity 1s ease}',
    '.tfx *{box-sizing:border-box}',
    '.tfx.s-leave{opacity:0;pointer-events:none}',
    /* courtyard: layers that separate as the viewpoint moves forward */
    '.tfx-court{position:absolute;inset:0;overflow:hidden}',
    /* painted temple walkthroughs (art: Codex): through the temple's own gateway, towards the temple in its setting */
    '.g-bg{position:absolute;inset:-2%;background:var(--w) 50% 22%/cover no-repeat}',
    '@media (orientation:portrait){.g-bg{background-image:var(--t);background-position:50% 50%}}',
    '.g-water{position:absolute;left:0;right:0;top:var(--wt);height:var(--wh);pointer-events:none;mix-blend-mode:screen;opacity:.5;',
    '-webkit-mask:linear-gradient(transparent,#000 25%,#000 75%,transparent);mask:linear-gradient(transparent,#000 25%,#000 75%,transparent);',
    'background:repeating-linear-gradient(100deg,transparent 0 46px,rgba(255,226,160,.22) 46px 50px,transparent 50px 92px),repeating-linear-gradient(80deg,transparent 0 70px,rgba(255,240,200,.16) 70px 73px,transparent 73px 140px);background-size:300px 100%,420px 100%;animation:gWater 9s linear infinite}',
    '@media (orientation:portrait){.g-water{top:var(--tt);height:var(--th)}}',
    '.g-mist{position:absolute;left:-30%;right:-30%;top:30%;height:45%;pointer-events:none;opacity:.55;background:radial-gradient(ellipse 30% 40% at 20% 50%,rgba(255,255,255,.55),transparent 70%),radial-gradient(ellipse 25% 35% at 60% 40%,rgba(255,245,235,.45),transparent 70%),radial-gradient(ellipse 28% 30% at 90% 60%,rgba(255,255,255,.4),transparent 70%);animation:gMist 26s ease-in-out infinite alternate}',
    '@keyframes gMist{to{transform:translateX(18%)}}',
    '@keyframes gWater{to{background-position:300px 0,-420px 0}}',
    '.g-glint{position:absolute;width:4px;height:4px;border-radius:50%;background:#fff6d8;box-shadow:0 0 8px 3px rgba(255,220,140,.8);opacity:0;animation:gGlint var(--d) ease-in-out var(--dl) infinite}',
    '@keyframes gGlint{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1)}}',
    '.g-birds{position:absolute;inset:0;pointer-events:none;overflow:hidden}',
    '.g-birds svg{position:absolute;left:-8%;width:var(--z);height:auto;color:rgba(40,20,30,.75);opacity:0}',
    '.tfx.s-open .g-birds svg{animation:gFly var(--d) linear var(--dl) forwards}',
    '@keyframes gFly{0%{opacity:0;transform:translate(0,0)}8%{opacity:1}100%{opacity:.9;transform:translate(118vw,var(--dy))}}',
    '.g-gate{position:absolute;inset:0;background:var(--w) 50% 50%/cover no-repeat;transform-origin:50% 55%;transition:transform 2.6s cubic-bezier(.4,0,.2,1),opacity 1.4s ease .9s}',
    '@media (orientation:portrait){.g-gate{background-image:var(--t)}}',
    '.tfx.s-enter .g-gate{transform:scale(2.3);opacity:0}',
    '.tfx.scene .l0{transform-origin:50% 48%}.tfx.scene.s-enter .l0{transform:scale(1.22)}.tfx.scene.s-enter .l1{transform:scale(1.22)}',
    '.tfx.scene .c-dark{opacity:.45}',
    '.g-walk{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .3s}.g-walk.on{opacity:1}',
    '.tfx.scene.webgl.s-enter .l0,.tfx.scene.webgl.s-enter .l1{transform:none}',
    '.tfx.scene.webgl .g-water,.tfx.scene.webgl .g-glint,.tfx.scene.webgl .g-mist{visibility:hidden}.tfx.scene.webgl.s-reveal .g-water,.tfx.scene.webgl.s-reveal .g-glint,.tfx.scene.webgl.s-reveal .g-mist{visibility:visible}',
    '.tfx.scene.webgl.s-open .g-gate{transform:scale(2.6);opacity:0;transition:transform 2.4s cubic-bezier(.45,0,.3,1) .35s,opacity 1.2s ease 1.2s}',
    '.g-scrim{position:absolute;inset:0;pointer-events:none;background:linear-gradient(rgba(22,8,24,.82) 0,rgba(22,8,24,.55) 30%,rgba(22,8,24,0) 55%);opacity:0;transition:opacity 1.2s ease}',
    '.tfx.scene.s-reveal .g-scrim{opacity:1}.tfx.gold .tfx-kolam{display:none}',
    '.tfx .tl{position:absolute;inset:0;transform-origin:50% 58%;transition:transform 3.4s cubic-bezier(.3,.05,.15,1)}',
    /* moving parts get their own layers from the start, so the browser paints them while the invitation waits, not on the first frame of the opening */
    '.tfx:not(.scene-top) :is(.g-gate,.tfx-gate,.tfx-door){will-change:transform}.tfx .tl{will-change:transform}',
    '.tfx.s-enter .l0{transform:scale(1.03)}.tfx.s-enter .l1{transform:scale(1.1)}.tfx.s-enter .l2{transform:scale(1.22)}.tfx.s-enter .l3{transform:scale(1.42)}.tfx.s-enter .l4{transform:scale(1.85)}',
    '.c-sky{position:absolute;inset:0;background:linear-gradient(#1a0810 0%,#4a1a14 30%,#a24a22 50%,#f0a560 58%,#5a2814 58.2%,#2a1009 100%)}',
    '.c-glow{position:absolute;left:50%;top:58%;width:130vmax;height:70vmax;transform:translate(-50%,-50%);background:radial-gradient(ellipse at center,rgba(255,226,170,.85) 0,rgba(255,170,90,.35) 22%,transparent 55%)}',
    '.c-path{position:absolute;left:0;right:0;top:58%;bottom:0;clip-path:polygon(47% 0,53% 0,78% 100%,22% 100%);background:linear-gradient(#e7b277,#8a4a24);opacity:.55}',
    '.c-path::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(180deg,transparent 0 9%,rgba(60,20,8,.35) 9% 9.6%)}',
    '.c-temple{position:absolute;left:50%;bottom:41%;height:min(30vh,300px);transform:translateX(-50%);filter:drop-shadow(0 0 16px rgba(255,200,120,.55)) brightness(.92)}',
    '.c-temple svg,.c-temple img{height:100%;width:auto;display:block}',
    '.tfx .pl{position:absolute;bottom:var(--b);left:calc(50% + var(--x));height:var(--h);width:calc(var(--h) * .13);margin-left:calc(var(--h) * -.065);background:repeating-linear-gradient(180deg,transparent 0 16%,rgba(255,214,150,.22) 16% 17.2%,transparent 17.2% 19%),linear-gradient(90deg,#2a0f07,#7a4428 30%,#c38a55 50%,#7a4428 70%,#2a0f07);filter:brightness(var(--br))}',
    '.tfx .pl::before{content:"";position:absolute;left:-32%;right:-32%;top:-5%;height:6%;border-radius:3px;background:linear-gradient(#d9a441,#6b3a1a);box-shadow:0 3px 0 rgba(0,0,0,.3)}',
    '.tfx .pl::after{content:"";position:absolute;left:-24%;right:-24%;bottom:0;height:5%;background:linear-gradient(#a8693a,#4a2410)}',
    '.tfx .lamp{position:absolute;bottom:var(--b);left:calc(50% + var(--x));transform:translateX(-50%) scale(var(--s));transform-origin:50% 100%}',
    '.tfx .lamp::after{content:"";position:absolute;left:50%;bottom:0;width:120px;height:120px;margin:0 0 -50px -60px;border-radius:50%;background:radial-gradient(circle,rgba(255,196,90,.5),transparent 62%);opacity:0;transition:opacity 1.2s ease;pointer-events:none}',
    '.tfx .lamp.lit::after{opacity:1}',
    '.tfx .lamp .diya::after{display:none}',
    '.tfx .lamp .diya::before{opacity:0;transition:opacity .9s ease}',
    '.tfx .lamp.lit .diya::before{opacity:1}',
    '.c-dark{position:absolute;inset:0;background:#120507;opacity:.6;transition:opacity 1.8s ease .2s}',
    '.tfx.s-open .c-dark{opacity:0}',
    '.tfx-spill{position:absolute;inset:0;z-index:3;pointer-events:none;background:radial-gradient(ellipse 45% 60% at 50% 58%,rgba(255,220,160,.45),transparent 70%);opacity:0;transition:opacity 1.4s ease}',
    '.tfx.s-open .tfx-spill{opacity:1}.tfx.s-enter .tfx-spill{opacity:.35;transition-duration:2.4s}',
    /* jasmine petals: only a few, drifting slowly */
    '.tfx-jasmine{position:absolute;inset:0;z-index:6;pointer-events:none}',
    '.tfx-jasmine i{position:absolute;top:-4%;left:var(--l);width:var(--z);height:var(--z);border-radius:60% 0 60% 0;background:radial-gradient(circle at 30% 30%,#fff,#fbf4e2 60%,#efe0bb);box-shadow:0 1px 3px rgba(0,0,0,.25);opacity:0}',
    '.tfx.s-petals .tfx-jasmine i{animation:tfxFall var(--d) linear var(--dl) forwards}',
    '@keyframes tfxFall{0%{opacity:0;transform:translate(0,0) rotate(0)}10%{opacity:.95}50%{transform:translate(var(--sx),55vh) rotate(160deg)}100%{opacity:.9;transform:translate(0,112vh) rotate(320deg)}}',
    /* doors */
    '.tfx-gate{position:absolute;inset:0;z-index:5;perspective:1100px;transform-origin:50% 58%;transition:transform 2.4s cubic-bezier(.4,0,.2,1),opacity 1.4s ease .5s}',
    '.tfx.s-enter .tfx-gate{transform:scale(1.9);opacity:0}',
    '.tfx-door{position:absolute;top:0;bottom:0;width:50%;transition:transform 1.15s cubic-bezier(.45,.05,.25,1),filter 1.2s;filter:brightness(.62);',
    'background:radial-gradient(circle,#f6d98a 0 3px,#8a5a1a 3.6px,transparent 4.5px) 22px 22px/44px 44px,repeating-linear-gradient(90deg,rgba(0,0,0,.18) 0 2px,transparent 2px 30px),linear-gradient(160deg,#7d2414,#4a1008 70%,#2e0904);',
    'box-shadow:inset 0 0 0 8px #c8962e,inset 0 0 0 11px #5a1206,inset 0 0 60px rgba(0,0,0,.6)}',
    '.tfx-door.l{left:0;transform-origin:0 50%}.tfx-door.r{right:0;transform-origin:100% 50%}',
    '.tfx.s-opened .tfx-door{filter:brightness(.85)}',
    '.tfx.s-open .tfx-door.l{transform:rotateY(-98deg)}.tfx.s-open .tfx-door.r{transform:rotateY(98deg)}',
    '.tfx-door::before{content:"";position:absolute;left:14%;right:14%;top:18%;bottom:8%;border:2px solid #c8962e;border-radius:60% 60% 6px 6px/22% 22% 6px 6px;box-shadow:inset 0 0 0 6px rgba(200,150,46,.18)}',
    '.tfx-door svg{position:absolute;left:50%;top:52%;width:58%;transform:translate(-50%,-50%);color:#e9c46a;opacity:.9}',
    '.tfx-knock{position:absolute;top:56%;width:34px;height:34px;border:4px solid #e9c46a;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,.5)}',
    '.tfx-door.l .tfx-knock{right:12px}.tfx-door.r .tfx-knock{left:12px}',
    '.tfx-door.art{background:#3a0d06;box-shadow:inset 0 0 60px rgba(0,0,0,.5);overflow:hidden}.tfx-door.art::before{display:none}',
    '.tfx-art{position:absolute;inset:0;background-size:cover;background-position:right center;background-repeat:no-repeat}.tfx-door.r .tfx-art{transform:scaleX(-1)}',
    '.tfx-seam{position:absolute;left:50%;top:0;bottom:0;width:3px;margin-left:-1.5px;background:linear-gradient(transparent,rgba(255,214,150,.75) 30%,rgba(255,214,150,.75) 80%,transparent);box-shadow:0 0 18px 4px rgba(255,190,110,.35);animation:tfxBreath 4s ease-in-out infinite;transition:opacity .4s}',
    '.tfx.s-open .tfx-seam{animation:none;opacity:0}',
    '@keyframes tfxBreath{0%,100%{opacity:.55}50%{opacity:1}}',
    '.tfx-lintel{position:absolute;left:0;right:0;top:0;height:84px;z-index:2;background:linear-gradient(#3a0b05,#5a1408);box-shadow:0 4px 0 #c8962e,0 10px 20px rgba(0,0,0,.5)}',
    '.tfx-lintel::after{content:"";position:absolute;left:0;right:0;bottom:-16px;height:16px;background:radial-gradient(circle at 50% 0,#f59e0b 7px,#d97706 7.5px,transparent 8.5px) 0 0/18px 16px repeat-x}',
    /* scene 01: the sealed invitation */
    '.tfx-invite{position:absolute;inset:0;z-index:8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.3rem;padding:90px 20px 40px;text-align:center;background:radial-gradient(ellipse 70% 55% at 50% 50%,rgba(18,5,7,.55),transparent 75%);transition:opacity .7s ease,transform .9s ease}',
    '.tfx.s-opened .tfx-invite{opacity:0;transform:translateY(14px) scale(.97);pointer-events:none}',
    '.tfx-env{position:relative;width:min(80vw,360px);aspect-ratio:1.5;border-radius:5px;perspective:900px;animation:tfxIn 1.1s cubic-bezier(.2,.7,.2,1) both;',
    'background:#efe4cc url(' + EA + 'env-body.webp) center/100% 100% no-repeat;',
    'box-shadow:0 34px 60px -24px rgba(0,0,0,.85),0 0 0 1px rgba(120,80,30,.25)}',
    '.tfx-env::after{content:"";position:absolute;inset:0;z-index:3;border-radius:5px;background:linear-gradient(105deg,transparent 35%,rgba(255,250,235,.35) 48%,transparent 60%) -200% 0/250% 100% no-repeat;animation:tfxSheen 5.5s ease-in-out 1.2s infinite;pointer-events:none}',
    '.tfx.s-opened .tfx-env::after{display:none}',
    '@keyframes tfxSheen{0%,60%{background-position:-200% 0}100%{background-position:200% 0}}',
    '@keyframes tfxIn{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}',
    '.tfx-flap{position:absolute;left:0;right:0;top:0;height:76%;transform-origin:50% 0;transform-style:preserve-3d;transition:transform .75s cubic-bezier(.5,0,.3,1);z-index:1}',
    '.tfx-flap::before,.tfx-flap::after{content:"";position:absolute;inset:0;-webkit-backface-visibility:hidden;backface-visibility:hidden}',
    '.tfx-flap::after{background:url(' + EA + 'env-flap.webp) top center/100% 100% no-repeat;filter:drop-shadow(0 2px 2px rgba(90,60,15,.35))}',
    '.tfx-flap::before{clip-path:polygon(0 0,100% 0,50% 98%);background:linear-gradient(#e6d8bc,#d9c8a6);transform:rotateX(180deg)}',
    '.tfx.s-opened .tfx-flap{transform:rotateX(180deg)}',
    '.tfx-seal{position:absolute;left:50%;top:70%;z-index:2;width:min(110px,31%);aspect-ratio:1;transform:translate(-50%,-50%);display:grid;place-items:center;',
    'background:url(' + EA + 'env-seal.webp) center/contain no-repeat;filter:drop-shadow(0 4px 6px rgba(0,0,0,.35));transition:opacity .4s}',
    '.tfx-seal b{font:400 1.2rem/1 "Great Vibes",cursive;color:#6b4510;text-shadow:0 1px 0 rgba(255,232,170,.55),0 -1px 0 rgba(70,40,0,.45);white-space:nowrap;padding:0 .12em}',
    '.tfx.s-opened .tfx-seal{opacity:0}',
    '.tfx-greet{font:400 1.2rem/1.5 "Cormorant Garamond",Georgia,serif;color:#f6e7c8;text-shadow:0 2px 8px rgba(0,0,0,.7);animation:tfxIn 1s ease .4s both}',
    '.tfx-greet b{display:block;font-weight:600;color:#f6d98a;font-size:1.45rem}',
    '.tfx-open{border:1px solid rgba(246,217,138,.75);background:rgba(60,14,6,.55);color:#f6d98a;border-radius:99px;padding:.85rem 1.7rem;font:400 .8rem/1 Jost,system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;cursor:pointer;animation:tfxIn 1s ease .7s both;transition:background .3s,color .3s}',
    '.tfx-open:hover,.tfx-open:focus-visible{background:#f6d98a;color:#3a0b05;outline:none}',
    '.tfx-skip{position:absolute;right:14px;top:calc(14px + env(safe-area-inset-top,0px));z-index:9;border:0;background:rgba(0,0,0,.35);color:#fff;font:400 .75rem/1 Jost,system-ui,sans-serif;letter-spacing:.15em;text-transform:uppercase;padding:.55rem .9rem;border-radius:99px;cursor:pointer}',
    /* scene 04: the grand reveal */
    '.tfx-veil{position:absolute;inset:0;z-index:5;pointer-events:none;background:radial-gradient(ellipse 85% 42% at 50% 25%,rgba(22,6,4,.78),rgba(22,6,4,.35) 60%,transparent 80%);opacity:0;transition:opacity 1.2s ease}',
    '.tfx.s-reveal .tfx-veil{opacity:1}',
    '.tfx-reveal{position:absolute;left:16px;right:16px;margin:0 auto;top:calc(4vh + env(safe-area-inset-top,0px));z-index:7;max-width:36rem;max-height:calc(100% - 4vh - 140px);box-sizing:border-box;text-align:center;padding:clamp(.9rem,2.6vh,1.6rem) clamp(1rem,4vw,2.2rem);pointer-events:none;'+
      'border-radius:24px;border:1px solid rgba(233,196,106,0);background:rgba(26,8,6,0);transition:background 1.2s ease,border-color 1.2s ease,box-shadow 1.2s ease}',
    '.tfx.s-reveal .tfx-reveal{background:rgba(26,8,6,.76);border-color:rgba(233,196,106,.55);box-shadow:0 0 0 4px rgba(26,8,6,.3),0 24px 60px -20px rgba(0,0,0,.7)}',
    '.tfx-reveal small{display:block;font:400 .68rem/1.4 Jost,system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#f6d98a;opacity:0;transition:opacity 1.2s ease}',
    '.tfx.s-reveal .tfx-reveal small{opacity:.9}',
    '.tfx-foil{display:inline-block;padding:.08em .35em .18em;font:400 clamp(2.3rem,min(11vw,9vh),4.6rem)/1.12 "Great Vibes","Tiro Devanagari Hindi",cursive;color:transparent;-webkit-background-clip:text;background-clip:text;',
    'background-image:linear-gradient(100deg,#9a6a1c 0%,#d9a441 30%,#f3d27c 40%,#fff6d8 46%,#f3d27c 52%,#c8962e 62%,#e9c46a 80%,#a8761f 100%);background-size:300% 100%;background-position:100% 0;filter:drop-shadow(0 2px 10px rgba(0,0,0,.55));opacity:0}',
    '.tfx.s-reveal .tfx-foil{animation:tfxName 1.4s ease forwards,tfxFoil 2.6s cubic-bezier(.4,0,.2,1) .3s forwards}',
    '@keyframes tfxName{from{opacity:0;filter:drop-shadow(0 2px 10px rgba(0,0,0,.55)) blur(6px);letter-spacing:.06em}to{opacity:1;filter:drop-shadow(0 2px 10px rgba(0,0,0,.55)) blur(0);letter-spacing:0}}',
    '@keyframes tfxFoil{from{background-position:100% 0}to{background-position:0 0}}',
    '.tfx-date,.tfx-place{opacity:0;transform:translateY(8px);transition:opacity 1s ease,transform 1s ease}',
    '.tfx-date{font:400 1.25rem/1.35 "Cormorant Garamond",Georgia,serif;color:#fbefd9;margin-top:.5rem}',
    '.tfx-place{font:500 1.02rem/1.4 "Cormorant Garamond","Tiro Devanagari Hindi",Georgia,serif;letter-spacing:.02em;color:#f6d98a;margin-top:.1rem;padding:0 8px;text-wrap:balance}.tfx-place span{display:inline-block;max-width:100%}.tfx-place i{font-style:normal;opacity:.6;padding:0 .35em}',
    '.tfx.s-date .tfx-date,.tfx.s-place .tfx-place{opacity:1;transform:none}',
    '.tfx-kolam{display:block;width:min(150px,44vw);margin:clamp(.5rem,1.6vh,1rem) auto 0;opacity:.85;color:#e9c46a;overflow:visible}',
    '.tfx-kolam path{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 1.8s cubic-bezier(.45,0,.25,1)}',
    '.tfx-kolam circle{opacity:0;transition:opacity .6s ease}',
    '.tfx.s-kolam .tfx-kolam path{stroke-dashoffset:0}.tfx.s-kolam .tfx-kolam circle{opacity:1}',
    '.tfx-h{margin:0;font:inherit}',
    '.tfx-hi,.tfx-kick,.tfx-inv{margin:.35rem 0 0;text-wrap:balance;font:italic 400 1.05rem/1.35 "Cormorant Garamond","Tiro Devanagari Hindi",Georgia,serif;color:#fbefd9;text-shadow:0 1px 8px rgba(0,0,0,.6);opacity:0;transition:opacity 1.1s ease .3s}',
    '.tfx-hi b{font-style:normal;font-weight:600;color:#f6d98a}.tfx-kick{font:400 .62rem/1.5 Jost,system-ui,sans-serif;font-style:normal;letter-spacing:.18em;text-transform:uppercase;margin-top:.7rem;text-wrap:balance}.tfx-kick::before{content:"";display:block;width:42px;height:1px;margin:0 auto .7rem;background:linear-gradient(90deg,transparent,#e9c46a,transparent)}',
    '.tfx.s-reveal .tfx-hi,.tfx.s-reveal .tfx-kick{opacity:.95}.tfx.s-date .tfx-inv{opacity:.95}',
    '.tfx.ff,.tfx.ff *{transition:none!important}',
    /* Kedarnath, the long majestic version: the doors open onto clouds filling the valley; they part slowly while dawn
       warms the snow peaks and light rises behind the spire, two deep bells sound, then the names arrive */
    '.g-alpen{position:absolute;left:0;right:0;top:0;height:55%;pointer-events:none;background:linear-gradient(180deg,rgba(255,150,105,.34),rgba(255,176,120,.24) 45%,rgba(255,200,150,0));opacity:0;transition:opacity 3.4s ease 1.4s}',
    '.tfx.maj.s-open .g-alpen{opacity:1}.tfx.maj.s-reveal .g-alpen{opacity:.45;transition:opacity 2.4s ease}',
    '.g-rays{position:absolute;left:50%;top:16%;width:170vmax;height:170vmax;margin:-85vmax 0 0 -85vmax;pointer-events:none;border-radius:50%;',
    'background:repeating-conic-gradient(from 0deg,rgba(255,230,180,.2) 0deg 3deg,rgba(255,230,180,0) 5deg 14deg);',
    '-webkit-mask:radial-gradient(circle,#000 0,rgba(0,0,0,.5) 18%,transparent 46%);mask:radial-gradient(circle,#000 0,rgba(0,0,0,.5) 18%,transparent 46%);',
    'opacity:0;transition:opacity 3s ease 2s;animation:gRays 90s linear infinite}',
    '.tfx.maj.s-open .g-rays{opacity:1}.tfx.maj.s-reveal .g-rays{opacity:.4;transition:opacity 2.4s ease}',
    '@keyframes gRays{to{transform:rotate(360deg)}}',
    '.g-cloud{position:absolute;pointer-events:none;top:24%;width:95%;height:66%;',
    'background:radial-gradient(ellipse 42% 40% at 38% 46%,rgba(252,247,243,.97),rgba(244,236,234,.8) 45%,rgba(240,232,232,0) 72%),',
    'radial-gradient(ellipse 34% 32% at 70% 34%,rgba(255,251,247,.95),rgba(255,251,247,0) 70%),radial-gradient(ellipse 46% 30% at 52% 74%,rgba(232,222,228,.92),rgba(232,222,228,0) 72%),',
    'radial-gradient(ellipse 30% 26% at 18% 66%,rgba(246,238,238,.9),rgba(246,238,238,0) 70%);',
    'transition:transform 5.6s cubic-bezier(.45,0,.2,1) .5s,opacity 2.6s ease 3.2s}',
    '.g-cloud.l{left:-22%}.g-cloud.r{right:-22%;transform:scaleX(-1)}.g-cloud.b{left:-12%;width:124%;top:52%;height:60%;transition-delay:.2s,2.6s}',
    '.tfx.maj.s-open .g-cloud.l{transform:translateX(-78%);opacity:0}.tfx.maj.s-open .g-cloud.r{transform:scaleX(-1) translateX(-78%);opacity:0}',
    '.tfx.maj.s-open .g-cloud.b{transform:translateY(48%);opacity:0}',
    '@media (prefers-reduced-motion:reduce){.g-rays{animation:none}}',
    'html:not([lang=en]) .tfx-reveal small,html:not([lang=en]) .tfx-place,html:not([lang=en]) .tfx-open,html:not([lang=en]) .tfx-kick{letter-spacing:.04em}',
    /* on-site extras */
    'body[data-theme=temple] .temple-crest{position:relative;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    'body[data-theme=temple] .temple-crest::before{content:"";position:absolute;left:50%;top:55%;width:440px;height:440px;margin:-220px 0 0 -220px;z-index:-1;pointer-events:none;background:repeating-conic-gradient(from 0deg,rgba(200,150,46,.28) 0 4deg,transparent 4deg 15deg);-webkit-mask:radial-gradient(circle,#000 0 10%,transparent 62%);mask:radial-gradient(circle,#000 0 10%,transparent 62%);animation:tfxSpin 60s linear infinite}',
    'body[data-theme=temple] .temple-crest::after{content:"";position:absolute;left:50%;top:58%;width:260px;height:260px;margin:-130px 0 0 -130px;z-index:-1;border-radius:50%;background:radial-gradient(circle,rgba(255,210,120,.45),transparent 65%);animation:glow 3.2s ease-in-out infinite;pointer-events:none}',
    'body[data-theme=temple] .temple-crest:active .temple-art{transform:scale(.97)}',
    '.temple-art{transition:transform .2s}',
    '.tfx-offer{display:block;margin:-.2rem auto .8rem;border:0;background:none;font:italic .95rem "Cormorant Garamond",Georgia,serif;color:var(--muted);cursor:pointer;animation:tfxPulseT 2.6s ease-in-out infinite}',
    'html:not([lang=en]) .tfx-offer{font-style:normal}',
    '@keyframes tfxPulseT{0%,100%{opacity:.6}50%{opacity:1}}',
    '.tfx-lanterns{position:absolute;inset:0;pointer-events:none;overflow:hidden}',
    '.tfx-lantern{position:absolute;bottom:-60px;width:22px;height:30px;border-radius:40% 40% 20% 20%;background:linear-gradient(#ffd27a,#f08a24);box-shadow:0 0 18px 6px rgba(255,170,60,.45);opacity:.85;animation:tfxRise var(--d) linear var(--dl) infinite}',
    '.tfx-lantern::after{content:"";position:absolute;left:50%;bottom:4px;width:6px;height:8px;margin-left:-3px;border-radius:50%;background:#fff6c8;filter:blur(1px)}',
    '@keyframes tfxRise{0%{transform:translate(0,0) scale(.9);opacity:0}10%{opacity:.9}50%{transform:translate(var(--sx),-55vh) scale(.75)}100%{transform:translate(0,-115vh) scale(.5);opacity:0}}',
    '@media (prefers-reduced-motion:reduce){.tfx-lanterns,body[data-theme=temple] .temple-crest::before{display:none}}'
  ].join('\n');

  function injectCss() {
    if (document.getElementById('tfx-css')) return;
    var st = document.createElement('style'); st.id = 'tfx-css'; st.textContent = CSS; document.head.appendChild(st);
  }

  /* ---------- sound: a temple bell, synthesised (inharmonic partials, long decay) ---------- */
  // creating the audio engine costs 50-300 ms of main thread, so it is made while the page is idle (warmAudio), never
  // in the middle of an animation; all our scripts share the one engine (window.__wtwAC)
  function audio() {
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    ac = ac || window.__wtwAC || new C(); window.__wtwAC = ac; return ac;
  }
  function warmAudio() { var go = function () { try { audio(); } catch (e) {} }; if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 1200); }
  function bell(vol, base) {
    try {
      if (!audio()) return; if (ac.state === 'suspended') ac.resume();
      var t = ac.currentTime, out = ac.createGain();
      out.gain.value = vol == null ? 0.22 : vol; out.connect(ac.destination);
      [[1, 1, 4.2], [2.0, .55, 3.2], [2.76, .4, 2.4], [5.4, .22, 1.4], [8.93, .12, .8], [1.006, .6, 4.2]].forEach(function (pt) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.value = (base || 523) * pt[0];
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(pt[1], t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + pt[2]);
        o.connect(g); g.connect(out); o.start(t); o.stop(t + pt[2] + 0.1);
      });
    } catch (e) {}
  }

  function lotus() {
    var s = '';
    for (var i = 0; i < 8; i++) s += '<path d="M50 50C40 34 44 16 50 6C56 16 60 34 50 50Z" transform="rotate(' + i * 45 + ' 50 50)"/>';
    return '<svg viewBox="0 0 100 100" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' + s + '<circle cx="50" cy="50" r="8"/><circle cx="50" cy="50" r="46" fill="none" stroke-dasharray="2 4"/></svg>';
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- the opening: sealed invitation -> doors -> courtyard -> reveal ---------- */
  function kolam() {
    // a sikku kolam border: two threads weave over and under a row of dots
    var xs = [30, 60, 90, 120, 150, 180, 210], a = 'M15 30', b = 'M15 30', dots = '';
    xs.forEach(function (x, i) {
      var up = i % 2 === 0;
      a += 'C' + (x - 15) + ' ' + (up ? 10 : 50) + ' ' + (x + 15) + ' ' + (up ? 10 : 50) + ' ' + (x + 15) + ' 30';
      b += 'C' + (x - 15) + ' ' + (up ? 50 : 10) + ' ' + (x + 15) + ' ' + (up ? 50 : 10) + ' ' + (x + 15) + ' 30';
      dots += '<circle cx="' + x + '" cy="30" r="2.2" fill="currentColor" style="transition-delay:' + (i * 60) + 'ms"/>';
    });
    var star = '<path pathLength="1" d="M120 2L124 8L120 14L116 8Z M120 46L124 52L120 58L116 52Z"/>';
    return '<svg class="tfx-kolam" viewBox="0 0 240 60" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">' +
      '<path pathLength="1" d="' + a + '"/><path pathLength="1" d="' + b + '"/>' + star + dots + '</svg>';
  }


  /* ---------- the walk: an even glide towards the temple on the painted scene (WebGL) ----------
     The view closes in on the point where the path meets the temple, with light motion blur.
     It scales the painting evenly, so nothing is ever stretched. No WebGL: the painted picture simply zooms. */
  function walker(canvas, src, vp, posY) {
    var gl; try { gl = canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: false }); } catch (e) {}
    if (!gl) return null;
    var vs = 'attribute vec2 p;varying vec2 q;void main(){q=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
    var fs = 'precision mediump float;uniform sampler2D t;uniform vec2 sc,base,vp;uniform float a,blur;varying vec2 q;' +
      'void main(){vec2 uv=q*sc+base;vec2 d=uv-vp;' +
      'vec4 c=vec4(0.);for(int i=0;i<5;i++){c+=texture2D(t,clamp(vp+d/(1.+a*(1.-blur*float(i)*.03)),.001,.999));}' +
      'gl_FragColor=c/5.;}';
    function sh(type, code) { var s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
    var v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs); if (!v || !f) return null;
    var pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['sc', 'base', 'vp', 'a', 'blur'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    var tex = gl.createTexture(), img = new Image(), ready = false, state = { a: 0, blur: 0 };
    img.crossOrigin = 'anonymous';
    img.onload = function () {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); } catch (e) { return; }
      ready = true; canvas.classList.add('on'); draw();
    };
    img.src = src;
    function draw() {
      if (!ready) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.6), W = canvas.clientWidth, H = canvas.clientHeight;
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
      gl.viewport(0, 0, canvas.width, canvas.height);
      var R = W / H, A = img.width / img.height, sc = R > A ? [1, A / R] : [R / A, 1];   // cover, like background-size:cover
      gl.uniform2f(U.sc, sc[0], sc[1]); gl.uniform2f(U.base, (1 - sc[0]) * .5, (1 - sc[1]) * posY);
      gl.uniform2f(U.vp, vp[0], vp[1]);
      gl.uniform1f(U.a, state.a); gl.uniform1f(U.blur, state.blur);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    addEventListener('resize', draw);
    return {
      ok: function () { return ready; },
      start: function (ms, end) {
        var t0 = performance.now(), over = (canvas.clientWidth / canvas.clientHeight) / (img.width / img.height);
        if (over > 1) end /= over;   // a screen wider than the painting already crops it: glide in less, keep the temple in view
        (function frame(now) {
          var x = Math.min((now - t0) / ms, 1), e = .5 - Math.cos(Math.PI * x) / 2, speed = Math.sin(Math.PI * x);   // ease in and out
          // the whole view glides in evenly towards the temple: never distorts the painting
          state.a = end * e; state.blur = speed * .45;
          draw();
          if (x < 1) requestAnimationFrame(frame); else { state.blur = 0; draw(); }
        })(t0);
      }
    };
  }

  // a painted walk towards the temple in its own setting, instead of the generic pillared path
  function sceneCourt(g, maj) {
    var bird = '<svg viewBox="0 0 40 16"><path fill="currentColor" d="M0 8c6-6 12-6 20 2 8-8 14-8 20-2-7-3-13-1-20 6C13 7 7 5 0 8z"/></svg>', birds = '', glints = '', i;
    for (i = 0; i < 6; i++) birds += bird.replace('<svg ', '<svg style="top:' + (8 + Math.random() * 26).toFixed(0) + '%;--z:' + (16 + Math.random() * 14).toFixed(0) + 'px;--d:' + (7 + Math.random() * 4).toFixed(1) + 's;--dl:' + (0.6 + i * 0.5 + Math.random() * 0.6).toFixed(2) + 's;--dy:' + (Math.random() * 16 - 12).toFixed(0) + 'vh" ');
    for (i = 0; i < 10; i++) glints += '<i class="g-glint" style="left:' + (30 + Math.random() * 40).toFixed(1) + '%;top:' + (26 + Math.random() * 30).toFixed(1) + '%;--d:' + (2.2 + Math.random() * 2).toFixed(1) + 's;--dl:' + (Math.random() * 3).toFixed(1) + 's"></i>';
    return '<div class="tl l0"><div class="g-bg"></div><canvas class="g-walk" aria-hidden="true"></canvas>' +
      (maj ? '<div class="g-alpen"></div><div class="g-rays"></div><div class="g-cloud b"></div><div class="g-cloud l"></div><div class="g-cloud r"></div>' : '') +
      (g.water ? '<div class="g-water" style="--wt:' + g.water[0] + '%;--wh:' + g.water[1] + '%;--tt:' + g.water[2] + '%;--th:' + g.water[3] + '%"></div>' : '') +
      (g.mist ? '<div class="g-mist"></div>' : '') + glints + '</div>' +
      '<div class="tl l1"><div class="g-birds" aria-hidden="true">' + birds + '</div></div>' +
      '<div class="tl l4"><div class="g-gate" style="--w:url(' + g.gateWide + ');--t:url(' + g.gateTall + ')"></div></div><div class="c-dark"></div><div class="g-scrim"></div>';
  }
  function court(svg) {
    // pillars recede towards the courtyard in three depths; each depth is its own layer for parallax
    var depths = [
      { cls: 'l2', h: '17vh', b: '40vh', x: 'max(17vmin, 13vw)', br: 1, s: .55 },
      { cls: 'l3', h: '36vh', b: '25vh', x: 'max(31vmin, 25vw)', br: .8, s: .8 },
      { cls: 'l4', h: '74vh', b: '3vh', x: 'max(45vmin, 39vw)', br: .5, s: 1.15 }
    ];
    var html = '<div class="tl l0"><div class="c-sky"></div><div class="c-glow"></div></div>' +
      '<div class="tl l1"><div class="c-path"></div><div class="c-temple">' + svg + '</div></div>';
    depths.forEach(function (d) {
      html += '<div class="tl ' + d.cls + '">';
      ['-', ''].forEach(function (sg) {
        var x = sg ? 'calc(-1 * ' + d.x + ')' : d.x;
        html += '<div class="pl" style="--h:' + d.h + ';--b:' + d.b + ';--x:' + x + ';--br:' + d.br + '"></div>';
        html += '<span class="lamp" style="--b:calc(' + d.b + ' - 2px);--x:calc(' + x + ' ' + (sg ? '+' : '-') + ' ' + d.h + ' * .16);--s:' + d.s + '"><i class="diya"></i></span>';
      });
      html += '</div>';
    });
    return html + '<div class="c-dark"></div>';
  }

  function intro(sc) {
    injectCss();
    var el = document.createElement('div'), jas = '', i;
    for (i = 0; i < 11; i++) jas += '<i style="--l:' + (6 + Math.random() * 88).toFixed(1) + '%;--z:' + (8 + Math.random() * 6).toFixed(0) + 'px;--d:' + (6 + Math.random() * 3).toFixed(1) + 's;--dl:' + (Math.random() * 2.4).toFixed(2) + 's;--sx:' + (Math.random() * 60 - 30).toFixed(0) + 'px"></i>';
    var maj = !!(sc.scene && sc.majestic);
    el.className = 'tfx' + (sc.scene ? ' scene' : '') + (maj ? ' maj' : '') + (sc.golden ? ' gold' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', sc.open);
    el.innerHTML =
      '<div class="tfx-court">' + (sc.scene ? sceneCourt(sc.scene, sc.majestic) : court(sc.svg)) + '</div>' +
      '<div class="tfx-jasmine" aria-hidden="true">' + jas + '</div>' +
      '<div class="tfx-spill"></div>' +
      '<div class="tfx-gate">' + (sc.door ? '<div class="tfx-door l art"><i class="tfx-art" style="background-image:url(' + sc.door + ')"></i></div><div class="tfx-door r art"><i class="tfx-art" style="background-image:url(' + sc.door + ')"></i></div>'
        : '<div class="tfx-door l">' + lotus() + '<span class="tfx-knock"></span></div><div class="tfx-door r">' + lotus() + '<span class="tfx-knock"></span></div>') + '<div class="tfx-seam"></div><div class="tfx-lintel"></div></div>' +
      '<div class="tfx-veil"></div>' +
      '<div class="tfx-reveal" aria-live="polite">' + (sc.blessing ? '<small>' + esc(sc.blessing) + '</small>' : '') +
        (sc.guest ? '<p class="tfx-hi">' + esc(sc.dear) + ' <b>' + esc(sc.guest) + '</b>,</p>' : '') +
        (sc.together ? '<p class="tfx-kick">' + esc(sc.together) + '</p>' : '') +
        '<h1 class="tfx-h"><span class="tfx-foil">' + esc(sc.names) + '</span></h1>' +
        (sc.inviteLine ? '<p class="tfx-inv">' + esc(sc.inviteLine) + '</p>' : '') +
        '<p class="tfx-date">' + esc(sc.date) + '</p><p class="tfx-place">' + String(sc.place || '').split(/\s+·\s+/).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('<i>·</i>') + '</p>' + kolam() + '</div>' +
      '<div class="tfx-invite">' +
        '<div class="tfx-env" aria-hidden="true"><div class="tfx-flap"></div><div class="tfx-seal"><b>' + esc(sc.monogram) + '</b></div></div>' +
        '<p class="tfx-greet">' + (sc.guest ? esc(sc.dear) + '<b>' + esc(sc.guest) + ',</b>' + esc(sc.invited) : '<b>' + esc(sc.youreInvited) + '</b>') + '</p>' +
        '<button class="tfx-open" type="button">' + esc(sc.open) + '</button></div>' +
      '<button class="tfx-skip" type="button">' + esc(sc.skip) + ' ›</button>';
    [].forEach.call(el.querySelectorAll('.c-temple svg *'), function (n) {
      if (n.getAttribute('fill') === 'none' || !n.getAttribute('fill')) return;
      n.setAttribute('fill-opacity', Math.max(+(n.getAttribute('fill-opacity') || 1), .35));
    });
    document.body.appendChild(el); document.body.classList.add('locked');
    var walk = null;
    if (sc.scene && !sc.still && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var tall = innerHeight > innerWidth, cv = el.querySelector('.g-walk');
      walk = walker(cv, tall ? sc.scene.tall : sc.scene.wide, tall ? sc.scene.vpTall : sc.scene.vpWide, tall ? .5 : .22);
      if (walk) el.classList.add('webgl'); else if (cv) cv.remove();
    }
    // the still painting behind the walk: only when the moving one can't run. The walk loads the same painting in a
    // different (CORS) mode, so giving it to both would download the ~250 KB file twice.
    function stillBg() { var b = sc.scene && el.querySelector('.g-bg'); if (b && !b.style.cssText) b.style.cssText = '--w:url(' + sc.scene.wide + ');--t:url(' + sc.scene.tall + ')'; }
    if (!walk) stillBg();
    var timers = [], started = false, finished = false;
    function later(ms, fn) { timers.push(setTimeout(fn, ms)); }
    function add(c) { el.classList.add(c); }
    // the last frame stays on as the top of the invitation (sc.settle); Skip or a tap during the reveal jumps straight there
    function finish() {
      if (finished) return; finished = true; started = true;
      timers.forEach(clearTimeout);
      if (walk && !walk.ok()) stillBg();   // skipped before the moving painting was ready
      if (sc.onSeen && !sc.still) sc.onSeen();
      add('ff');
      ['s-opened', 's-open', 's-enter', 's-petals', 's-reveal', 's-date', 's-place', 's-kolam'].forEach(add);
      [].forEach.call(el.querySelectorAll('.lamp'), function (l) { l.classList.add('lit'); });
      sc.settle(el);
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove('ff'); }); });
    }
    if (sc.still) { finish(); return true; }
    document.body.classList.add('locked');
    if (!sc.silent) warmAudio();
    function open() {
      if (started) return; started = true;
      if (!sc.silent) { try { if (audio() && ac.state === 'suspended') ac.resume(); } catch (e) {} }   // before the doors move, not during
      add('s-opened'); if (sc.onOpen) sc.onOpen();
      // the majestic version (Kedarnath) holds on the mountains while the clouds part: the names come at 5.4s instead of 2.5s
      var T = maj ? { walk: 7800, enter: 1500, reveal: 5400, settle: 8200 } : { walk: 4600, enter: 1200, reveal: 2500, settle: 4900 };
      if (walk) { if (walk.ok()) walk.start(T.walk, .7); else { el.classList.remove('webgl'); stillBg(); } }
      later(150, function () { add('s-open'); if (!sc.silent) bell(0.07); });                       // 0 - 1.2s   doors swing outward
      if (maj && !sc.silent) { later(1900, function () { bell(0.12, 196); }); later(3700, function () { bell(0.1, 196); }); }   // deep temple bells
      later(T.enter, function () { add('s-enter'); add('s-petals'); });             // the viewpoint moves forward
      [].forEach.call(el.querySelectorAll('.lamp'), function (l, k) { later(T.enter + 50 + k * 170, function () { l.classList.add('lit'); }); });
      later(T.reveal, function () { add('s-reveal'); });                            // names in gold foil
      later(T.reveal + 450, function () { add('s-date'); });
      later(T.reveal + 700, function () { add('s-place'); });
      later(T.reveal + 950, function () { add('s-kolam'); });
      later(T.settle, function () { finished = true; sc.settle(el); });             // the scene settles in as the top of the page
    }
    el.querySelector('.tfx-open').addEventListener('click', open);
    el.querySelector('.tfx-env').addEventListener('click', open);
    el.addEventListener('click', function (e) { if (!finished && el.classList.contains('s-reveal') && !e.target.closest('.tfx-skip')) finish(); });
    el.querySelector('.tfx-skip').addEventListener('click', function (e) { e.stopPropagation(); finish(); });
    el.addEventListener('keydown', function (e) { if (!finished && e.key === 'Escape') finish(); });
    if (sc.auto) { el.querySelector('.tfx-skip').remove(); sc.auto(el, open); } else el.querySelector('.tfx-open').focus({ preventScroll: true });
    return true;
  }

  /* ---------- extras on the site ---------- */
  function decorate(root) {
    injectCss();
    var crest = root.querySelector('.temple-crest'), hero = root.querySelector('.hero');
    var tid = crest && crest.querySelector('[data-temple]') && crest.querySelector('[data-temple]').getAttribute('data-temple');
    if (crest && !crest.dataset.fx && window.TempleLive && !matchMedia('(prefers-reduced-motion: reduce)').matches && window.TempleLive.mount(crest, tid, ctx)) crest.dataset.fx = '1';
    if (crest && !crest.dataset.fx) {
      crest.dataset.fx = '1';
      crest.setAttribute('role', 'button'); crest.setAttribute('tabindex', '0');
      crest.setAttribute('aria-label', ctx.u('offer'));
      var offer = document.createElement('button'); offer.type = 'button'; offer.className = 'tfx-offer'; offer.textContent = '🌼 ' + ctx.u('offer');
      crest.insertAdjacentElement('afterend', offer);
      var pray = function () {
        if (tid !== 'golden') bell(0.16);
        var r = crest.getBoundingClientRect();
        if (ctx.sparks) ctx.sparks(r.left + r.width / 2, r.top + r.height * .45, 22);
        if (ctx.petals) ctx.petals(36, false);
      };
      crest.addEventListener('click', pray); offer.addEventListener('click', pray);
      crest.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pray(); } });
    }
    if (hero && !hero.querySelector('.tfx-lanterns')) {
      var lw = document.createElement('div'); lw.className = 'tfx-lanterns'; lw.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 7; i++) {
        var l = document.createElement('i'); l.className = 'tfx-lantern';
        l.style.left = (6 + Math.random() * 88).toFixed(1) + '%';
        l.style.setProperty('--d', (14 + Math.random() * 10).toFixed(1) + 's');
        l.style.setProperty('--dl', (-Math.random() * 20).toFixed(1) + 's');
        l.style.setProperty('--sx', (Math.random() * 80 - 40).toFixed(0) + 'px');
        l.style.transform = 'scale(' + (.6 + Math.random() * .6).toFixed(2) + ')';
        lw.appendChild(l);
      }
      hero.insertBefore(lw, hero.firstChild.nextSibling);
    }
  }

  window.TempleFX = {
    init: function (c) { ctx = c; injectCss(); },
    intro: intro,
    decorate: decorate,
    bell: bell
  };
})();
