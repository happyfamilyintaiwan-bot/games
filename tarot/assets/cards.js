/* 查牌頁的搜尋：只在瀏覽器裡找，不會送出打了什麼字 */
{
const box=document.querySelector('#fs'),q=document.querySelector('#fq'),msg=document.querySelector('#fm'),cards=[...document.querySelectorAll('.dict article')],secs=[...document.querySelectorAll('section[id^=g-]')];
const N='零一二三四五六七八九',norm=s=>s.toLowerCase().replace(/臺/g,'台').replace(/10/g,'十').replace(/[1-9]/g,d=>N[d]).replace(/[\s，、。]+/g,'');
const D=cards.map(a=>({a,name:norm(a.querySelector('h3').textContent),all:norm(a.textContent)}));
const run=()=>{const w=norm(q.value);let hit=D.filter(d=>d.name.includes(w));if(!hit.length)hit=D.filter(d=>d.all.includes(w));const on=new Set(hit);
 D.forEach(d=>d.a.hidden=!on.has(d));secs.forEach(s=>s.hidden=!s.querySelector('article:not([hidden])'));
 msg.textContent=!w?'':hit.length?`找到 ${hit.length} 張`:'找不到。試試牌名，或一個詞，例如「聖杯五」「休息」。';msg.hidden=!w};
q.addEventListener('input',()=>{run();const y=box.parentElement.getBoundingClientRect().top;if(y<=0)scrollTo(0,document.querySelector('main').offsetTop+document.querySelector('main .band').offsetHeight)});
document.querySelector('.jump').addEventListener('click',()=>{if(q.value){q.value='';run()}});
box.hidden=false;if(q.value)run();
}
