const $=s=>document.querySelector(s),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const tabs=['Обзор','Новости','Компании','Центры мира','Казахстан','Словарь','Закладки','Поиск']
const stages=['Лаборатория','Доклиника','Испытания','Применяется']
const date=x=>x.date.split('-').reverse().join('.')
const key=x=>x.url||(x.id===0?'0Редактирование генома':x.b+x.n)
let saved=new Set(),data=[],topics=[],news=[],tab=0,id=0
try{saved=new Set(JSON.parse(localStorage.bpSaved||'[]'))}catch{}
const mark=x=>'<button class="fav" data-save="'+x.id+'" aria-label="Закладка" aria-pressed="'+saved.has(key(x))+'">'+(saved.has(key(x))?'★':'☆')+'</button>'
function link(x){
 const links=x.links || [[x.source,x.url]]
 return links.filter(([,url])=>/^https:\/\//.test(url)).map(([label,url])=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+'</a>').join(' · ')
}
function select(i){
 id=i
 const x=data[i]
 document.querySelectorAll('.it').forEach(b=>b.classList.toggle('on',+b.dataset.topic===i))
 const related=news.find(t=>t.url!==x.links?.[0]?.[1]&&t.g===({0:'Геном',1:'Белки',7:'Мозг',8:'Еда',9:'Ферментация',10:'Растения'})[i])
 const terms=data.filter(t=>t.b===5&&[...x.k.split(', '),x.n,x.more].some(k=>k.toLowerCase().includes(t.n.split(' (')[0].toLowerCase()))).slice(0,3)
 $('#det').innerHTML='<div class="hd"><span class="ic" style="font-size:25px">'+x.emoji+'</span><div><h2>'+esc(x.n)+'</h2><small>'+esc(x.k)+'</small></div>'+mark(x)+'</div>'+
 '<div class="sp" title="Ориентир для отдельных применений технологии">'+stages.map((s,j)=>'<span class="'+(j<=x.stage?'on ':'')+(j===x.stage?'cur':'')+'">'+s+'</span>').join('')+'</div>'+
 '<div class="two"><p><span class="lb">Что это</span>'+esc(x.d)+'</p><p class="why"><span class="lb">Как это работает</span>'+esc(x.more)+'</p></div>'+
 (x.example?'<section class="practice"><span class="lb">На практике · '+esc(x.place)+'</span><p>'+esc(x.example)+'</p>'+link(x)+'</section>':'')+
 (related?'<div class="related"><span class="lb">По теме · '+date(related)+'</span><b>'+esc(related.n)+'</b><p>'+esc(related.d)+' '+link(related)+'</p></div>':'')+
 '<details><summary>'+esc(x.q)+'</summary>'+esc(x.ans)+'</details>'+
 '<div class="nw"><span class="lb">Коротко о терминах</span>'+ (terms.length?terms:[data.find(t=>t.b===5&&t.n===['Ген','Белок','мРНК','CAR-T','Ксенотрансплантация','Геном','Белок','Ген','Белок','Белок','Ген','Белок'][i])]).filter(Boolean).map(t=>'<p><b>'+esc(t.n)+'</b>'+esc(t.d)+' '+link(t)+'</p>').join('')+'</div>'
 $('#det').scrollTop=0
}
function home(){
 let g=''
 $('.list').innerHTML=[...topics].sort((x,y)=>['Здоровье','Мозг','Еда','Растения','Индустрия'].indexOf(x.g)-['Здоровье','Мозг','Еда','Растения','Индустрия'].indexOf(y.g)).map(x=>{
 let head=g===x.g?'':'<div class="gh">'+esc(x.g)+'</div>';g=x.g
 return head+'<button class="it" data-topic="'+x.id+'"><span class="ic">'+x.emoji+'</span><span class="nm">'+esc(x.n)+'</span><span title="'+stages[x.stage]+'" class="mini">'+stages.map((_,j)=>'<i class="'+(j<=x.stage?'on':'')+'"></i>').join('')+'</span></button>'
 }).join('')
 $('.tr').innerHTML='<div class="line"><h3>Новости науки</h3><button data-tab="1" class="text">Весь архив</button></div>'+news.slice(0,8).map(x=>'<section><div class="line"><small>'+date(x)+' · '+esc(x.g)+'</small>'+link(x)+'</div><b>'+esc(x.n)+'</b><p>'+esc(x.d)+'</p><details><summary>Подробнее</summary>'+esc(x.more)+' '+mark(x)+'</details></section>').join('')
 $('.tt').innerHTML=news.slice(0,8).map(x=>'<button data-item="'+x.id+'"><em>'+esc(x.g)+'</em> '+esc(x.n)+'</button>').join('').repeat(2)
 select(id)
}
let rows=[]
const subject=$('select')
subject.insertAdjacentHTML('afterend',
 '<select id="region" aria-label="Регион" hidden></select>'+
 '<select id="country" aria-label="Страна" hidden></select>'+
 '<button class="text" id="resetGeo" hidden>Сбросить</button>')
const region=$('#region'),country=$('#country'),resetGeo=$('#resetGeo')
function options(el,label,values){
 el.innerHTML='<option value="">'+label+'</option>'+[...new Set(values)].sort((a,b)=>a.localeCompare(b,'ru')).map(v=>'<option>'+esc(v)+'</option>').join('')
 el.value=''
}
function updateCountries(){
 const names=rows.flatMap(x=>Object.entries(x.geo||{}).filter(([,area])=>!region.value||area===region.value).map(([name])=>name))
 options(country,'Все страны',names)
}
region.onchange=()=>{updateCountries();draw()}
country.onchange=draw
resetGeo.onclick=()=>go(2)
function go(t){
 tab=t
 if(t!==7)$('#q').value=''
 $('nav').innerHTML=tabs.slice(0,7).map((n,i)=>'<button data-tab="'+i+'" class="'+(i===t?'on':'')+'">'+n+'</button>').join('')
 $('#v-home').classList.toggle('on',!t)
 $('#other').classList.toggle('on',!!t)
 if(!t)return
 $('#other h2').textContent=tabs[t]
 rows=data.filter(x=>t===7? [x.n,x.d,x.more,x.k,x.g,x.source,x.example,x.place,...Object.values(x.geo||{})].join(' ').toLowerCase().includes($('#q').value.trim().toLowerCase()):t===6?saved.has(key(x)):x.b===t)
 if(t===5)rows.sort((a,b)=>a.n.localeCompare(b.n,'ru'))
 region.hidden=country.hidden=resetGeo.hidden=t!==2
 if(t===2){
  rows.sort((a,b)=>a.n.localeCompare(b.n,'ru'))
  options(region,'Все регионы',rows.flatMap(x=>Object.values(x.geo||{})))
  updateCountries()
 }
 options(subject,t===2?'Все направления':'Все',rows.map(x=>x.g))
 draw()
}
function draw(){
 const items=rows.filter(x=>{
  if(subject.value&&x.g!==subject.value)return false
  if(tab!==2||(!region.value&&!country.value))return true
  return Object.entries(x.geo||{}).some(([name,area])=>
   (!region.value||area===region.value)&&(!country.value||name===country.value))
 })
 $('#count').textContent=tab===2?'Компаний: '+items.length+' из '+rows.length:'Найдено: '+items.length
 $('.cg').innerHTML=items.map(x=>'<article class="pan" id="a'+x.id+'"><div class="line"><div><div class="kw">'+esc(x.g)+(x.date?' · '+date(x):'')+'</div><h3>'+esc(x.n)+'</h3></div>'+mark(x)+'</div><p>'+esc(x.d)+'</p>'+(x.b===0?'<button class="text" data-topic="'+x.id+'">Открыть тему</button>':x.more?'<p>'+esc(x.more)+'</p>':'')+(x.b?link(x):'')+'</article>').join('')||(tab===6?'Нажмите ☆ рядом с материалом, чтобы сохранить его в этом браузере.':tab===2?'По этим условиям компаний пока нет. Измените фильтры или нажмите «Сбросить».':'Совпадений нет.')
 $('#other').scrollTop=0
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const t=b.dataset
 if('tab'in t)go(+t.tab)
 if('topic'in t){go(0);select(+t.topic);if(innerWidth<=900)$('#det').scrollIntoView()}
 if('item'in t){go(1);let el=$('#a'+t.item);el.scrollIntoView({block:'nearest'});el.style.borderColor='var(--acc)'}
 if('save'in t){
 const x=data[t.save],k=key(x)
 saved.has(k)?saved.delete(k):saved.add(k)
 try{localStorage.bpSaved=JSON.stringify([...saved])}catch{}
 document.querySelectorAll('[data-save="'+x.id+'"]').forEach(btn=>btn.outerHTML=mark(x))
 if(tab===6)go(6)
 }
})
subject.onchange=draw
$('#q').oninput=()=>go($('#q').value.trim()?7:0)
const read=async url=>{const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw Error();return r.json()}
Promise.all([read('catalog.json'),read('news.json')]).then(([a,n])=>{
 data=a.concat(n.map(x=>({...x,b:1}))).map((x,id)=>({...x,id}))
 topics=data.filter(x=>!x.b);news=data.filter(x=>x.b===1)
 home();go(0)
}).catch(()=>$('#det').textContent='Не удалось загрузить материалы. Обновите страницу.')
