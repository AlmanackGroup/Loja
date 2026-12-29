/* MENU INFERIOR */
const ABA_DA_TELA={
 telaVenda:'telaVenda',telaComprovante:'telaVenda',
 telaEstoque:'telaEstoque',telaCadastroPeca:'telaEstoque',
 telaContagemEstoque:'telaEstoque',telaListaEstoque:'telaEstoque',
 telaPedidoFornecedor:'telaEstoque',telaNotaFornecedor:'telaEstoque',
 telaPedidos:'telaPedidos',telaCadastroPedido:'telaPedidos',telaPedido:'telaPedidos',
 telaClientes:'telaClientes',telaCadastroCliente:'telaClientes',telaCliente:'telaClientes',
 telaTrocas:'telaTrocas',telaCadastroTroca:'telaTrocas'
};
function marcarMenu(aba){
 document.querySelectorAll('.menu-item').forEach(b=>
  b.classList.toggle('ativo',b.dataset.aba===aba));
}
function irPara(aba){
 if(aba==='inicio'){fechar();return}
 if(aba==='telaTrocas'){abrirTrocas();return}
 abrir(aba);
}
function abrir(id){
 document.querySelectorAll('.tela').forEach(t=>t.classList.remove('ativa'));
 document.getElementById(id).classList.add('ativa');
 marcarMenu(ABA_DA_TELA[id]||'inicio');
}
function fechar(){
 document.querySelectorAll('.tela').forEach(t=>t.classList.remove('ativa'));
 marcarMenu('inicio');
 atualizarBadgeAgenda();
}
function alternarSaldo(){
 visivel=!visivel;
 if(visivel)campo.value=valorReal;
 else{valorReal=campo.value;campo.value='••••••'}
 atualizarMeta();
}
function somarFaturamento(v){
 valorReal=num(faturamento()+v);
 if(visivel)campo.value=valorReal;
 atualizarMeta();
}
function atualizarMeta(){
 const fat=faturamento();
 const pct=metaMes>0?Math.min(100,fat/metaMes*100):0;
 metaTexto.textContent='Meta do mês: '+fmt(metaMes);
 metaPct.textContent=pct.toFixed(0)+'%';
 metaBarra.style.width=pct+'%';
 metaFalta.textContent=fat>=metaMes
  ?'Meta batida! Passou '+fmt(fat-metaMes)
  :'Falta '+fmt(metaMes-fat)+' pra bater a meta • toca pra mudar';
}
function definirMeta(){
 const valor=prompt('Qual é a meta de faturamento do mês?',metaMes);
 if(valor===null)return;
 const nova=parseFloat(String(valor).replace(/\./g,'').replace(',','.'));
 if(!nova||nova<=0)return alert('Digita um valor válido pra meta');
 metaMes=nova;atualizarMeta();
}
function atualizarResumo(){
 qtdVendas.textContent=vendas+' vendas no mês';
 qtdPedidos.textContent=pedidos.filter(p=>p.status!=='Entregue').length+' pedidos abertos';
 vendasHoje.textContent=fmt(hoje);
 totalEstoque.textContent=pecas.reduce((s,p)=>s+p.qtd,0)+' peças';
 atualizarMeta();atualizarBadgeAgenda();
}
function renderSelects(){
 vendaPeca.innerHTML=pecas.map((p,i)=>`<option value="${i}">${p.nome} • ${fmt(p.preco)}</option>`).join('');
 vendaCliente.innerHTML=clientes.map(c=>`<option>${c.nome}</option>`).join('');
 pedCliente.innerHTML=clientes.map(c=>`<option>${c.nome}</option>`).join('');
 atualizarTotal();
}
function atualizarTotal(){
 const p=pecas[vendaPeca.value];if(!p)return;
 const qtd=parseInt(vendaQtd.value)||1;
 precoUnit.textContent=fmt(p.preco);
 estoqueDisp.textContent=p.qtd+' peça(s)';
 vendaTotal.textContent=fmt(p.preco*qtd);
}
function finalizarVenda(){
 const p=pecas[vendaPeca.value],qtd=parseInt(vendaQtd.value)||1;
 if(qtd>p.qtd)return alert('Só tem '+p.qtd+' dessa peça no estoque');
 pedirSenha(`Vender ${qtd}x ${p.nome} por ${fmt(p.preco*qtd)}`,()=>{
  p.qtd-=qtd;vendas++;hoje+=p.preco*qtd;somarFaturamento(p.preco*qtd);
  const cli=clientes.find(c=>c.nome===vendaCliente.value);
  if(cli){cli.compras++;cli.gasto+=p.preco*qtd;cli.ultima='Hoje'}
  ultimaVenda={
   peca:p.nome,categoria:p.categoria,qtd,unitario:p.preco,
   total:p.preco*qtd,cliente:vendaCliente.value,
   pagamento:vendaPagamento.value,
   data:new Date().toLocaleDateString('pt-BR'),hora:horaAgora()
  };
  vendasHistorico.push({
   dia:new Date().toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}),
   peca:p.nome,categoria:p.categoria,valor:p.preco*qtd,
   lucro:(p.preco-p.custo)*qtd,qtd
  });
  caixaLancamentos.unshift({
   descricao:'Venda '+p.nome,tipo:'entrada',valor:p.preco*qtd,hora:horaAgora()
  });
  historico.insertAdjacentHTML('afterbegin',`<div class="item"><div><strong>${p.nome}</strong><small>Hoje • ${vendaPagamento.value}</small></div><span class="positivo">+ ${fmt(p.preco*qtd)}</span></div>`);
  compTitulo.textContent=qtd+'x '+p.nome;
  compValor.textContent=fmt(p.preco*qtd);
  compDetalhes.innerHTML=`
   <div class="linha"><span>Cliente</span><strong>${vendaCliente.value}</strong></div>
   <div class="linha"><span>Valor unitário</span><strong>${fmt(p.preco)}</strong></div>
   <div class="linha"><span>Pagamento</span><strong>${vendaPagamento.value}</strong></div>
   <div class="linha"><span>Data e horário</span><strong>${ultimaVenda.data} às ${ultimaVenda.hora}</strong></div>`;
  renderEstoque();renderClientes();atualizarResumo();abrir('telaComprovante');
 });
}
/* COMPROVANTE DE VENDA */
function gerarImagemComprovante(){
 const v=ultimaVenda;
 const canvas=document.createElement('canvas');
 canvas.width=760;canvas.height=980;
 const c=canvas.getContext('2d');
 c.fillStyle='#eef0f7';c.fillRect(0,0,760,980);
 c.fillStyle='#fff';c.fillRect(40,40,680,900);
 c.fillStyle='#4361ee';c.fillRect(40,40,680,130);
 c.fillStyle='#fff';c.textAlign='center';
 c.font='bold italic 52px Arial';c.fillText('CONECTE +',380,105);
 c.font='22px Arial';c.fillText('Peças e acessórios para celular • Mirassol/SP',380,145);
 c.fillStyle='#00a896';c.beginPath();c.arc(380,255,46,0,Math.PI*2);c.fill();
 c.fillStyle='#fff';c.font='bold 54px Arial';c.fillText('✓',380,274);
 c.fillStyle='#1a1a2e';c.font='bold 30px Arial';
 c.fillText('Comprovante de venda',380,355);
 c.font='24px Arial';c.fillStyle='#6b7280';
 c.fillText(v.qtd+'x '+v.peca,380,395);
 c.fillStyle='#1a1a2e';c.font='bold 62px Arial';
 c.fillText(fmt(v.total),380,475);
 const linhas=[
  ['Cliente',v.cliente],
  ['Produto',v.peca],
  ['Quantidade',String(v.qtd)],
  ['Valor unitário',fmt(v.unitario)],
  ['Pagamento',v.pagamento],
  ['Data',v.data+' às '+v.hora]
 ];
 let y=545;
 linhas.forEach(([rot,val])=>{
  c.strokeStyle='#eef0f7';c.lineWidth=2;
  c.beginPath();c.moveTo(90,y+22);c.lineTo(670,y+22);c.stroke();
  c.textAlign='left';c.fillStyle='#6b7280';c.font='23px Arial';
  c.fillText(rot,90,y);
  c.textAlign='right';c.fillStyle='#1a1a2e';c.font='bold 23px Arial';
  let texto=val;
  while(c.measureText(texto).width>330&&texto.length>3)texto=texto.slice(0,-1);
  if(texto!==val)texto=texto.slice(0,-1)+'…';
  c.fillText(texto,670,y);
  y+=58;
 });
 c.textAlign='center';c.fillStyle='#6b7280';c.font='21px Arial';
 c.fillText('Obrigado pela compra!',380,915);
 return canvas;
}
function compartilharComprovante(){
 if(!ultimaVenda)return alert('Faz uma venda primeiro');
 compartilharImagem(gerarImagemComprovante(),'comprovante-conecte.png','Comprovante CONECTE +');
}
function whatsComprovante(){
 if(!ultimaVenda)return alert('Faz uma venda primeiro');
 const v=ultimaVenda,cli=clientes.find(c=>c.nome===v.cliente);
 const fone=cli?cli.fone.replace(/\D/g,''):'';
 const texto=encodeURIComponent(
  `Oi ${v.cliente}, aqui é da CONECTE +.\nComprovante de venda: ${v.qtd}x ${v.peca}\nTotal: ${fmt(v.total)} no ${v.pagamento}\n${v.data} às ${v.hora}\nObrigado pela compra!`);
 window.open('https://wa.me/55'+fone+'?text='+texto);
}
/* CAIXA DO DIA */
function abrirCaixa(){renderCaixa();abrir('telaCaixa')}
function renderCaixa(){
 const entradas=caixaLancamentos.filter(l=>l.tipo==='entrada').reduce((s,l)=>s+l.valor,0);
 const saidas=caixaLancamentos.filter(l=>l.tipo==='saida').reduce((s,l)=>s+l.valor,0);
 caixaEntradas.textContent=fmt(entradas);
 caixaSaidas.textContent=fmt(saidas);
 caixaSaldo.textContent=fmt(entradas-saidas);
 caixaSaldo.style.color=entradas-saidas>=0?'#00a896':'#e63946';
 listaCaixa.innerHTML=caixaLancamentos.length?caixaLancamentos.map((l,i)=>`
  <div class="item" onclick="excluirLancamento(${i})">
   <div><strong>${l.descricao}</strong><small>Hoje às ${l.hora} • toca pra excluir</small></div>
   <span class="${l.tipo==='entrada'?'positivo':'negativo'}">${l.tipo==='entrada'?'+':'−'} ${fmt(l.valor)}</span>
  </div>`).join('')
  :'<p style="text-align:center;color:#6b7280;margin-top:30px">Nenhum lançamento hoje</p>';
}
function lancarCaixa(tipo){
 const descricao=caixaDescricao.value.trim();
 const valor=parseFloat(caixaValor.value)||0;
 if(!descricao)return alert('Digita a descrição do lançamento');
 if(valor<=0)return alert('Digita o valor do lançamento');
 caixaLancamentos.unshift({descricao,tipo,valor,hora:horaAgora()});
 caixaDescricao.value=caixaValor.value='';
 renderCaixa();
}
function excluirLancamento(i){
 if(!confirm('Excluir o lançamento "'+caixaLancamentos[i].descricao+'"?'))return;
 caixaLancamentos.splice(i,1);renderCaixa();
}
/* RELATÓRIO */
function abrirRelatorio(){
 abrir('telaRelatorio');
 requestAnimationFrame(()=>renderRelatorio());
}
function renderRelatorio(){
 relFaturamento.textContent=fmt(vendasHistorico.reduce((s,v)=>s+v.valor,0));
 relLucro.textContent=fmt(vendasHistorico.reduce((s,v)=>s+v.lucro,0));
 relVendas.textContent=vendasHistorico.length;
 desenharGraficoVendas();
 const categorias=[...new Set(vendasHistorico.map(v=>v.categoria))]
  .map(cat=>({cat,lucro:vendasHistorico.filter(v=>v.categoria===cat).reduce((s,v)=>s+v.lucro,0)}))
  .sort((a,b)=>b.lucro-a.lucro);
 const maior=categorias[0]?categorias[0].lucro:1;
 relCategorias.innerHTML=categorias.map((x,n)=>`
  <div class="rel-barra">
   <small><span>${x.cat}</span><span>${fmt(x.lucro)}</span></small>
   <div class="barra"><i style="width:${x.lucro/maior*100}%;background:${cores[n%cores.length]}"></i></div>
  </div>`).join('');
 const top=[...new Set(vendasHistorico.map(v=>v.peca))]
  .map(nome=>({
   nome,
   qtd:vendasHistorico.filter(v=>v.peca===nome).reduce((s,v)=>s+v.qtd,0),
   valor:vendasHistorico.filter(v=>v.peca===nome).reduce((s,v)=>s+v.valor,0)
  }))
  .sort((a,b)=>b.qtd-a.qtd||b.valor-a.valor).slice(0,5);
 relTopPecas.innerHTML=top.map((x,n)=>`
  <div class="item">
   <div class="item-info"><div class="posicao ${n===0?'ouro':n===1?'prata':n===2?'bronze':''}">${n+1}</div>
   <div><strong>${x.nome}</strong><small>${x.qtd} vendida(s)</small></div></div>
   <span class="positivo">${fmt(x.valor)}</span>
  </div>`).join('');
}
function desenharGraficoVendas(){
 const canvas=document.getElementById('graficoVendas');
 if(!canvas)return;
 const dias=[...new Set(vendasHistorico.map(v=>v.dia))];
 const porDia=dias.map(dia=>({
  dia,
  valor:vendasHistorico.filter(v=>v.dia===dia).reduce((s,v)=>s+v.valor,0),
  lucro:vendasHistorico.filter(v=>v.dia===dia).reduce((s,v)=>s+v.lucro,0)
 }));
 const largura=canvas.clientWidth||340,altura=220;
 const escala=window.devicePixelRatio||1;
 canvas.width=largura*escala;canvas.height=altura*escala;
 const c=canvas.getContext('2d');
 c.scale(escala,escala);
 c.clearRect(0,0,largura,altura);
 const topo=34,base=altura-34,esquerda=8,direita=largura-8;
 const maximo=Math.max(...porDia.map(d=>d.valor),1)*1.18;
 const passo=(direita-esquerda)/porDia.length;
 const larguraBarra=Math.min(38,passo*0.55);
 c.strokeStyle='#e5e7eb';c.lineWidth=1;
 for(let i=0;i<=3;i++){
  const y=topo+(base-topo)*i/3;
  c.beginPath();c.moveTo(esquerda,y);c.lineTo(direita,y);c.stroke();
 }
 porDia.forEach((d,n)=>{
  const x=esquerda+passo*n+(passo-larguraBarra)/2;
  const h=(base-topo)*d.valor/maximo;
  const grad=c.createLinearGradient(0,base-h,0,base);
  grad.addColorStop(0,'#4cc9f0');grad.addColorStop(1,'#4361ee');
  c.fillStyle=grad;
  c.beginPath();
  if(c.roundRect)c.roundRect(x,base-h,larguraBarra,h,[7,7,0,0]);
  else c.rect(x,base-h,larguraBarra,h);
  c.fill();
  c.fillStyle='#1a1a2e';c.font='bold 10px Arial';c.textAlign='center';
  c.fillText(Math.round(d.valor),x+larguraBarra/2,base-h-7);
  c.fillStyle='#6b7280';c.font='11px Arial';
  c.fillText(d.dia,x+larguraBarra/2,base+20);
 });
 c.strokeStyle='#00a896';c.lineWidth=3;c.lineJoin='round';
 c.beginPath();
 porDia.forEach((d,n)=>{
  const x=esquerda+passo*n+passo/2;
  const y=base-(base-topo)*d.lucro/maximo;
  n===0?c.moveTo(x,y):c.lineTo(x,y);
 });
 c.stroke();
 porDia.forEach((d,n)=>{
  const x=esquerda+passo*n+passo/2;
  const y=base-(base-topo)*d.lucro/maximo;
  c.fillStyle='#fff';c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fill();
  c.strokeStyle='#00a896';c.lineWidth=3;c.stroke();
 });
 c.textAlign='left';c.font='bold 11px Arial';
 c.fillStyle='#4361ee';c.fillRect(esquerda,4,12,12);
 c.fillStyle='#374151';c.fillText('Faturamento',esquerda+17,14);
 c.fillStyle='#00a896';c.fillRect(esquerda+112,4,12,12);
 c.fillStyle='#374151';c.fillText('Lucro',esquerda+129,14);
}
/* CALCULADORA DE TAXA */
function abrirCalculadora(){calcularTaxa();abrir('telaCalculadora')}
function taxaPadrao(){
 const tipo=calcTipo.value,parcelas=parseInt(calcParcelas.value)||1;
 if(tipo==='debito')return taxasMaquininha.debito;
 if(tipo==='credito'||parcelas===1)return taxasMaquininha.credito;
 return taxasMaquininha.parcelado+(parcelas-2)*taxasMaquininha.porParcela;
}
function calcularTaxa(){
 const valor=parseFloat(calcValor.value)||0;
 const parcelas=calcTipo.value==='parcelado'?(parseInt(calcParcelas.value)||1):1;
 calcParcelas.disabled=calcTipo.value!=='parcelado';
 const digitada=parseFloat(String(calcTaxa.value).replace(',','.'));
 const taxa=isNaN(digitada)?taxaPadrao():digitada;
 calcTaxa.placeholder='Padrão: '+taxaPadrao().toFixed(2).replace('.',',')+'%';
 const desconto=valor*taxa/100;
 const liquido=valor-desconto;
 const cobrar=taxa<100?valor/(1-taxa/100):valor;
 calcTaxaTxt.textContent=taxa.toFixed(2).replace('.',',')+'%';
 calcDesconto.textContent='− '+fmt(desconto);
 calcLiquido.textContent=fmt(liquido);
 calcParcela.textContent=parcelas>1?parcelas+'x de '+fmt(valor/parcelas):fmt(valor);
 calcCobrar.textContent=fmt(cobrar);
 calcCobrarParcela.textContent=parcelas>1
  ?parcelas+'x de '+fmt(cobrar/parcelas)+' pro cliente'
  :'à vista pro cliente';
}
/* TROCAS E DEVOLUÇÕES */
const DESTINO_TROCA={estoque:'Voltou pro estoque',fornecedor:'Foi pro fornecedor',perda:'Perda'};
function abrirTrocas(){renderTrocas();abrir('telaTrocas')}
function renderTrocas(){
 trocaTotal.textContent=trocas.length;
 trocaPendentes.textContent=trocas.filter(t=>t.status==='Pendente').length;
 trocaResolvidas.textContent=trocas.filter(t=>t.status==='Resolvida').length;
 filtrosTrocas.innerHTML=['Todas','Pendente','Resolvida']
  .map(f=>`<button class="filtro ${filtroTroca===f?'ativo':''}" onclick="filtroTroca='${f}';renderTrocas()">${f}</button>`).join('');
 const busca=(buscaTroca.value||'').toLowerCase();
 const lista=trocas.map((t,i)=>({t,i})).filter(({t})=>
  (filtroTroca==='Todas'||t.status===filtroTroca)&&
  (t.cliente.toLowerCase().includes(busca)||t.peca.toLowerCase().includes(busca)));
 listaTrocas.innerHTML=lista.length?lista.map(({t,i})=>`
  <div class="pedido-card" onclick="alternarTroca(${i})">
   <div class="pedido-topo"><div><strong>${t.peca}</strong>
   <small>${t.cliente} • ${t.data}</small></div>
   <span class="tag ${t.status==='Pendente'?'laranja':'verde'}">${t.status}</span></div>
   <div class="pedido-valores">
    <span>Motivo<strong>${t.motivo}</strong></span>
    <span>Destino<strong>${DESTINO_TROCA[t.destino]}</strong></span>
    <span>Devolvido<strong style="color:${t.valor>0?'#e63946':'#00a896'}">${fmt(t.valor)}</strong></span>
   </div>
   ${t.obs?`<small style="display:block;margin-top:10px">${t.obs}</small>`:''}
   <small style="display:block;margin-top:10px">Toca pra marcar como ${t.status==='Pendente'?'resolvida':'pendente'}</small>
  </div>`).join('')
  :'<p style="text-align:center;color:#6b7280;margin-top:30px">Nenhuma troca encontrada</p>';
 atualizarBadgeAgenda();
}
function abrirCadastroTroca(){
 trocaCliente.innerHTML=clientes.map(c=>`<option>${c.nome}</option>`).join('');
 trocaPeca.innerHTML=pecas.map((p,i)=>`<option value="${i}">${p.nome}</option>`).join('');
 trocaValor.value=trocaObs.value='';
 abrir('telaCadastroTroca');
}
function salvarTroca(){
 const p=pecas[trocaPeca.value];if(!p)return;
 const valor=parseFloat(trocaValor.value)||0;
 pedirSenha(`Registrar troca de ${p.nome} de ${trocaCliente.value}`,()=>{
  trocas.unshift({
   cliente:trocaCliente.value,peca:p.nome,motivo:trocaMotivo.value,
   destino:trocaDestino.value,valor,obs:trocaObs.value.trim(),
   data:new Date().toLocaleDateString('pt-BR'),
   status:trocaDestino.value==='fornecedor'?'Pendente':'Resolvida'
  });
  if(trocaDestino.value==='estoque'){p.qtd++;renderEstoque()}
  if(valor>0){
   hoje=Math.max(0,hoje-valor);somarFaturamento(-valor);
   caixaLancamentos.unshift({
    descricao:'Devolução '+p.nome,tipo:'saida',valor,hora:horaAgora()
   });
  }
  atualizarResumo();abrirTrocas();
 });
}
function alternarTroca(i){
 trocas[i].status=trocas[i].status==='Pendente'?'Resolvida':'Pendente';
 renderTrocas();
}
/* AGENDA DO DIA */
function dataDoPedido(texto){
 if(!texto)return null;
 const[d,m,a]=texto.split('/').map(Number);
 return d&&m&&a?new Date(a,m-1,d):null;
}
function montarAgenda(){
 const hojeData=new Date();hojeData.setHours(0,0,0,0);
 const itens=[];
 pedidos.forEach((p,i)=>{
  if(p.status==='Entregue')return;
  const previsao=dataDoPedido(p.previsao);
  if(p.status==='Separado')
   itens.push({grupo:'Pra retirar',cor:'#4361ee',acao:`abrirPedido(${i})`,
    titulo:'Pedido #'+p.id+' separado pra retirar',
    detalhe:p.cliente+' • '+p.peca+(restante(p)>0?' • falta '+fmt(restante(p)):' • quitado')});
  else if(previsao&&previsao<hojeData)
   itens.push({grupo:'Atrasados',cor:'#e63946',acao:`abrirPedido(${i})`,
    titulo:'Pedido #'+p.id+' com previsão vencida',
    detalhe:p.cliente+' • '+p.peca+' • previsão era '+p.previsao});
  else if(previsao&&previsao.getTime()===hojeData.getTime())
   itens.push({grupo:'Hoje',cor:'#ff6b35',acao:`abrirPedido(${i})`,
    titulo:'Pedido #'+p.id+' com previsão pra hoje',
    detalhe:p.cliente+' • '+p.peca});
  else if(p.status==='Novo')
   itens.push({grupo:'Hoje',cor:'#7209b7',acao:`abrirPedido(${i})`,
    titulo:'Pedido #'+p.id+' novo, sem mexer',
    detalhe:p.cliente+' • '+p.peca});
 });
 trocas.forEach(t=>{
  if(t.status==='Pendente')
   itens.push({grupo:'Hoje',cor:'#f72585',acao:'abrirTrocas()',
    titulo:'Troca aguardando fornecedor',
    detalhe:t.cliente+' • '+t.peca+' • '+t.motivo});
 });
 return itens;
}
function atualizarBadgeAgenda(){
 const total=montarAgenda().length;
 agendaBadge.textContent=total;
 agendaBadge.classList.toggle('visivel',total>0);
}
function abrirAgenda(){
 const itens=montarAgenda();
 agendaTotal.textContent=itens.length;
 agendaRetirar.textContent=itens.filter(i=>i.grupo==='Pra retirar').length;
 agendaAtrasados.textContent=itens.filter(i=>i.grupo==='Atrasados').length;
 listaAgenda.innerHTML=itens.length
  ?['Atrasados','Pra retirar','Hoje'].map(grupo=>{
    const doGrupo=itens.filter(i=>i.grupo===grupo);
    if(!doGrupo.length)return'';
    return`<p class="agenda-grupo">${grupo}</p>`+doGrupo.map(i=>`
     <div class="item" onclick="${i.acao}">
      <div class="item-info"><span class="agenda-ponto" style="background:${i.cor}"></span>
      <div><strong>${i.titulo}</strong><small>${i.detalhe}</small></div></div>
      <span style="color:#9ca3af;font-size:20px">›</span>
     </div>`).join('');
   }).join('')
  :'<div class="folha centro"><div class="check">✓</div><strong>Tudo em dia por aqui</strong><small style="display:block;margin-top:6px">Nenhuma pendência pra hoje</small></div>';
 abrir('telaAgenda');
}
function pedirSenha(resumo,acao){
 acaoPendente=acao;resumoSenha.textContent=resumo;
 senha.value='';erro.textContent='';
 modalSenha.classList.add('ativa');setTimeout(()=>senha.focus(),100);
}
function confirmarSenha(){
 if(senha.value!==SENHA){erro.textContent='Senha incorreta';senha.value='';return}
 fecharSenha();if(acaoPendente)acaoPendente();acaoPendente=null;
}
function fecharSenha(){modalSenha.classList.remove('ativa')}