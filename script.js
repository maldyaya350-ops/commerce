const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)];
window.addEventListener('load',()=>setTimeout(()=>$('.loading-screen').classList.add('hide'),450));
const progress=$('.scroll-progress'),header=$('.site-header');window.addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=`${scrollY/max*100}%`;header.classList.toggle('scrolled',scrollY>10)});

/* === New Interactive Effects === */

/* Parallax effect on hero */
const hero = document.querySelector('.hero');
if(hero){
  hero.addEventListener('mousemove', e=>{
    const x = (e.clientX / window.innerWidth - 0.5) * 20;
    const y = (e.clientY / window.innerHeight - 0.5) * 20;
    document.querySelectorAll('.orbit, .float-card').forEach(el=>{
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
  });
}

/* Tilt effect on cards */
$$('.service-card, .price-card, .project').forEach(card=>{
  card.addEventListener('mousemove', e=>{
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateX = ((y / rect.height) - 0.5) * 10;
    const rotateY = ((x / rect.width) - 0.5) * -10;
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });
  card.addEventListener('mouseleave', ()=>{
    card.style.transform = '';
  });
});

/* Smooth scroll */
document.querySelectorAll('a[href^="#"]').forEach(link=>{
  link.addEventListener('click', e=>{
    const target = document.querySelector(link.getAttribute('href'));
    if(target){
      e.preventDefault();
      target.scrollIntoView({behavior:'smooth'});
    }
  });
});

/* Cursor trail */
if(matchMedia('(pointer:fine)').matches){
  const trail=[];
  for(let i=0;i<6;i++){
    const t=document.createElement('div');
    t.style.cssText='position:fixed;width:6px;height:6px;background:#38bdf8;border-radius:50%;pointer-events:none;z-index:1099;opacity:.5';
    document.body.appendChild(t);
    trail.push(t);
  }
  window.addEventListener('mousemove',e=>{
    trail.forEach((t,i)=>{
      setTimeout(()=>{
        t.style.left=e.clientX+'px';
        t.style.top=e.clientY+'px';
      },i*40);
    });
  });
}

/* === FIX: reveal elements (was removed by mistake) === */
const observer=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
},{threshold:.14});

$$('.reveal').forEach(el=>observer.observe(el));

/* === FIX: counters === */
function count(el){
  const target=parseFloat(el.dataset.count);
  const start=performance.now();
  const duration=1500;

  function tick(t){
    const progress=Math.min((t-start)/duration,1);
    const value=target*progress;
    el.textContent=(target%1!==0)?value.toFixed(1):Math.floor(value);
    if(progress<1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const counterObserver=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      count(e.target);
      counterObserver.unobserve(e.target);
    }
  });
},{threshold:.5});

$$('[data-count]').forEach(el=>counterObserver.observe(el));

/* ================= TELEGRAM ================= */
const TELEGRAM_BOT_TOKEN='YOUR_BOT_TOKEN';
const TELEGRAM_CHAT_ID='YOUR_CHAT_ID';

async function sendToTelegram(form){
  try{
    if(TELEGRAM_BOT_TOKEN.startsWith('YOUR_')) return;

    const data=new FormData(form);
    let text='📩 رسالة جديدة:\n\n';

    data.forEach((v,k)=>{
      if(v) text+=`${k}: ${v}\n`;
    });

    await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        chat_id:TELEGRAM_CHAT_ID,
        text:text
      })
    });

  }catch(e){
    console.error(e);
  }
}

/* ================= FORM ================= */
const form=$('#my-form'),submit=$('.submit'),consent=$('#diagnostics-consent'),note=$('#location-note');

if(!form){
  console.error('Form not found');
}
const hidden=(n,v)=>{let el=form.querySelector(`[name="${n}"]`);if(!el){el=document.createElement('input');el.type='hidden';el.name=n;form.append(el)}el.value=v??''};

function locationData(){
  if(!consent.checked) return Promise.resolve();
  return new Promise(res=>{
    navigator.geolocation.getCurrentPosition(p=>{
      hidden('lat',p.coords.latitude);
      hidden('lng',p.coords.longitude);
      res();
    },()=>res());
  });
}

if(form) form.addEventListener('submit',async e=>{
  e.preventDefault();

  submit.disabled=true;

  if(consent.checked) await locationData();

  try{
    /* send telegram */
    await sendToTelegram(form);

    alert('تم الإرسال ✅');

  }catch(err){
    alert('فشل الإرسال ❌');
  }

  submit.disabled=false;
});