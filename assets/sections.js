/* Hero walk-through, colour edit line-up and prices. Uses the shop's own products, bag and store helpers. */
(()=>{
 const by=id=>document.getElementById(id),root=document.documentElement;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const still=()=>reduced.matches||root.classList.contains('motion-off');

 /* Hero: the film finishes at 84% of the scroll, then holds on the finished interior. */
 {
  const hero=by('entrance'),stage=hero.querySelector('.stage'),film=by('heroFilm'),start=by('opening'),end=by('arrive');
  let shown=0,frame=0;
  const ramp=(x,a,b)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
  const progress=()=>{
   if(still())return 0;
   const top=hero.getBoundingClientRect().top+scrollY,stick=parseFloat(getComputedStyle(stage).top)||0;
   return Math.min(1,Math.max(0,scrollY/Math.max(1,hero.offsetHeight-stage.offsetHeight+top-stick)));
  };
  const show=(el,o,y)=>{el.style.opacity=o;el.style.visibility=o<.02?'hidden':'visible';el.style.translate='0 '+y+'px'};
  function step(){
   frame=0;if(!hero.getClientRects().length)return;
   const p=progress(),out=ramp(p,.05,.2),inn=ramp(p,.76,.88);
   show(start,1-out,-36*out);show(end,inn,30*(1-inn));
   stage.style.setProperty('--shade',(1-out).toFixed(3));
   if(!film.duration)return;
   const goal=Math.min(1,p/.84)*(film.duration-.06);
   if(!film.seeking){const gap=goal-shown;shown=Math.abs(gap)<.03?goal:shown+gap*.3;if(Math.abs(film.currentTime-shown)>.01)film.currentTime=shown}
   if(Math.abs(goal-shown)>.001||film.seeking)frame=requestAnimationFrame(step);
  }
  const wake=()=>{if(!frame)frame=requestAnimationFrame(step)};
  for(const e of ['scroll','resize','pageshow','hashchange'])addEventListener(e,wake,{passive:true});
  for(const e of ['loadedmetadata','loadeddata'])film.addEventListener(e,wake);
  reduced.addEventListener('change',wake);
  new MutationObserver(wake).observe(root,{attributes:true,attributeFilter:['class']});
  /* iOS paints seeked frames only after the video has been started once. */
  addEventListener('touchstart',()=>{const q=film.play();if(q)q.then(()=>{film.pause();wake()}).catch(()=>{})},{once:true,passive:true});
  wake();
 }

 for(const el of document.querySelectorAll('[data-price]'))el.textContent=cash(products[Number(el.dataset.price)][3]);

 /* The colour edit. x and y place a pin on the figure, as a share of its width and height. */
 const looks=[
  {id:8,img:'wine',w:289,h:1100,tint:'#5b1524',shade:'Wine',points:[['Wrap waistcoat','Brocade motif, tie waist',.36,.25],['Wide-leg trousers','Matching set, included',.36,.66]]},
  {id:3,img:'plum',w:338,h:912,tint:'#56203f',shade:'Plum',points:[['Jamuni silk saree','Antique gold motifs',.38,.42],['Zari pallu','Falls full length',.7,.72]]},
  {id:9,img:'indigo',w:367,h:1100,tint:'#2f4468',shade:'Indigo',points:[['Ivory shirt dress','Button front, side pockets',.3,.52],['Indigo sash','Printed, included',.72,.5]]},
  {id:0,img:'vermilion',w:303,h:872,tint:'#b3202a',shade:'Vermilion',points:[['Banarasi saree','Woven gold motifs',.3,.35],['Zari border','Wide, all-round',.66,.6]]},
  {id:10,img:'navy',w:240,h:1100,tint:'#232a45',shade:'Navy',points:[['Sari-drape dress','One shoulder, one piece',.45,.27],['Gold edging','Follows the drape',.4,.68]]},
  {id:2,img:'emerald',w:295,h:936,tint:'#1f4a35',shade:'Emerald',points:[['Brocade saree','Gold floral weave',.35,.4],['Gold border','Runs to the hem',.62,.7]]}
 ];
 const section=by('collections'),stage=by('luStage'),figures=by('luFigures'),pins=by('luPins'),dots=by('luDots'),panel=by('luPanel');
 const src=l=>'assets/look-'+l.img+'.webp';
 let now=0,size='',lined=false;
 const figs=looks.map((l,i)=>{
  const b=document.createElement('button');b.type='button';b.className='luFig';b.setAttribute('aria-label','Show '+products[l.id][0]+' in '+l.shade.toLowerCase());
  b.innerHTML='<img src="'+src(l)+'" width="'+l.w+'" height="'+l.h+'" alt="" loading="lazy" decoding="async" draggable="false">';
  b.onclick=()=>{if(i!==now)go(i)};figures.append(b);
  const d=document.createElement('button');d.type='button';d.style.setProperty('--c',l.tint);d.setAttribute('aria-label',l.shade);d.innerHTML='<span></span>';d.onclick=()=>go(i);dots.append(d);
  return b;
 });
 function layout(){
  const W=figures.clientWidth,H=figures.clientHeight*.92;if(!W)return;
  /* centre of each place in the line, its scale, lift, blur and opacity */
  const spots={0:[.25,1,0,0,1],1:[.57,.78,.045,1.6,1],2:[.83,.6,.085,3.2,.9],wait:[1.12,.46,.12,5,0],gone:[-.2,1.06,0,3,0]};
  figs.forEach((f,i)=>{
   const n=(i-now+looks.length)%looks.length,key=n<3?n:n===looks.length-1?'gone':'wait',s=spots[lined?key:'wait'],l=looks[i],w=H*l.w/l.h;
   f.dataset.d=key;f.tabIndex=n===1||n===2?0:-1;
   f.style.width=w+'px';
   f.style.transform='translate('+(W*s[0]-w/2)+'px,'+(-H*s[2])+'px) scale('+s[1]+')';
   f.style.filter=s[3]?'blur('+s[3]+'px)':'none';f.style.opacity=s[4];
  });
  const l=looks[now],w=H*l.w/l.h,base=figures.clientHeight-H;
  pins.childNodes.forEach((p,i)=>{p.style.left=W*.25-w/2+w*l.points[i][2]+'px';p.style.top=base+H*l.points[i][3]+'px'});
 }
 function point(i){for(const list of [pins.children,panel.querySelectorAll('.luRow')])[...list].forEach((el,n)=>el.setAttribute('aria-pressed',String(n===i)))}
 function paint(){
  const l=looks[now],p=products[l.id],left=stock(l.id);size='';
  section.style.setProperty('--tint',l.tint);
  [...dots.children].forEach((d,i)=>d.setAttribute('aria-pressed',String(i===now)));
  pins.innerHTML=l.points.map((t,i)=>'<button type="button" class="luPin" style="--n:'+i+'" aria-label="'+t[0]+'"><span>'+(i+1)+'</span></button>').join('');
  const W=62,crop=t=>{const h=W*1.9*l.h/l.w;return 'background-image:url('+src(l)+');background-size:'+W*1.9+'px '+h+'px;background-position:'+(W/2-t[2]*W*1.9)+'px '+(35-t[3]*h)+'px'};
  panel.innerHTML='<div class="luSwap"><div class="luHead"><h3>'+p[0]+'</h3><span>'+cash(p[3])+'</span></div><div class="luRows" style="--n:1">'+l.points.map((t,i)=>'<button type="button" class="luRow"><i style="'+crop(t)+'"><b>'+(i+1)+'</b></i><span><strong>'+t[0]+'</strong><small>'+t[1]+'</small></span></button>').join('')+'</div>'+
   (needsSize(l.id)?'<div class="luSizes" style="--n:2" role="group" aria-label="Size"><span>Size</span>'+previewSizes.map(z=>'<button type="button" aria-pressed="false">'+z+'</button>').join('')+'</div>':'<div class="luSizes luFree" style="--n:2"><span>One size, draped to fit</span></div>')+
   '<button type="button" class="luAdd" style="--n:3"'+(left?'':' disabled')+'><span>'+(left?'Add to bag':'Sold out')+'</span><span>'+cash(p[3])+'</span></button><a class="luMore" style="--n:4" href="#piece/'+l.id+'">See full details</a></div>';
  [...pins.children].forEach((b,i)=>b.onclick=()=>point(i));
  panel.querySelectorAll('.luRow').forEach((b,i)=>b.onclick=()=>point(i));
  const sizes=panel.querySelector('.luSizes');
  sizes.querySelectorAll('button').forEach(b=>b.onclick=()=>{size=b.textContent;sizes.classList.remove('missing');sizes.firstChild.textContent='Size';for(const c of sizes.querySelectorAll('button'))c.setAttribute('aria-pressed',String(c===b))});
  const add=panel.querySelector('.luAdd');
  add.onclick=()=>{
   if(needsSize(l.id)&&!size){sizes.classList.add('missing');sizes.firstChild.textContent='Pick a size';return}
   if(!available(l.id))return stockAlert();
   bag.push({id:l.id,size});commitStore();
   const done=document.createElement('a');done.className='luAdd';done.href='#bag';done.innerHTML='<span>Added</span><span>View bag</span>';add.replaceWith(done);
  };
 }
 function go(i){now=(i+looks.length)%looks.length;paint();layout()}
 let from=null,swiped=false;
 stage.addEventListener('pointerdown',e=>{from=[e.clientX,e.clientY];swiped=false});
 addEventListener('pointerup',e=>{if(!from)return;const dx=e.clientX-from[0],dy=e.clientY-from[1];from=null;if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.3){swiped=true;go(now+(dx<0?1:-1));setTimeout(()=>{swiped=false})}});
 addEventListener('pointercancel',()=>{from=null});
 stage.addEventListener('click',e=>{if(swiped){e.stopPropagation();e.preventDefault()}},true);
 stage.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(now+(e.key==='ArrowRight'?1:-1));dots.children[now].focus()}});
 paint();layout();
 new ResizeObserver(layout).observe(figures);
 new IntersectionObserver((list,o)=>{if(list.some(x=>x.isIntersecting)){lined=true;layout();o.disconnect()}},{threshold:.25}).observe(section);
})();
