// Sincroniza com dados.json em um repositório PRIVADO. O token fica só neste aparelho.
const ARQ='dados.json',fc2=$('#fs');
const cfg=()=>{try{return JSON.parse(localStorage.vitrinaSync||'null')}catch(e){return null}};
const status=t=>$('#st').textContent=t;
async function api(c,caminho,op={}){const r=await fetch(`https://api.github.com/repos/${c.u}/${c.r}${caminho}`,{cache:'no-store',...op,headers:{Authorization:'Bearer '+c.t,Accept:'application/vnd.github.object+json'}});
if(!r.ok){const e=Error(r.status);e.s=r.status;throw e}return r.json()}
const de64=t=>new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\n/g,'')),x=>x.charCodeAt(0)));
const para64=t=>{let s='';new TextEncoder().encode(t).forEach(b=>s+=String.fromCharCode(b));return btoa(s)};
// Para cada registro vence a alteração mais recente
function junta(a,b){const m=new Map;[...a,...b].forEach(i=>{const v=m.get(i.id);if(!v||(i.m||0)>(v.m||0))m.set(i.id,i)});return[...m.values()].sort((x,y)=>x.id<y.id?-1:1)}
const pendentes=()=>todos.filter(i=>(i.m||0)>+(localStorage.vitrinaUlt||0)).length;
let ocupado=false,denovo=false;
async function sincroniza(tent=0){const c=cfg();if(!c)return status('Sincronização desligada. Dados só neste aparelho.');
if(!navigator.onLine)return status(`Sem internet. Alterações por enviar: ${pendentes()}.`);
if(ocupado){denovo=true;return}ocupado=true;status('Sincronizando…');let repetir=false;
try{const repo=await api(c,'');if(!repo.private){const e=Error();e.s='publico';throw e}
const inicio=Date.now();let sha,remoto=[];
try{sha=(await api(c,'/contents/'+ARQ)).sha;remoto=JSON.parse(de64((await api(c,'/git/blobs/'+sha)).content))}catch(e){if(e.s!==404||sha)throw e}
const novo=junta(todos,remoto),txt=JSON.stringify(novo);
if(!sha||txt!==JSON.stringify(junta(remoto,[])))await api(c,'/contents/'+ARQ,{method:'PUT',body:JSON.stringify({message:'Atualiza dados',content:para64(txt),sha})});
if(!grava(junta(todos,novo)))throw Error();localStorage.vitrinaUlt=inicio;
status('Sincronizado às '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}))}
catch(e){if((e.s===409||e.s===422)&&tent<3)repetir=true;
else status((e.s===401?'Token inválido ou vencido.':e.s===403?'Sem permissão ou limite atingido. Confira o token.':e.s===404?'Repositório não encontrado. Confira os dados e o acesso do token.':e.s==='publico'?'Esse repositório é público. Use um privado.':'Não foi possível sincronizar.')+` Por enviar: ${pendentes()}. Toque em Sincronizar agora.`)}
ocupado=false;if(repetir)return sincroniza(tent+1);if(denovo){denovo=false;return sincroniza()}}
fc2.onsubmit=async e=>{e.preventDefault();const b=fc2.querySelector('button'),c={u:fc2.u.value.trim(),r:fc2.r.value.trim(),t:fc2.t.value.trim()};
b.disabled=true;b.textContent='Salvando…';localStorage.vitrinaSync=JSON.stringify(c);fc2.t.value='';await sincroniza();b.disabled=false;b.textContent='Salvar e sincronizar'};
$('#agora').onclick=()=>sincroniza();
$('#sair').onclick=()=>{localStorage.removeItem('vitrinaSync');localStorage.removeItem('vitrinaUlt');sincroniza()};
let espera;addEventListener('mudou',()=>{clearTimeout(espera);espera=setTimeout(sincroniza,1500)});
addEventListener('online',()=>sincroniza());addEventListener('offline',()=>sincroniza());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sincroniza()});
const c0=cfg();if(c0){fc2.u.value=c0.u;fc2.r.value=c0.r}sincroniza();
