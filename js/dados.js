// Valor em centavos de um campo com máscara de dinheiro
const cent=c=>+c.value.replace(/\D/g,'');
// Guarda os dados neste aparelho. Excluídos ficam marcados (x) para a exclusão chegar aos outros.
let todos=[];
function grava(l){try{localStorage.vitrina=JSON.stringify(l)}catch(e){falha();return false}
todos=l;itens=l.filter(i=>!i.x);render();return true}
function local(){try{todos=JSON.parse(localStorage.vitrina||'[]')}catch(e){}
const muda=o=>{const ok=grava([...todos.filter(i=>i.id!==o.id),{...o,m:Date.now()}]);if(ok)dispatchEvent(new Event('mudou'));return ok};
save=async o=>muda(o);del=async id=>muda({id,x:1});
itens=todos.filter(i=>!i.x);pode()}
