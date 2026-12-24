const $=s=>document.querySelector(s),R=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const CATS={cos:['Vegetal 15','M5 19c0-9 5-14 15-14 0 10-6 15-14 14M5 19l8-8'],perf:['Perfumes','M7 10h10v11H7zM10 10V6h4v4M9 3h6v3H9z'],joia:['Joias','M6 4h12l4 5-10 12L2 9zM2 9h20'],casa:['Cama e banho','M3 19V6M3 15h18v4M21 15v-3a3 3 0 00-3-3h-7v6']};
const icone=d=>{const e=el('span');e.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;return e};
let itens=[],save,del,pronto=false,filtro='',fila=Promise.resolve(),tm;
function el(t,txt,c){const e=document.createElement(t);if(txt!=null)e.textContent=txt;if(c)e.className=c;return e}
function btn(t,fn,c){const b=el('button',t,c);b.type='button';b.onclick=fn;return b}
function aviso(t){$('#msg').textContent=t;clearTimeout(tm);tm=setTimeout(()=>$('#msg').textContent='',3000)}
function foto(a){if(a.foto&&a.foto.startsWith('data:image/')){const i=el('img');i.src=a.foto;i.alt=a.nome;return i}return el('div',a.nome[0].toUpperCase(),'ph')}
function apagar(id){const b=btn('Excluir',()=>{if(b.dataset.ok)return del(id);b.dataset.ok=1;b.textContent='Confirmar?'},'s');return b}
const vendidos=id=>itens.filter(v=>v.tipo==='venda'&&v.app===id).reduce((t,v)=>t+(v.qtd||1),0);
const semFim=a=>a.inf||a.est==null,resta=a=>semFim(a)?Infinity:Math.max(0,a.est-vendidos(a.id));
const comEstoque=(a,n)=>save({...a,inf:false,est:Math.max(0,n)+vendidos(a.id)});
function estoque(a){const q=resta(a),d=el('div'),r=el('div',null,'row');
d.append(el('div',semFim(a)?'Estoque infinito':q?'Estoque: '+q:'Esgotado','est'+(q?'':' zero')));
if(!semFim(a)){const m=btn('−1',()=>comEstoque(a,q-1),'s');m.disabled=!q;m.setAttribute('aria-label','Tirar 1 do estoque');const p=btn('+1',()=>comEstoque(a,q+1),'s');p.setAttribute('aria-label','Somar 1 ao estoque');r.append(m,p)}
r.append(btn(semFim(a)?'Contar':'Infinito',()=>semFim(a)?comEstoque(a,1):save({...a,inf:true}),'s'));d.append(r);return d}
function cartao(v){const p=Math.round(v.valor*v.pg/v.n),d=el('div',null,'box'),pr=el('progress');pr.max=v.n;pr.value=v.pg;
const r=el('div',null,'row'),menos=btn('Desfazer',()=>save({...v,pg:v.pg-1}),'s'),mais=btn(v.pg<v.n?'Receber parcela':'Quitado',()=>save({...v,pg:v.pg+1}));menos.disabled=!v.pg;mais.disabled=v.pg>=v.n;
r.append(menos,mais,apagar(v.id));
d.append(el('strong',v.nome),el('small',(v.qtd||1)+'x '+v.appNome+', '+R(v.valor)),pr,el('p',`${v.pg} de ${v.n} pagas. Faltam ${v.n-v.pg} (${R(v.valor-p)})`),r);return d}
function vender(a){const b=btn('+ Comprador',()=>comprar(a.id));b.disabled=!resta(a);return b}
function vazio(t){return el('small',t,'full')}
function render(){
const ps=itens.filter(i=>i.tipo==='app'),vs=itens.filter(i=>i.tipo==='venda');
let pago=0,total=0;vs.forEach(v=>{pago+=Math.round(v.valor*v.pg/v.n);total+=v.valor});
$('#rec').textContent=R(total-pago);$('#pago').textContent=`Recebido ${R(pago)} de ${R(total)}`;
$('#cats').replaceChildren(...Object.entries(CATS).map(([k,[n,ic]])=>{const b=btn(null,()=>{filtro=k;ir('produtos');render()},'s');b.append(icone(ic),n);return b}));
$('#chips').replaceChildren(...[['','Todos'],...Object.entries(CATS).map(([k,v])=>[k,v[0]])].map(([k,n])=>{const b=btn(n,()=>{filtro=k;render()},filtro===k?'':'s');b.setAttribute('aria-pressed',filtro===k);return b}));
const fp=ps.filter(a=>!filtro||a.cat===filtro);
$('#lista').replaceChildren(...(fp.length?fp.map(a=>{const d=el('div',null,'box');d.append(foto(a),el('strong',a.nome),el('small',(CATS[a.cat]||['Sem categoria'])[0]),el('div',a.preco?R(a.preco):''),el('small',vs.filter(v=>v.app===a.id).length+' venda(s)'),estoque(a),vender(a),apagar(a.id));return d}):[vazio('Nenhum produto aqui. Toque em + Novo produto.')]));
const q=$('#busca').value.toLowerCase(),fv=vs.filter(v=>(v.nome+v.appNome).toLowerCase().includes(q));
$('#lv').replaceChildren(...(fv.length?fv.map(cartao):[vazio('Nenhuma venda encontrada.')]));
const cl={};vs.forEach(v=>{const k=v.nome.trim().toLowerCase();(cl[k]=cl[k]||[]).push(v)});
const soma=(l,f)=>l.reduce((t,v)=>t+f(v),0),pg=v=>Math.round(v.valor*v.pg/v.n),falta=v=>v.valor-pg(v);
const ord=Object.entries(cl).sort((a,b)=>a[0].localeCompare(b[0]));
const linha=([k,l])=>{const f=soma(l,falta),b=btn(null,()=>abrir(k),'box pessoa');b.append(el('strong',l[0].nome),el('small',l.length+' compra(s). '+(f?'Falta '+R(f):'Tudo quitado')));return b};
const dev=ord.filter(([,l])=>soma(l,falta)>0);
$('#abertas').replaceChildren(...(dev.length?dev.map(linha):[vazio('Nenhuma parcela em aberto.')]));
$('#lc').replaceChildren(...(ord.length?ord.map(linha):[vazio('Os clientes aparecem aqui quando você registrar uma venda.')]));
const l=cl[cli],D=$('#det');
if(!l)D.replaceChildren(vazio('Nenhuma compra deste cliente.'));else{const h=el('div',null,'hero'),tel=l.map(v=>v.tel).filter(Boolean).pop();h.append(el('div',tel?'Telefone: '+tel:'Telefone não informado'),el('b',R(soma(l,falta))),el('div','em aberto'),el('div',`Comprado: ${R(soma(l,v=>v.valor))}. Pago: ${R(soma(l,pg))}`));
D.replaceChildren(el('h1',l[0].nome),h,el('h2','Produtos e parcelas'),...l.map(v=>{const c=cartao(v);for(let i=1;i<=v.n;i++){const r=el('div',null,'parc');r.append(el('span',`${i}ª parcela: ${R(Math.round(v.valor*i/v.n)-Math.round(v.valor*(i-1)/v.n))}`),el('strong',i<=v.pg?'Paga':'Não paga',i<=v.pg?'ok':'nao'));c.append(r)}return c}))}
const s=$('#fv').prod,at=s.value;s.replaceChildren(new Option('Escolha',''),...ps.map(a=>{const o=new Option(a.nome+(resta(a)?'':' (esgotado)'),a.id);o.disabled=!resta(a);return o}));s.value=at}
const novo=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function mini(f){return new Promise(ok=>{if(!f)return ok('');const u=URL.createObjectURL(f),i=new Image;i.onload=()=>{const c=document.createElement('canvas'),m=Math.min(i.width,i.height);c.width=c.height=240;c.getContext('2d').drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,240,240);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.7))};i.onerror=()=>ok('');i.src=u})}
const fa=$('#fa'),fv=$('#fv');
fa.cat.append(new Option('Escolha',''),...Object.entries(CATS).map(([k,v])=>new Option(v[0],k)));
fa.onsubmit=async e=>{e.preventDefault();const nome=fa.nome.value.trim();if(!pronto||!nome)return;if(await save({id:novo(),tipo:'app',nome,cat:fa.cat.value,preco:Math.round(fa.preco.value*100),inf:fa.inf.checked,est:+fa.qtd.value||0,foto:await mini(fa.foto.files[0])})){fa.reset();$('#dp').open=false;aviso('Produto salvo')}};
fa.inf.onchange=()=>fa.qtd.disabled=fa.inf.checked;
fa.onreset=()=>fa.qtd.disabled=false;
fv.prod.onchange=fv.qtd.oninput=()=>{const a=itens.find(i=>i.id===fv.prod.value);if(!a)return;const q=resta(a);if(q===Infinity)fv.qtd.removeAttribute('max');else fv.qtd.max=q;if(a.preco)fv.valor.value=(a.preco*(+fv.qtd.value||1)/100).toFixed(2)};
fv.onsubmit=async e=>{e.preventDefault();const a=itens.find(i=>i.id===fv.prod.value),n=+fv.n.value,qtd=+fv.qtd.value;if(!pronto||!a)return;if(qtd>resta(a))return aviso('Estoque insuficiente');if(await save({id:novo(),tipo:'venda',qtd,app:a.id,appNome:a.nome,nome:fv.nome.value.trim(),tel:fv.tel.value.trim(),valor:Math.round(fv.valor.value*100),n,pg:Math.min(n,+fv.pg.value)})){fv.reset();$('#dv').open=false;aviso('Venda salva')}};
$('#busca').oninput=()=>render();
function calc(){const f=$('#fc'),base=Math.max(0,Math.round(cent(f.v)-cent(f.e))),n=Math.max(1,Math.floor(+f.n.value)||1),j=f.j.value/100;
const p=j>0?Math.round(base*j/(1-Math.pow(1+j,-n))):Math.floor(base/n),tot=j>0?p*n:base,ult=tot-p*(n-1);
$('#res').replaceChildren(el('div',n+'x de'),el('b',R(p)),el('div','Total parcelado: '+R(tot)),el('div',ult!==p?'Última parcela: '+R(ult):''))}
$('#fc').oninput=calc;$('#fc').onsubmit=e=>e.preventDefault();calc();
let cli='';
function abrir(k){cli=k;render();ir('cliente')}
function comprar(id){ir('vendas');$('#dv').open=true;fv.prod.value=id;fv.prod.onchange();fv.nome.focus()}
function ir(t){document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id===t));document.querySelectorAll('nav button').forEach(b=>{b.className=b.dataset.t===t?'on':''});scrollTo(0,0)}
[['inicio','Início','M3 11l9-8 9 8v10h-6v-6H9v6H3z'],['produtos','Produtos','M4 8h16l-1 13H5zM8 8a4 4 0 018 0'],['clientes','Clientes','M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6'],['vendas','Vendas','M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6'],['calcular','Calcular','M5 3h14v18H5zM8 7h8M8 12h1M15 12h1M8 16h1M15 16h1']].forEach(([t,n,d])=>{const b=btn(null,()=>ir(t));b.dataset.t=t;b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;b.append(n);$('#nav').append(b)});ir('inicio');
const h=new Date().getHours();$('#ola').textContent=h<12?'Bom dia':h<18?'Boa tarde':'Boa noite';
function pode(){if(!pronto){pronto=true;$('#msg').textContent=''}render()}
const falha=()=>aviso('Não foi possível salvar. Tente de novo.');
local();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
