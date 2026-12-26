/* Phone behaviour: tab bar, buy bar, size buttons, folded homepage extras. */
(()=>{
 const $=id=>document.getElementById(id),phone=matchMedia('(max-width:720px)'),body=document.body;
 const store=$('storePage'),menu=$('mobileMenu'),home=$('boutiqueHome');
 const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';

 /* Menu: the four ways to shop, custom design, then everything else */
 const links=menu.querySelector('.menuLinks'),title=menu.querySelector('summary');
 const tile=(href,text,img)=>'<a href="'+href+'"><img src="'+img+'" alt="" loading="lazy"><span>'+text+'</span></a>';
 if(phone.matches){
  links.innerHTML='<div class="mTiles">'+tile('#shop/category/sarees','Sarees',images[0])+tile('#shop/category/blouses','Blouses',images[5])+tile('#shop/all?category=Western%20fusion','Ready to wear',images[28])+tile('#shop/all','Shop all',images[10])+'</div>'+
   '<a class="mTiya" href="#tiya">Design your own with Tiya <span aria-hidden="true">→</span></a>'+
   '<div class="mRest"><a href="#fresh">New &amp; best sellers</a><a href="#account">My account</a><a href="#info/about">Our story</a><a href="https://wa.me/919099941828">WhatsApp us</a><a href="#info/contact">Visit or contact</a><button type="button"></button></div>';
  const motion=links.querySelector('button'),label=()=>{motion.textContent=document.documentElement.classList.contains('motion-off')?'Turn on motion':'Turn off motion'};
  motion.onclick=()=>{$('motionBtn').click();label()};label();
  links.addEventListener('click',e=>{if(e.target.closest('a'))menu.open=false});
 }
 menu.addEventListener('toggle',()=>{
  title.textContent=menu.open?'Close':'Menu';
  document.documentElement.style.setProperty('--menu-top',$('masthead').getBoundingClientRect().bottom+'px');
  document.documentElement.style.overflow=menu.open&&phone.matches?'hidden':'';
 });

 /* Tab bar */
 const bar=document.createElement('nav');bar.id='tabBar';bar.setAttribute('aria-label','Quick navigation');
 bar.innerHTML=[['#','Home','<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'],['#shop','Shop','<path d="M12 8.5V7a2.2 2.2 0 1 1 2.2-2.2M12 8.5L3.5 15v2.5h17V15z"/>'],['#search','Search','<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>'],['#wishlist','Saved','<path d="M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20z"/>'],['#bag','Bag','<path d="M5 8h14l1 12H4zM9 8V7a3 3 0 0 1 6 0v1"/>']].map(([h,t,d])=>'<a href="'+h+'">'+icon(d)+'<span>'+t+'</span><i></i></a>').join('');
 const buy=document.createElement('div');buy.id='buyBar';
 buy.innerHTML='<p><b></b><span></span></p><button type="button"></button><a href="#bag" hidden>View bag</a>';
 if(phone.matches)body.append(bar,buy);
 const tab=h=>bar.querySelector('a[href="'+h+'"]');
 tab('#').addEventListener('click',e=>{if(!location.hash||location.hash==='#'){e.preventDefault();scrollTo({top:0})}});

 const bagCount=()=>Number($('bagBtn').querySelector('b')?.textContent)||0;
 function counts(){
  const saved=(document.querySelector('#masthead .shopQuick a[href="#wishlist"]')?.textContent.match(/\((\d+)\)/)||[])[1];
  tab('#bag').lastElementChild.textContent=bagCount()||'';
  tab('#wishlist').lastElementChild.textContent=saved||'';
 }
 const watch=new MutationObserver(counts);
 watch.observe($('bagBtn'),{childList:true,subtree:true,characterData:true});
 watch.observe(document.querySelector('#masthead .shopQuick'),{childList:true,subtree:true,characterData:true});

 /* Product page */
 const price=buy.querySelector('b'),note=buy.querySelector('p span'),cta=buy.querySelector('button'),view=buy.querySelector('a');
 const sizeOf=()=>store.querySelector('.storeProduct select.pieceSize');
 function product(){
  const root=store.querySelector('.storeProduct');if(!root)return;
  const real=root.querySelector('[data-do=add]'),select=sizeOf();
  price.textContent=root.querySelector('.storePrice')?.textContent||'';
  cta.disabled=!real;cta.textContent=real?'Add to bag':'Sold out';view.hidden=true;
  if(select&&!root.querySelector('.sizeChips')){
   select.closest('div').classList.add('chipped');
   const chips=document.createElement('div');chips.className='sizeChips';chips.setAttribute('role','group');chips.setAttribute('aria-label','Size');
   for(const o of select.options){if(!o.value)continue;
    const b=document.createElement('button');b.type='button';b.textContent=o.value;b.setAttribute('aria-pressed',String(select.value===o.value));
    b.onclick=()=>{select.value=o.value;select.dispatchEvent(new Event('change',{bubbles:true}));chips.classList.remove('missing');root.querySelector('.sizeHint')?.remove();for(const c of chips.children)c.setAttribute('aria-pressed',String(c===b));noteText()};
    chips.append(b)}
   select.tabIndex=-1;select.closest('label').after(chips);
  }
  noteText();
 }
 function noteText(){const s=sizeOf();note.textContent=s?(s.value?'Size '+s.value:'Choose a size'):'One size'}
 cta.onclick=()=>{
  const real=store.querySelector('.storeProduct [data-do=add]'),s=sizeOf();if(!real)return;
  if(s&&!s.value){
   const chips=store.querySelector('.sizeChips');chips.classList.add('missing');
   if(!store.querySelector('.sizeHint')){const p=document.createElement('p');p.className='sizeHint';p.setAttribute('role','alert');p.textContent='Choose a size to add this piece.';chips.before(p)}
   chips.scrollIntoView({block:'center',behavior:document.documentElement.classList.contains('motion-off')?'auto':'smooth'});return;
  }
  const before=bagCount();real.click();
  if(bagCount()>before){cta.textContent='Added';view.hidden=false;setTimeout(()=>{cta.textContent='Add another'},1600)}
  else{const status=store.querySelector('.storeStatus');status?.scrollIntoView({block:'center'})}
 };
 function route(){
  const page=location.hash.slice(1).split(/[/?]/)[0];
  body.dataset.bottom=!phone.matches||page==='checkout'?'none':page==='piece'&&!store.hidden&&store.querySelector('.storeProduct')?'buy':'tabs';
  const on={shop:'#shop',search:'#search',wishlist:'#wishlist',bag:'#bag'}[page]||(store.hidden&&!home.hidden?'#':'');
  bar.querySelectorAll('a').forEach(a=>a.getAttribute('href')===on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(phone.matches)product();
 }
 new MutationObserver(route).observe(store,{childList:true,attributes:true,attributeFilter:['hidden','data-view']});
 addEventListener('hashchange',()=>setTimeout(route));

 /* Folded homepage extras */
 const folded=['wardrobe','edits','occasion','colourStudio','mirror','spot','photography'].map($).filter(Boolean);
 const story=home.querySelector('.storyspread');if(story)folded.splice(6,0,story);
 const marks=folded.map(()=>document.createComment('fold'));
 const more=document.createElement('div');more.id='moreSlays';more.hidden=true;
 const toggle=document.createElement('button');toggle.id='moreToggle';toggle.type='button';toggle.setAttribute('aria-controls','moreSlays');
 toggle.innerHTML='<span><strong></strong><span>Style moods, lookbook, blouse pairing and fabric close-ups</span></span>';
 const open=yes=>{more.hidden=!yes;toggle.setAttribute('aria-expanded',String(yes));toggle.querySelector('strong').textContent=yes?'Show less':'Explore more of Slays';if(yes)dispatchEvent(new Event('resize'))};
 toggle.onclick=()=>{const yes=more.hidden;open(yes);if(!yes)toggle.scrollIntoView({block:'center'})};
 function fold(){
  if(phone.matches&&!more.isConnected){
   folded.forEach((s,i)=>s.before(marks[i]));$('arrivals').after(toggle,more);more.append(...folded);open(false);
  }else if(!phone.matches&&more.isConnected){
   folded.forEach((s,i)=>marks[i].replaceWith(s));more.remove();toggle.remove();
  }
 }
 const reveal=()=>{const el=location.hash.length>1&&$(decodeURIComponent(location.hash.slice(1)).split('?')[0]);if(el&&more.contains(el)&&more.hidden){open(true);requestAnimationFrame(()=>el.scrollIntoView())}};
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');const el=a&&a.hash.length>1&&$(a.hash.slice(1));if(el&&more.contains(el))open(true)},true);
 addEventListener('hashchange',()=>setTimeout(reveal));
 phone.addEventListener('change',()=>{if(phone.matches)body.append(bar,buy);else{bar.remove();buy.remove()}fold();route();document.documentElement.style.overflow=''});
 fold();counts();route();reveal();
})();
