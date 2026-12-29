/* PEDIDOS */
const STATUS_PEDIDO=['Novo','Pendente','Separado','Entregue'];
function tagStatus(status){
 const classe=status==='Novo'?'roxo':status==='Pendente'?'laranja':status==='Separado'?'azul':'verde';
 return `<span class="tag ${classe}">${status}</span>`;
}
function renderPedidos(){
 statPendentes.textContent=pedidos.filter(p=>p.status==='Novo').length;
 statChegaram.textContent=pedidos.filter(p=>p.status==='Separado').length;
 statReceber.textContent=fmt(pedidos.filter(p=>p.status!=='Entregue').reduce((s,p)=>s+restante(p),0));
 filtrosPedidos.innerHTML=['Todos',...STATUS_PEDIDO]
  .map(f=>`<button class="filtro ${filtroPedido===f?'ativo':''}" onclick="filtroPedido='${f}';renderPedidos()">${f}</button>`).join('');
 const categorias=['Todas',...new Set(pedidos.map(p=>p.categoria))];
 filtrosCategorias.innerHTML=categorias
  .map(f=>`<button class="filtro ${filtroCategoria===f?'ativo':''}" onclick="filtroCategoria='${f}';renderPedidos()">${f}</button>`).join('');
 const busca=(buscaPedido.value||'').toLowerCase();
 const lista=pedidos.map((p,i)=>({p,i})).filter(({p})=>
  (filtroPedido==='Todos'||p.status===filtroPedido)&&
  (filtroCategoria==='Todas'||p.categoria===filtroCategoria)&&
  (p.cliente.toLowerCase().includes(busca)||p.peca.toLowerCase().includes(busca)));
 listaPedidos.innerHTML=lista.length?lista.map(({p,i})=>`
  <div class="pedido-card" onclick="abrirPedido(${i})">
   <div class="pedido-topo"><div><strong>#${p.id} • ${p.peca}</strong>
   <small>${p.cliente} • ${p.categoria}</small></div>${tagStatus(p.status)}</div>
   <div class="pedido-valores">
    <span>Previsão<strong>${p.previsao||'Sem data'}</strong></span>
    <span>Total<strong>${fmt(p.valor)}</strong></span>
    <span>Falta<strong style="color:${restante(p)>0?'#e63946':'#00a896'}">${fmt(restante(p))}</strong></span>
   </div></div>`).join('')
  :'<p style="text-align:center;color:#6b7280;margin-top:30px">Nenhum pedido encontrado</p>';
}
function abrirCadastroPedido(){
 pedPeca.value=pedValor.value=pedSinal.value=pedPrevisao.value=pedObs.value='';
 renderSelects();calcularRestantePedido();abrir('telaCadastroPedido');
}
function calcularRestantePedido(){
 const valor=parseFloat(pedValor.value)||0,sinal=parseFloat(pedSinal.value)||0;
 pedTotalTxt.textContent=fmt(valor);
 pedPagoTxt.textContent=fmt(sinal);
 pedRestanteTxt.textContent=fmt(Math.max(0,valor-sinal));
}
function salvarPedido(){
 const peca=pedPeca.value.trim(),valor=parseFloat(pedValor.value)||0;
 if(!peca)return alert('Digita a peça encomendada');
 if(valor<=0)return alert('Digita o valor total do pedido');
 const previsao=pedPrevisao.value
  ?new Date(pedPrevisao.value+'T12:00:00').toLocaleDateString('pt-BR'):'';
 pedidos.unshift({
  id:Math.max(...pedidos.map(p=>p.id),1000)+1,
  cliente:pedCliente.value,peca,categoria:pedCategoria.value,
  valor,pago:parseFloat(pedSinal.value)||0,previsao,
  obs:pedObs.value.trim(),status:'Novo',
  chat:[{de:'sistema',texto:'Pedido criado • status Novo',hora:horaAgora()}]
 });
 renderPedidos();atualizarResumo();abrir('telaPedidos');
}
function abrirPedido(i){
 pedidoAberto=i;valorAbater.value='';
 renderFichaPedido();abrir('telaPedido');
}
function renderFichaPedido(){
 const p=pedidos[pedidoAberto];if(!p)return;
 tituloPedido.textContent='Pedido #'+p.id;
 const etapa=STATUS_PEDIDO.indexOf(p.status)+1;
 const pct=p.valor?Math.round(p.pago/p.valor*100):0;
 fichaPedido.innerHTML=`<div class="folha">
  <div class="pedido-topo"><div><strong style="font-size:18px">${p.peca}</strong>
  <small style="display:block;margin-top:3px">${p.cliente} • ${p.categoria}</small></div>${tagStatus(p.status)}</div>
  <div class="etapas">
   ${STATUS_PEDIDO.map((s,n)=>`
   <div class="etapa ${etapa>=n+1?'feita':''}"><div class="bola">${etapa>=n+1?'✓':n+1}</div><p>${s}</p></div>`).join('')}
  </div>
  <div class="linha"><span>Previsão de chegada</span><strong>${p.previsao||'Sem data'}</strong></div>
  ${p.obs?`<div class="linha"><span>Observação</span><strong>${p.obs}</strong></div>`:''}
  <div class="linha"><span>Valor total</span><strong>${fmt(p.valor)}</strong></div>
  <div class="linha"><span>Já pago</span><strong style="color:#00a896">${fmt(p.pago)} (${pct}%)</strong></div>
  <div class="linha"><span>Falta receber</span><strong style="color:${restante(p)>0?'#e63946':'#00a896'}">${fmt(restante(p))}</strong></div>
  <div class="barra"><i style="width:${pct}%;background:#00a896"></i></div></div>`;
 const proximo={
  'Novo':'<button class="btn laranja" style="margin-top:16px" onclick="mudarStatusPedido(\'Pendente\')">Mudar para Pendente</button>',
  'Pendente':'<button class="btn roxo" style="margin-top:16px" onclick="mudarStatusPedido(\'Separado\')">Separar pedido</button>',
  'Separado':'<button class="btn verde" style="margin-top:16px" onclick="entregarPedido()">Entregar ao cliente</button>',
  'Entregue':'<button class="btn cinza" style="margin-top:16px" disabled>Pedido finalizado</button>'
 }[p.status];
 const anterior=STATUS_PEDIDO[etapa-2];
 acoesPedido.innerHTML=proximo+(anterior&&p.status!=='Entregue'
  ?`<button class="btn cinza" onclick="mudarStatusPedido('${anterior}')">Voltar para ${anterior}</button>`:'');
 mensagens.innerHTML=p.chat.map(m=>`<div class="msg ${m.de}">${m.texto}<small>${m.hora}</small></div>`).join('');
 mensagens.scrollTop=mensagens.scrollHeight;
 renderPedidos();
}
function registrarNoChat(texto){pedidos[pedidoAberto].chat.push({de:'sistema',texto,hora:horaAgora()})}
function mudarStatusPedido(novo){
 const p=pedidos[pedidoAberto];
 p.status=novo;
 registrarNoChat('Status alterado para '+novo);
 if(novo==='Separado'){
  p.chat.push({de:'loja',texto:'Seu pedido já foi separado! Pode passar na loja pra retirar.',hora:horaAgora()});
  if(navigator.vibrate)navigator.vibrate([60,50,60]);
 }
 atualizarResumo();renderFichaPedido();
}
function abaterValor(){
 const p=pedidos[pedidoAberto],v=parseFloat(valorAbater.value);
 if(!v||v<=0)return alert('Digita o valor que o cliente pagou');
 if(v>restante(p))return alert('Esse valor passa do que falta, que é '+fmt(restante(p)));
 pedirSenha(`Abater ${fmt(v)} do pedido #${p.id}`,()=>{
  p.pago+=v;somarFaturamento(v);valorAbater.value='';
  registrarNoChat('Pagamento de '+fmt(v)+' recebido • falta '+fmt(restante(p)));
  if(restante(p)===0)registrarNoChat('Pedido quitado');
  historico.insertAdjacentHTML('afterbegin',`<div class="item"><div><strong>${p.peca}</strong><small>Abatimento pedido #${p.id} • ${p.cliente}</small></div><span class="positivo">+ ${fmt(v)}</span></div>`);
  renderFichaPedido();
 });
}
function atalhoAbater(v){valorAbater.value=v;abaterValor()}
function abaterTudo(){
 const falta=restante(pedidos[pedidoAberto]);
 if(falta<=0)return alert('Esse pedido já tá quitado');
 valorAbater.value=falta;abaterValor();
}
function entregarPedido(){
 const p=pedidos[pedidoAberto];
 if(restante(p)>0&&!confirm('Ainda falta '+fmt(restante(p))+'. Entregar mesmo assim?'))return;
 pedirSenha(`Entregar ${p.peca} para ${p.cliente}`,()=>{
  p.status='Entregue';vendas++;
  const cli=clientes.find(c=>c.nome===p.cliente);
  if(cli){cli.compras++;cli.gasto+=p.valor;cli.ultima='Hoje';renderClientes()}
  registrarNoChat('Pedido entregue ao cliente');atualizarResumo();renderFichaPedido();
 });
}
function excluirPedido(){
 if(!confirm('Excluir o pedido #'+pedidos[pedidoAberto].id+'?'))return;
 pedidos.splice(pedidoAberto,1);renderPedidos();abrir('telaPedidos');
}
function enviarMensagem(){
 const texto=textoChat.value.trim();if(!texto)return;
 pedidos[pedidoAberto].chat.push({de:'loja',texto,hora:horaAgora()});
 textoChat.value='';renderFichaPedido();
 setTimeout(()=>{
  const r=['Beleza, obrigado!','Combinado, passo aí então.','Perfeito, qualquer coisa me avisa.','Show, valeu!'];
  if(!pedidos[pedidoAberto])return;
  pedidos[pedidoAberto].chat.push({de:'cliente',texto:r[Math.floor(Math.random()*r.length)],hora:horaAgora()});
  if(document.getElementById('telaPedido').classList.contains('ativa'))renderFichaPedido();
 },1600);
}
function respostaPronta(texto){textoChat.value=texto;enviarMensagem()}
function whatsPedido(){
 const p=pedidos[pedidoAberto],cli=clientes.find(c=>c.nome===p.cliente);
 const fone=cli?cli.fone.replace(/\D/g,''):'';
 const texto=encodeURIComponent(`Oi ${p.cliente}, aqui é da CONECTE + sobre seu pedido da ${p.peca}. Status: ${p.status}. Falta ${fmt(restante(p))}.`);
 window.open('https://wa.me/55'+fone+'?text='+texto);
}