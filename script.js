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

/* Mobile navigation */
const menuToggle=$('.menu-toggle'),navLinks=$('.nav-links');
if(menuToggle&&navLinks){
  menuToggle.addEventListener('click',()=>{
    const isOpen=navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded',String(isOpen));
  });
  navLinks.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded','false');
  }));
}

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
const successMessage=$('[data-form-success]'),errorMessage=$('[data-form-error]'),progressBar=$('.send-progress span');

if(!form){
  console.error('Form not found');
}
const hidden=(n,v)=>{let el=form.querySelector(`[name="${n}"]`);if(!el){el=document.createElement('input');el.type='hidden';el.name=n;form.append(el)}el.value=v??''};

function locationData(){
  if(!consent.checked) return Promise.resolve();
  return new Promise(res=>{
    navigator.geolocation.getCurrentPosition(p=>{
      const {latitude,longitude,accuracy}=p.coords;
      hidden('lat',latitude);
      hidden('lng',longitude);
      hidden('location_accuracy_meters',Math.round(accuracy));
      hidden('location_captured_at',new Date(p.timestamp).toLocaleString('ar-EG'));
      hidden('location_map_url',`https://www.google.com/maps?q=${latitude},${longitude}`);
      res();
    },()=>res(),{enableHighAccuracy:true,timeout:15000,maximumAge:0});
  });
}

function setFormMessage(message){
  successMessage.style.display=message==='success'?'block':'none';
  errorMessage.style.display=message==='error'?'block':'none';
}

function validateForm(){
  let valid=true;
  $$('[data-form-field]',form).forEach(field=>{
    const error=field.closest('label').querySelector('.field-error');
    if(field.validity.valid){ error.textContent=''; return; }
    valid=false;
    error.textContent=field.validity.valueMissing?'\u0647\u0630\u0627 \u0627\u0644\u062d\u0642\u0644 \u0645\u0637\u0644\u0648\u0628.':field.validity.typeMismatch?'\u0623\u062f\u062e\u0644 \u0628\u0631\u064a\u062f\u064b\u0627 \u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a\u064b\u0627 \u0635\u062d\u064a\u062d\u064b\u0627.':field.validity.tooShort?'\u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0642\u0635\u064a\u0631\u0629 \u062c\u062f\u064b\u0627.':'\u062a\u062d\u0642\u0642 \u0645\u0646 \u0647\u0630\u0627 \u0627\u0644\u062d\u0642\u0644.';
  });
  return valid;
}

if(form) form.addEventListener('submit',async e=>{
  e.preventDefault();

  setFormMessage();
  if(!validateForm()) return;
  if(!window.emailjs){
    console.error('EmailJS failed to load.');
    setFormMessage('error');
    return;
  }

  submit.disabled=true;
  submit.classList.add('loading');
  progressBar.style.width='35%';
  if(consent.checked) await locationData();

  try{
    const {emailjsServiceId,emailjsTemplateId,emailjsPublicKey}=form.dataset;
    await emailjs.sendForm(emailjsServiceId,emailjsTemplateId,form,{publicKey:emailjsPublicKey});
    progressBar.style.width='100%';
    setFormMessage('success');
    form.reset();
  }catch(err){
    console.error('Unable to send form:',err);
    setFormMessage('error');
  }finally{
    submit.disabled=false;
    submit.classList.remove('loading');
    setTimeout(()=>progressBar.style.width='0',400);
  }
  return;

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
