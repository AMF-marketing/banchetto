'use strict';
(() => {
const config = window.BANCHETTO;
const $ = (s, root = document) => root?.querySelector(s);
const $$ = (s, root = document) => root ? [...root.querySelectorAll(s)] : [];
function tidyTypography(root=document.body){
 if(!root)return;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 let node;
 while((node=walker.nextNode())){
  if(!node.parentElement||node.parentElement.closest('script,style,select,textarea,code,pre'))continue;
  let text=node.nodeValue;
  for(let i=0;i<2;i++)text=text.replace(/(^|[\s(«])((?:а|в|во|и|к|ко|о|об|обо|от|по|с|со|у|на|не|ни|но|за|из|до|для|без|над|под|при|про|или)) +(?=\S)/giu,'$1$2\u00a0');
  if(node.parentElement.matches('p,figcaption,summary')&&text.trim().split(/\s+/).length>2){
   text=text.replace(/([^\s]+) ([^\s]+)([ \n]*)$/u,(match,a,b,end,offset,whole)=>(a.length+b.length<=28&&(offset===0||whole[offset-1]!=='\u00a0')?a+'\u00a0'+b+end:match));
  }
  if(text!==node.nodeValue)node.nodeValue=text;
 }
}
const safeStore = { get(k){try{return sessionStorage.getItem(k)}catch{return null}}, set(k,v){try{sessionStorage.setItem(k,v)}catch{}}, remove(k){try{sessionStorage.removeItem(k)}catch{}} };
const track = name => { window.dispatchEvent(new CustomEvent('banchetto:analytics',{detail:{event:name}})); if(config.metrikaId && typeof window.ym === 'function') window.ym(config.metrikaId,'reachGoal',name); };
$$('[data-max]').forEach(a=>{a.href=config.maxUrl;a.target='_blank';a.rel='noopener noreferrer';a.dataset.track='max_click'});
$$('[data-track]').forEach(a=>a.addEventListener('click',()=>track(a.dataset.track)));
$$('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
const header=$('#header'), toggle=$('.menu-toggle'), mobile=$('#mobile-menu');
function headerState(){header?.classList.toggle('sticky',window.scrollY>40 || toggle?.getAttribute('aria-expanded')==='true')}
window.addEventListener('scroll',headerState,{passive:true});headerState();
function closeMenu(){if(!toggle)return;toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Открыть меню');mobile.hidden=true;headerState()}
toggle?.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');mobile.hidden=!open;headerState()});
$$('a',mobile||document.createElement('div')).forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
window.matchMedia('(min-width:1101px)').addEventListener('change',closeMenu);
const photo = (id,caption) => ({src:`assets/${id}.webp`,caption});
const lightbox=$('#lightbox'); let lightboxItems=[], lightboxIndex=0;
function showPhoto(){if(!lightboxItems.length)return;const item=lightboxItems[lightboxIndex];$('img',lightbox).src=item.src;$('img',lightbox).alt=item.caption;$('figcaption',lightbox).textContent=item.caption;$('.lightbox-count',lightbox).textContent=`${lightboxIndex+1} / ${lightboxItems.length}`;tidyTypography($('figcaption',lightbox));$('.lightbox-prev',lightbox).hidden=$('.lightbox-next',lightbox).hidden=lightboxItems.length<2}
function openPhotos(items,index=0){lightboxItems=items;lightboxIndex=index;showPhoto();lightbox.showModal();document.body.classList.add('modal-open')}
function movePhoto(delta){lightboxIndex=(lightboxIndex+delta+lightboxItems.length)%lightboxItems.length;showPhoto()}
$('.lightbox-prev',lightbox)?.addEventListener('click',()=>movePhoto(-1));$('.lightbox-next',lightbox)?.addEventListener('click',()=>movePhoto(1));
lightbox?.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();movePhoto(-1)}if(e.key==='ArrowRight'){e.preventDefault();movePhoto(1)}});
function swipe(el,previous,next){let start=null;el.addEventListener('touchstart',e=>{if(e.touches.length===1)start={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});el.addEventListener('touchend',e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y;start=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.3){dx>0?previous():next()}},{passive:true})}
if(lightbox)swipe(lightbox,()=>movePhoto(-1),()=>movePhoto(1));
$$('[data-photo]').forEach(button=>button.addEventListener('click',()=>{const parent=button.closest('.food-mosaic');const group=parent?$$('[data-photo]',parent):[button];openPhotos(group.map(b=>({src:b.dataset.photo,caption:b.dataset.caption||$('img',b).alt})),group.indexOf(button))}));
$$('[data-slider]').forEach(root=>{
 const hall=config.halls[root.dataset.slider];let index=0;
 root.innerHTML='<div class="slider-stage"><button class="image-button" aria-label="Увеличить фотографию зала"><img loading="lazy" width="900" height="600"></button><button class="slider-control prev" aria-label="Предыдущая фотография">‹</button><button class="slider-control next" aria-label="Следующая фотография">›</button><span class="slider-counter" aria-live="polite"></span></div><div class="slider-dots" role="group" aria-label="Выбрать фотографию"></div>';
 const dots=$('.slider-dots',root);
 hall.photos.forEach((id,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',`${hall.name}: фотография ${i+1}`);b.addEventListener('click',()=>{index=i;render()});dots.append(b)});
 function render(){const img=$('img',root);img.src=`assets/${hall.photos[index]}.webp`;img.alt=`${hall.name} «Банчетто» — ракурс ${index+1}`;$('.slider-counter',root).textContent=`${index+1} / ${hall.photos.length}`;$$('button',dots).forEach((b,i)=>{b.classList.toggle('active',i===index);b.setAttribute('aria-pressed',String(i===index))})}
 function move(delta){index=(index+delta+hall.photos.length)%hall.photos.length;render()}
 $('.prev',root).addEventListener('click',()=>move(-1));$('.next',root).addEventListener('click',()=>move(1));$('.image-button',root).addEventListener('click',()=>openPhotos(hall.photos.map((id,i)=>photo(id,`${hall.name} — ракурс ${i+1}`)),index));swipe(root,()=>move(-1),()=>move(1));render();
});
const gallery=$('#gallery-grid');
function renderGallery(filter='all'){if(!gallery)return;gallery.replaceChildren();const items=config.gallery.filter(row=>filter==='all'||row[1]===filter);items.forEach(([id,category,caption],i)=>{const b=document.createElement('button');b.className='image-button';b.setAttribute('aria-label',`Увеличить: ${caption}`);const img=document.createElement('img');img.src=`assets/${id}-sm.webp`;img.alt=caption;img.loading='lazy';b.append(img);b.addEventListener('click',()=>openPhotos(items.map(row=>photo(row[0],row[2])),i));gallery.append(b)})}
$$('[data-filter]').forEach(b=>b.addEventListener('click',()=>{$$('[data-filter]').forEach(t=>{t.classList.toggle('active',t===b);t.setAttribute('aria-pressed',String(t===b))});renderGallery(b.dataset.filter)}));renderGallery();
const fullMarkup=`<div class="form-grid"><label>Имя *<input name="Имя" autocomplete="given-name" placeholder="Как к вам обращаться" maxlength="100" required></label><label>Телефон *<input type="tel" name="Телефон" autocomplete="tel" placeholder="+7 (___) ___-__-__" maxlength="24" required></label></div><div class="form-grid"><label><span data-date-label>Дата мероприятия</span><input type="date" name="Дата" aria-label="Дата мероприятия"></label><label>Количество гостей<input type="number" name="Количество гостей" min="1" max="10000" inputmode="numeric" placeholder="Например, 40"></label></div><div class="form-grid"><label>Формат мероприятия<select name="Формат мероприятия" data-formats></select></label><label>Банкетный зал<select name="Зал"><option value="">Помогите выбрать</option><option>Большой зал</option><option>Малый зал</option></select></label></div><label>Комментарий<textarea name="Комментарий" placeholder="Расскажите о ваших пожеланиях" maxlength="2000" rows="3"></textarea></label><fieldset><legend>Удобный способ связи</legend><div class="radio-pills"><label><input type="radio" name="Способ связи" value="Звонок" checked><span>Звонок</span></label><label><input type="radio" name="Способ связи" value="MAX"><span>MAX</span></label></div></fieldset><div class="form-legal"></div><button class="button" type="submit">Обсудить мероприятие</button><p class="form-status" role="status"></p>`;
$$('.full-form').forEach(f=>f.innerHTML=fullMarkup);
$$('[data-formats]').forEach(select=>{select.append(new Option('Выберите формат',''));config.formats.forEach(format=>select.append(new Option(format,format)))});
$$('.form-legal').forEach(el=>{el.innerHTML='<label class="consent-check"><input type="checkbox" name="Согласие" value="Предоставлено" required><span>Я согласен с&nbsp;<a href="consent.html" target="_blank" rel="noopener">обработкой персональных данных</a> и ознакомлен с&nbsp;<a href="privacy.html" target="_blank" rel="noopener">политикой конфиденциальности</a>.</span></label>'});
const localToday=new Date();const minDate=`${localToday.getFullYear()}-${String(localToday.getMonth()+1).padStart(2,'0')}-${String(localToday.getDate()).padStart(2,'0')}`;
$$('input[type=date]').forEach(el=>el.min=minDate);
const params=new URLSearchParams(location.search),utm={};['utm_source','utm_medium','utm_campaign','utm_term','utm_content'].forEach(k=>{if(params.has(k))utm[k]=params.get(k).slice(0,300)});
if(Object.keys(utm).length)safeStore.set('banchetto_utm',JSON.stringify(utm));
function hidden(form,name,value){let field=[...form.elements].find(el=>el.name===name&&el.type==='hidden');if(!field){field=document.createElement('input');field.type='hidden';field.name=name;form.append(field)}field.value=value}
const typeNames={form_submit:'Обсудить мероприятие',date_request:'Узнать свободные даты',menu_request:'Получить расчёт меню',hall_view_request:'Записаться на просмотр',catering_request:'Обсудить кейтеринг'};
$$('[data-lead-form]').forEach(form=>{
 form.method='POST';form.action=config.formEndpoint;form.acceptCharset='UTF-8';form.dataset.readyAt=Date.now();
 const trap=document.createElement('div');trap.className='form-honey';trap.setAttribute('aria-hidden','true');trap.innerHTML='<label>Оставьте это поле пустым<input name="_honey" tabindex="-1" autocomplete="off"></label>';form.append(trap);
 hidden(form,'_template','table');hidden(form,'_captcha','true');
 const tel=$('input[type=tel]',form);
 const validatePhone=()=>{let digits=tel.value.replace(/\D/g,'');const valid=digits.length===11&&/^[78]/.test(digits)||digits.length>=10&&digits.length<=15&&tel.value.trim().startsWith('+');tel.setCustomValidity(valid?'':'Введите полный номер телефона, например +7 923 245-80-08.');return valid};
 tel.addEventListener('input',()=>tel.setCustomValidity(''));tel.addEventListener('blur',()=>{if(tel.value)validatePhone()});
 form.addEventListener('submit',event=>{
  if(!validatePhone()||!form.checkValidity()){event.preventDefault();form.reportValidity();return}
  const status=$('.form-status',form);if(form.dataset.sending==='true'){event.preventDefault();return}
  if(form.elements._honey.value||Date.now()-Number(form.dataset.readyAt)<1500){event.preventDefault();status.textContent='Пожалуйста, проверьте заполненные поля и повторите отправку.';return}
  const last=Number(safeStore.get('banchetto_last_success')||0);if(Date.now()-last<60000){event.preventDefault();status.textContent='Ваша заявка уже отправлена. Повторить отправку можно через минуту.';return}
  if(location.protocol==='file:'){event.preventDefault();status.textContent='Отправка станет доступна после размещения сайта. Сейчас можно связаться с нами по телефону или в MAX.';return}
  const requestId=crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const next=new URL('thanks.html',location.href);next.searchParams.set('request',requestId);
  hidden(form,'_next',next.href);hidden(form,'_subject',`Банчетто — ${typeNames[form.dataset.type]||'Новая заявка'}`);
  hidden(form,'Тип заявки',typeNames[form.dataset.type]||'Заявка');hidden(form,'Источник заявки',form.dataset.source||'Сайт');hidden(form,'Страница',location.origin+location.pathname);hidden(form,'Номер заявки',requestId);
  let storedUtm={};try{storedUtm=JSON.parse(safeStore.get('banchetto_utm')||'{}')}catch{}Object.entries(storedUtm).forEach(([k,v])=>hidden(form,k,v));
  safeStore.set('banchetto_pending',JSON.stringify({id:requestId,type:form.dataset.type,at:Date.now()}));
  form.dataset.sending='true';$('button[type=submit]',form).disabled=true;status.textContent='Переходим к подтверждению отправки…';
  // Native POST: the provider performs CAPTCHA and activation. No success is claimed here.
 });
});
window.addEventListener('pageshow',()=>{$$('[data-lead-form]').forEach(f=>{delete f.dataset.sending;$('button[type=submit]',f).disabled=false;$('.form-status',f).textContent=''})});
const requestDialog=$('#request-dialog');
$$('[data-request]').forEach(button=>button.addEventListener('click',()=>{closeMenu();const form=$('form',requestDialog);form.reset();form.dataset.type=button.dataset.request;form.dataset.source=button.dataset.source||'Сайт';form.dataset.readyAt=Date.now();delete form.dataset.sending;$('.form-status',form).textContent='';$('input[type=tel]',form).setCustomValidity('');form.elements['Зал'].value=button.dataset.hall||'';form.elements['Формат мероприятия'].value=button.dataset.format||'';const title=typeNames[button.dataset.request];$('#dialog-title').textContent=title;const submit=$('button[type=submit]',form);submit.textContent=title;submit.disabled=false;const isVisit=button.dataset.request==='hall_view_request';$('[data-date-label]',form).textContent=isVisit?'Желаемая дата просмотра':'Дата мероприятия';$('input[type=date]',form).setAttribute('aria-label',isVisit?'Желаемая дата просмотра':'Дата мероприятия');hidden(form,'Назначение даты',isVisit?'Просмотр зала':'Мероприятие');tidyTypography(requestDialog);requestDialog.showModal();document.body.classList.add('modal-open')}));
$$('dialog').forEach(dialog=>{$('[data-close]',dialog)?.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>document.body.classList.remove('modal-open'));dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()})});
// Optional content slots remain invisible until actual approved content is supplied.
function contentNode(tag,text,className){const el=document.createElement(tag);el.textContent=text;if(className)el.className=className;return el}
function safeLink(url){try{const u=new URL(url,location.href);return ['https:','http:'].includes(u.protocol)?u.href:null}catch{return null}}
if(config.approvedPrices?.length&&$('#approved-prices')){const root=$('#approved-prices');root.hidden=false;root.className='approved-prices';config.approvedPrices.forEach(item=>{const p=document.createElement('p');p.append(contentNode('strong',item.title+' — '),document.createTextNode(item.value));root.append(p)});root.append(contentNode('p','Ориентировочный бюджет. Подберём 2–3 варианта меню под формат вашего мероприятия и пожелания.'))}
if(config.specialOffers?.length&&$('#special-offers')){const root=$('#special-offers');root.hidden=false;root.className='benefit-grid';config.specialOffers.forEach(item=>{const article=document.createElement('article');if(item.format)article.append(contentNode('span',item.format,'badge'));article.append(contentNode('h3',item.title),contentNode('p',item.text));root.append(article)})}
if(config.reviews?.length&&$('#reviews')){const old=$('.reviews-placeholder');const grid=document.createElement('div');grid.className='review-grid';config.reviews.forEach(item=>{const card=document.createElement('article');card.append(contentNode('h3',item.author));const date=document.createElement('time');date.dateTime=item.date;date.textContent=new Date(item.date).toLocaleDateString('ru-RU');card.append(date,contentNode('p',item.text));if(item.rating)card.append(contentNode('p',`Оценка: ${item.rating} из 5`));const url=safeLink(item.url);if(url){const a=contentNode('a','Отзыв на Флампе');a.href=url;a.target='_blank';a.rel='noopener noreferrer';card.append(a)}grid.append(card)});old.replaceWith(grid)}
if(config.seatingPlans?.length&&$('#future-hall-content')){const root=$('#future-hall-content');root.hidden=false;root.className='actions';config.seatingPlans.forEach(item=>{const url=safeLink(item.url);if(!url)return;const a=contentNode('a',item.title,'button outline');a.href=url;a.target='_blank';a.rel='noopener noreferrer';root.append(a)})}
if(config.tourUrl&&safeLink(config.tourUrl)&&$('#future-hall-content')){const root=$('#future-hall-content');root.hidden=false;const a=document.createElement('a');a.href=safeLink(config.tourUrl);a.className='button outline';a.textContent='Посмотреть 3D-тур';a.target='_blank';a.rel='noopener noreferrer';root.append(a)}
if(config.siteUrl&&!$('link[rel=canonical]')){const canonical=document.createElement('link');canonical.rel='canonical';canonical.href=config.siteUrl;document.head.append(canonical)}
// Analytics is opt-in in config.js; no counter or tracking request is loaded by default.
if(config.metrikaId){window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments)};window.ym.l=Date.now();const script=document.createElement('script');script.async=true;script.src='https://mc.yandex.ru/metrika/tag.js';document.head.append(script);window.ym(config.metrikaId,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true})}
const success=$('#submission-result');
if(success){let pending;try{pending=JSON.parse(safeStore.get('banchetto_pending')||'null')}catch{}const returnedId=params.get('request');if(pending&&pending.id===returnedId&&Date.now()-pending.at<3600000){success.textContent='Спасибо! Мы получили вашу заявку и свяжемся с вами для уточнения деталей.';track(pending.type);safeStore.set('banchetto_last_success',String(Date.now()));safeStore.remove('banchetto_pending');history.replaceState(null,'',location.pathname)}else{success.textContent='Здесь появится подтверждение после отправки формы. Если вы хотите уточнить детали, свяжитесь с администратором.'}}
tidyTypography();
})();
