/* Кнопки «Поделиться»: ставятся в элементы с атрибутом data-share */
(()=>{const l=(new URLSearchParams(location.search).get('lang')||document.documentElement.lang||'ru').slice(0,2),
T={ru:['Поделиться','Скопировать ссылку','Скопировано'],ky:['Бөлүшүү','Шилтемени көчүрүү','Көчүрүлдү'],en:['Share','Copy link','Copied']}[l]||['Поделиться','Скопировать ссылку','Скопировано'];
const q=new URLSearchParams(location.search).get('lang'),u='https://kanetova.kg'+location.pathname+(q?'?lang='+l:''),e=encodeURIComponent;
document.querySelectorAll('[data-share]').forEach(b=>{const t=document.title.replace(/ — Канетова Д\. Э\.$/,'');
b.setAttribute('role','group');b.setAttribute('aria-label',T[0]);
const s='<style>[data-share]{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font:500 15px/1.2 "IBM Plex Sans","Segoe UI",Arial,sans-serif}[data-share] .sl{margin-right:4px}[data-share] a,[data-share] button{font:inherit;color:inherit;background:none;border:1.5px solid currentColor;border-radius:99px;padding:8px 14px;text-decoration:none;cursor:pointer;min-height:36px;box-sizing:border-box}[data-share] a:hover,[data-share] button:hover{background:rgba(127,190,190,.25)}</style>';
b.innerHTML=s+'<span class="sl">'+T[0]+'</span>'+[['WhatsApp','https://wa.me/?text='+e(t+' '+u)],['Telegram','https://t.me/share/url?url='+e(u)+'&text='+e(t)],['Facebook','https://www.facebook.com/sharer/sharer.php?u='+e(u)]].map(([n,h])=>'<a target="_blank" rel="noopener" href="'+h+'">'+n+'</a>').join('')+'<button type="button">'+T[1]+'</button>';
const k=b.querySelector('button');k.onclick=()=>navigator.clipboard.writeText(u).then(()=>{k.textContent=T[2];setTimeout(()=>k.textContent=T[1],2000)}).catch(()=>prompt(T[1],u))})})();
