const cursor=document.querySelector('.cursor'), ring=document.querySelector('.cursor-ring');
let mx=innerWidth/2,my=innerHeight/2,rx=mx,ry=my;
addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY});
function cursorLoop(){rx+=(mx-rx)*.16;ry+=(my-ry)*.16;cursor.style.left=mx+'px';cursor.style.top=my+'px';ring.style.left=rx+'px';ring.style.top=ry+'px';requestAnimationFrame(cursorLoop)} cursorLoop();

document.querySelectorAll('.magnetic').forEach(el=>{
  el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect();const x=(e.clientX-r.left-r.width/2)*.16,y=(e.clientY-r.top-r.height/2)*.16;el.style.transform=`translate(${x}px,${y}px)`});
  el.addEventListener('mouseleave',()=>el.style.transform='');
});
document.querySelectorAll('a,.service,.project').forEach(el=>{
  el.addEventListener('mouseenter',()=>ring.classList.add('big'));
  el.addEventListener('mouseleave',()=>ring.classList.remove('big'));
});

const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));

const hero=document.querySelector('.hero');
hero.addEventListener('mousemove',e=>{
 const x=(e.clientX/innerWidth-.5),y=(e.clientY/innerHeight-.5);
 document.querySelector('.orb-a').style.transform=`translate(${x*-25}px,${y*-25}px) scale(1.06)`;
 document.querySelector('.orb-b').style.transform=`translate(${x*35}px,${y*35}px)`;
 document.querySelectorAll('.floating-chip').forEach((el,i)=>el.style.transform=`translate(${x*(i+1)*12}px,${y*(i+1)*10}px)`);
});

const projectCards=document.querySelectorAll('.project');
const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in-view')}),{threshold:.25});
projectCards.forEach(p=>io.observe(p));
