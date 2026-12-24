// Máscaras, validação, salvamento e aviso de alterações não salvas
const reais=c=>c?(c/100).toLocaleString('pt-BR',{minimumFractionDigits:2}):'';
const fone=v=>{const d=v.replace(/\D/g,'').slice(0,11);return d.length<3?d:`(${d.slice(0,2)}) `+(d.length<7?d.slice(2):d.slice(2,d.length-4)+'-'+d.slice(-4))};
document.addEventListener('input',e=>{const c=e.target;if(c.dataset.m==='dinheiro')c.value=reais(cent(c));if(c.dataset.m==='tel')c.value=fone(c.value)},true);
function erro(f,n,msg){const c=f.elements[n],s=c.closest('label').querySelector('.erro');s.textContent=msg;c.setAttribute('aria-invalid',!!msg)}
function valida(f,regras){let primeiro;for(const[n,msg]of Object.entries(regras)){erro(f,n,msg);if(msg&&!primeiro)primeiro=f.elements[n]}if(primeiro)primeiro.focus();return!primeiro}
const inteiro=(c,min,max)=>/^\d+$/.test(c.value)&&+c.value>=min&&+c.value<=max;
const limpa=f=>{f.reset();f.dataset.sujo='';f.querySelectorAll('.erro').forEach(s=>s.textContent='');f.querySelectorAll('[aria-invalid]').forEach(c=>c.removeAttribute('aria-invalid'))};
function liga(f,monta,aviso_ok){
f.addEventListener('input',e=>{f.dataset.sujo=1;if(e.target.getAttribute('aria-invalid')==='true')erro(f,e.target.name,'')});
f.onsubmit=async e=>{e.preventDefault();const b=e.submitter||f.querySelector('[value=um]');if(!pronto||f.dataset.salvando)return;
const txt=b.textContent,bs=f.querySelectorAll('button');f.dataset.salvando=1;bs.forEach(x=>x.disabled=true);
try{const item=monta();if(!item)return;b.textContent='Salvando…';if(await save(await item())){limpa(f);aviso(aviso_ok);if(b.value==='outro')f.querySelector('input,select').focus();else f.closest('details').open=false}}
finally{f.dataset.salvando='';b.textContent=txt;bs.forEach(x=>x.disabled=false)}};
f.closest('details').querySelector('summary').onclick=e=>{if(f.closest('details').open&&f.dataset.sujo){if(confirm('Descartar as alterações?'))limpa(f);else e.preventDefault()}}}
liga(fa,()=>{const nome=fa.elements.nome.value.trim();
if(!valida(fa,{nome:nome?'':'Informe o nome',cat:fa.cat.value?'':'Escolha uma categoria',qtd:fa.inf.checked||inteiro(fa.qtd,0,999999)?'':'Informe uma quantidade inteira'}))return;
return async()=>({id:novo(),tipo:'app',nome,cat:fa.cat.value,preco:cent(fa.preco),inf:fa.inf.checked,est:+fa.qtd.value||0,obs:fa.obs.value.trim(),foto:await mini(fa.foto.files[0])})},'Item salvo');
liga(fv,()=>{const a=itens.find(i=>i.id===fv.prod.value),nome=fv.elements.nome.value.trim(),tel=fv.tel.value,n=+fv.n.value;
if(!valida(fv,{prod:a?'':'Escolha um produto',qtd:!inteiro(fv.qtd,1,999999)?'Informe uma quantidade maior que zero':a&&+fv.qtd.value>resta(a)?'Estoque insuficiente: restam '+resta(a):'',nome:nome?'':'Informe o nome do comprador',tel:!tel||tel.replace(/\D/g,'').length>=10?'':'Informe o telefone com DDD',valor:cent(fv.valor)?'':'Informe um valor maior que zero',n:inteiro(fv.n,1,120)?'':'Use de 1 a 120 parcelas',pg:inteiro(fv.pg,0,n)?'':'Não pode passar do número de parcelas'}))return;
return async()=>({id:novo(),tipo:'venda',app:a.id,appNome:a.nome,qtd:+fv.qtd.value,nome,tel,valor:cent(fv.valor),n,pg:+fv.pg.value,obs:fv.obs.value.trim()})},'Venda salva');
fv.prod.onchange=fv.qtd.oninput=()=>{const a=itens.find(i=>i.id===fv.prod.value);if(a&&a.preco)fv.valor.value=reais(a.preco*(+fv.qtd.value||1))};
const sujos=()=>[fa,fv].filter(f=>f.dataset.sujo),irSemPerguntar=ir;
ir=t=>{const s=sujos().filter(f=>f.closest('section').id!==t);if(s.length){if(!confirm('Descartar as alterações?'))return;s.forEach(limpa)}irSemPerguntar(t)};
addEventListener('beforeunload',e=>{if(sujos().length)e.preventDefault()});
