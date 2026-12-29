/* ESTOQUE */
function renderEstoque(){
 const busca=(buscaPeca.value||'').toLowerCase();
 const lista=pecas.map((p,i)=>({p,i})).filter(x=>x.p.nome.toLowerCase().includes(busca)||x.p.categoria.toLowerCase().includes(busca));
 listaEstoque.innerHTML=lista.length?lista.map(({p,i})=>`
  <div class="item" onclick="editarPeca(${i})">
   <div class="item-info"><img class="foto-produto" src="${p.foto}">
   <div><strong>${p.nome}</strong><small>${p.categoria} • custo ${fmt(p.custo)}</small></div></div>
   <div class="cli-dados"><strong>${fmt(p.preco)}</strong>
   <small style="color:${p.qtd<=2?'#e63946':'#6b7280'}">${p.qtd} em estoque</small></div>
  </div>`).join(''):'<p style="text-align:center;color:#6b7280;margin-top:30px">Nenhuma peça encontrada</p>';
 atualizarResumo();
}
function abrirCadastroPeca(){
 editando=null;fotoAtual=null;
 tituloCadastro.textContent='Cadastrar peça';
 btnSalvarPeca.textContent='Salvar peça';
 btnExcluirPeca.style.display='none';
 novaPecaNome.value=novaPecaCusto.value=novaPecaPreco.value=novaPecaQtd.value='';
 mostrarFoto(null);calcularLucro();abrir('telaCadastroPeca');
}
function editarPeca(i){
 editando=i;const p=pecas[i];fotoAtual=p.foto;
 tituloCadastro.textContent='Editar peça';
 btnSalvarPeca.textContent='Salvar alterações';
 btnExcluirPeca.style.display='block';
 novaPecaNome.value=p.nome;novaPecaCategoria.value=p.categoria;
 novaPecaCusto.value=p.custo;novaPecaPreco.value=p.preco;novaPecaQtd.value=p.qtd;
 mostrarFoto(p.foto);calcularLucro();abrir('telaCadastroPeca');
}
function mostrarFoto(src){
 if(src){previewFoto.src=src;previewFoto.style.display='block';semFoto.style.display='none';fotoBotoes.style.display='none';btnTrocarFoto.style.display='block'}
 else{previewFoto.style.display='none';semFoto.style.display='flex';fotoBotoes.style.display='grid';btnTrocarFoto.style.display='none'}
}
function carregarFoto(input){
 const arquivo=input.files[0];if(!arquivo)return;
 const leitor=new FileReader();
 leitor.onload=e=>{fotoAtual=e.target.result;mostrarFoto(fotoAtual)};
 leitor.readAsDataURL(arquivo);input.value='';
}
function removerFoto(){fotoAtual=null;mostrarFoto(null)}
function calcularLucro(){
 const custo=parseFloat(novaPecaCusto.value)||0,preco=parseFloat(novaPecaPreco.value)||0;
 lucroPeca.textContent=fmt(preco-custo);
 lucroPeca.style.color=preco-custo>=0?'#00a896':'#e63946';
}
function salvarPeca(){
 const nome=novaPecaNome.value.trim();
 if(!nome)return alert('Digita o nome da peça');
 const dados={nome,categoria:novaPecaCategoria.value,
  custo:parseFloat(novaPecaCusto.value)||0,preco:parseFloat(novaPecaPreco.value)||0,
  qtd:parseInt(novaPecaQtd.value)||0,
  foto:fotoAtual||imgPeca('#4361ee','#7209b7',dTela)};
 if(editando===null)pecas.unshift(dados);else pecas[editando]=dados;
 renderEstoque();renderSelects();abrir('telaEstoque');
}
function excluirPeca(){
 if(!confirm('Excluir '+pecas[editando].nome+'?'))return;
 pecas.splice(editando,1);renderEstoque();renderSelects();abrir('telaEstoque');
}
/* CONTAGEM DE ESTOQUE */
function abrirContagemEstoque(){
 contProdutos.textContent=pecas.length;
 contPecas.textContent=pecas.reduce((s,p)=>s+p.qtd,0);
 contValor.textContent=fmt(pecas.reduce((s,p)=>s+p.custo*p.qtd,0));
 historicoFornecedor.innerHTML=historicoForn.length?historicoForn.map((h,i)=>`
  <div class="item" onclick="verDanfe(${i})"><div><strong>${h.empresa}</strong>
  <small>${h.data} • ${h.itens.length} item(ns)</small></div>
  <span class="positivo">${fmt(h.total)}</span></div>`).join('')
  :'<p style="text-align:center;color:#6b7280;margin-top:20px">Nenhum pedido enviado ainda</p>';
 abrir('telaContagemEstoque');
}
function abrirListaEstoque(){
 contagemQtd={};pecas.forEach((p,i)=>contagemQtd[i]=p.qtd);
 buscaLista.value='';
 renderListaEstoque();abrir('telaListaEstoque');
}
function fecharListaEstoque(){
 const tela=document.getElementById('telaListaEstoque');
 tela.classList.remove('cheia');
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 abrirContagemEstoque();
}
function alternarTelaCheiaLista(){
 const tela=document.getElementById('telaListaEstoque');
 if(tela.classList.contains('cheia')){
  tela.classList.remove('cheia');
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 }else{
  tela.classList.add('cheia');
  if(tela.requestFullscreen)tela.requestFullscreen().catch(()=>{});
 }
}
document.addEventListener('fullscreenchange',()=>{
 if(!document.fullscreenElement){
  const lista=document.getElementById('telaListaEstoque');
  if(lista)lista.classList.remove('cheia');
  const danfe=document.getElementById('telaNotaFornecedor');
  if(danfe)danfe.classList.remove('cheia');
 }
});
function renderListaEstoque(){
 const busca=(buscaLista.value||'').toLowerCase();
 const ordenadas=pecas.map((p,i)=>({p,i})).sort((a,b)=>b.p.custo*contagemQtd[b.i]-a.p.custo*contagemQtd[a.i]);
 const totalGeral=ordenadas.reduce((s,x)=>s+x.p.custo*contagemQtd[x.i],0)||1;
 let acumulado=0;
 const linhas=ordenadas.map(x=>{
  const total=x.p.custo*contagemQtd[x.i];
  acumulado+=total;
  const pctAcum=acumulado/totalGeral*100;
  const grupo=pctAcum<=80?'A':pctAcum<=95?'B':'C';
  return {...x,total,pct:total/totalGeral*100,grupo};
 }).filter(x=>x.p.nome.toLowerCase().includes(busca));
 listaResumo.textContent=linhas.length+' produto(s) • '+linhas.reduce((s,x)=>s+contagemQtd[x.i],0)+' peças • '+fmt(linhas.reduce((s,x)=>s+x.total,0));
 listaPlanilha.innerHTML=`
 <div class="planilha-wrap" id="planilhaEstoque">
  <div class="planilha-titulo"><span>CONTAGEM DE ESTOQUE</span><span>CONECTE +</span></div>
  <div class="planilha-scroll"><table class="planilha">
   <thead><tr><th>Produto</th><th>Categoria</th><th class="num">Qtd</th>
   <th class="num">Custo un.</th><th class="num">Total</th><th class="num">%</th><th>Grupo</th></tr></thead>
   <tbody>${linhas.map(x=>`<tr>
    <td class="produto">${x.p.nome}</td><td>${x.p.categoria}</td>
    <td class="num"><input class="qtd" type="number" min="0" value="${contagemQtd[x.i]}" onchange="contagemQtd[${x.i}]=parseInt(this.value)||0;renderListaEstoque()"></td>
    <td class="num">${fmt(x.p.custo)}</td><td class="num"><strong>${fmt(x.total)}</strong></td>
    <td class="num">${x.pct.toFixed(1).replace('.',',')}%</td>
    <td><span class="grupo ${x.grupo}">${x.grupo}</span></td></tr>`).join('')}</tbody>
   <tfoot><tr><td colspan="2">TOTAL</td>
    <td class="num">${linhas.reduce((s,x)=>s+contagemQtd[x.i],0)}</td><td></td>
    <td class="num">${fmt(linhas.reduce((s,x)=>s+x.total,0))}</td><td></td><td></td></tr></tfoot>
  </table></div></div>`;
}
function salvarContagem(){
 pedirSenha('Salvar a contagem de estoque',()=>{
  pecas.forEach((p,i)=>p.qtd=contagemQtd[i]);
  renderEstoque();atualizarResumo();alert('Contagem salva');
  fecharListaEstoque();
 });
}
function imprimirNota(id){
 const el=document.getElementById(id);if(!el)return;
 el.classList.add('para-imprimir');window.print();
 setTimeout(()=>el.classList.remove('para-imprimir'),500);
}
function gerarImagemLista(){
 const ordenadas=pecas.map((p,i)=>({p,i})).sort((a,b)=>b.p.custo*contagemQtd[b.i]-a.p.custo*contagemQtd[a.i]);
 const totalGeral=ordenadas.reduce((s,x)=>s+x.p.custo*contagemQtd[x.i],0)||1;
 let acumulado=0;
 const linhas=ordenadas.map(x=>{
  const total=x.p.custo*contagemQtd[x.i];
  acumulado+=total;
  const pctAcum=acumulado/totalGeral*100;
  return {...x,total,pct:total/totalGeral*100,grupo:pctAcum<=80?'A':pctAcum<=95?'B':'C'};
 });
 const largura=1080,alturaLinha=44,topo=150,rodape=64;
 const altura=topo+linhas.length*alturaLinha+rodape;
 const canvas=document.createElement('canvas');
 canvas.width=largura;canvas.height=altura;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#ffffff';ctx.fillRect(0,0,largura,altura);
 ctx.fillStyle='#d96c00';ctx.fillRect(0,0,largura,78);
 ctx.fillStyle='#ffffff';ctx.font='bold 30px Arial';ctx.textAlign='left';
 ctx.fillText('CONTAGEM DE ESTOQUE',28,50);
 ctx.textAlign='right';ctx.fillText('CONECTE +',largura-28,50);
 ctx.fillStyle='#f3f4f6';ctx.fillRect(0,78,largura,72);
 ctx.fillStyle='#374151';ctx.font='bold 21px Arial';ctx.textAlign='left';
 ctx.fillText('Produto',28,122);
 ctx.textAlign='right';
 ctx.fillText('Qtd',640,122);
 ctx.fillText('Custo un.',790,122);
 ctx.fillText('Total',950,122);
 ctx.fillText('Grupo',1045,122);
 linhas.forEach((x,n)=>{
  const y=topo+n*alturaLinha;
  if(n%2===1){ctx.fillStyle='#fafbfc';ctx.fillRect(0,y,largura,alturaLinha)}
  ctx.strokeStyle='#e3e7ef';ctx.beginPath();ctx.moveTo(0,y+alturaLinha);ctx.lineTo(largura,y+alturaLinha);ctx.stroke();
  ctx.fillStyle='#1a1a2e';ctx.font='bold 21px Arial';ctx.textAlign='left';
  let nome=x.p.nome;
  while(ctx.measureText(nome).width>560&&nome.length>3)nome=nome.slice(0,-1);
  if(nome!==x.p.nome)nome=nome.slice(0,-1)+'…';
  ctx.fillText(nome,28,y+29);
  ctx.font='21px Arial';ctx.textAlign='right';
  ctx.fillText(String(contagemQtd[x.i]),640,y+29);
  ctx.fillText(fmt(x.p.custo),790,y+29);
  ctx.font='bold 21px Arial';
  ctx.fillText(fmt(x.total),950,y+29);
  ctx.fillStyle=x.grupo==='A'?'#00a896':x.grupo==='B'?'#ff6b35':'#9ca3af';
  ctx.beginPath();ctx.arc(1022,y+22,16,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffffff';ctx.font='bold 19px Arial';ctx.textAlign='center';
  ctx.fillText(x.grupo,1022,y+29);
 });
 const yTotal=topo+linhas.length*alturaLinha;
 ctx.fillStyle='#1a1a2e';ctx.fillRect(0,yTotal,largura,rodape);
 ctx.fillStyle='#ffffff';ctx.font='bold 24px Arial';ctx.textAlign='left';
 ctx.fillText('TOTAL',28,yTotal+41);
 ctx.textAlign='right';
 ctx.fillText(String(linhas.reduce((s,x)=>s+contagemQtd[x.i],0)),640,yTotal+41);
 ctx.fillText(fmt(linhas.reduce((s,x)=>s+x.total,0)),950,yTotal+41);
 return canvas;
}
async function compartilharImagem(canvas,nomeArquivo,titulo){
 canvas.toBlob(async blob=>{
  const arquivo=new File([blob],nomeArquivo,{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[arquivo]})){
   try{await navigator.share({files:[arquivo],title:titulo})}catch(e){}
  }else{
   const a=document.createElement('a');
   a.href=URL.createObjectURL(blob);
   a.download=nomeArquivo;
   a.click();
   URL.revokeObjectURL(a.href);
   alert('Seu aparelho não compartilha imagem direto, baixei a imagem pra você enviar');
  }
 },'image/png');
}
function compartilharLista(){
 compartilharImagem(gerarImagemLista(),'lista-contagem-conecte.png','Lista de contagem CONECTE +');
}
/* PEDIDO PRA FORNECEDOR */
function abrirPedidoFornecedor(){
 pedidoForn={};buscaFornecedor.value='';
 renderPedidoFornecedor();abrir('telaPedidoFornecedor');
}
function renderPedidoFornecedor(){
 const busca=(buscaFornecedor.value||'').toLowerCase();
 const lista=pecas.map((p,i)=>({p,i})).filter(x=>x.p.nome.toLowerCase().includes(busca));
 listaFornecedor.innerHTML=lista.map(({p,i})=>`
  <div class="item"><div class="item-info"><img class="foto-produto" src="${p.foto}">
   <div><strong>${p.nome}</strong><small>Estoque: ${p.qtd} • custo ${fmt(p.custo)}</small></div></div>
   <div class="qtd-pedido">
    <button class="menos" onclick="mudarQtdForn(${i},-1)">−</button>
    <input type="number" min="0" value="${pedidoForn[i]||0}" onchange="pedidoForn[${i}]=parseInt(this.value)||0;renderPedidoFornecedor()">
    <button class="mais" onclick="mudarQtdForn(${i},1)">+</button>
   </div></div>`).join('');
 const escolhidos=Object.entries(pedidoForn).filter(([,q])=>q>0);
 fornItens.textContent=escolhidos.length;
 fornQtd.textContent=escolhidos.reduce((s,[,q])=>s+q,0);
 fornTotal.textContent=fmt(escolhidos.reduce((s,[i,q])=>s+pecas[i].custo*q,0));
}
function mudarQtdForn(i,delta){
 pedidoForn[i]=Math.max(0,(pedidoForn[i]||0)+delta);
 renderPedidoFornecedor();
}
function enviarPedidoFornecedor(){
 const escolhidos=Object.entries(pedidoForn).filter(([,q])=>q>0);
 if(!escolhidos.length)return alert('Escolhe pelo menos uma peça');
 const empresa=empresaFornecedor.value==='Outra empresa'
  ?(empresaOutra.value.trim()||'Outra empresa'):empresaFornecedor.value;
 ultimoPedidoForn={
  empresa,data:new Date().toLocaleDateString('pt-BR'),
  numero:String(Math.floor(100000+Math.random()*900000)),
  chave:Array.from({length:11},()=>String(Math.floor(1000+Math.random()*9000))).join(' '),
  protocolo:String(Math.floor(100000000000000+Math.random()*900000000000000)),
  itens:escolhidos.map(([i,q])=>({nome:pecas[i].nome,categoria:pecas[i].categoria,qtd:q,custo:pecas[i].custo})),
  total:escolhidos.reduce((s,[i,q])=>s+pecas[i].custo*q,0)
 };
 historicoForn.unshift(ultimoPedidoForn);
 renderDanfe(ultimoPedidoForn);abrir('telaNotaFornecedor');
}
function verDanfe(i){ultimoPedidoForn=historicoForn[i];renderDanfe(ultimoPedidoForn);abrir('telaNotaFornecedor')}
function fecharDanfe(){
 const tela=document.getElementById('telaNotaFornecedor');
 tela.classList.remove('cheia');
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 abrirContagemEstoque();
}
function alternarTelaCheiaDanfe(){
 const tela=document.getElementById('telaNotaFornecedor');
 if(tela.classList.contains('cheia')){
  tela.classList.remove('cheia');
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 }else{
  tela.classList.add('cheia');
  tela.scrollTop=0;
  if(tela.requestFullscreen)tela.requestFullscreen().catch(()=>{});
 }
}
function renderDanfe(ped){
 if(!ped.chave)ped.chave=Array.from({length:11},()=>String(Math.floor(1000+Math.random()*9000))).join(' ');
 if(!ped.protocolo)ped.protocolo=String(Math.floor(100000000000000+Math.random()*900000000000000));
 const barras=Array.from({length:90},()=>`<i class="${Math.random()>.5?'claro':''}" style="width:${1+Math.floor(Math.random()*4)}px"></i>`).join('');
 danfePedido.innerHTML=`
 <table><tr>
  <td style="width:38%"><span class="rot">Identificação do emitente</span>
   <span class="val" style="font-size:18px">CONECTE +</span><br>
   Peças e acessórios para celular<br>
   Mirassol/SP<br>
   Fone: (17) 99999-9999</td>
  <td style="width:24%" class="centro">
   <div class="titulo">DANFE</div>
   <div class="subtitulo">Documento Auxiliar da<br>Nota Fiscal Eletrônica</div>
   <div style="margin-top:8px">0 - Entrada &nbsp; <b style="border:1px solid #000;padding:1px 7px">1</b> - Saída</div>
   <div style="margin-top:8px"><b>Nº ${ped.numero.padStart(9,'0')}</b><br>Série 1<br>Folha 1/1</div></td>
  <td><span class="rot">Controle do fisco</span>
   <div class="barras">${barras}</div>
   <span class="rot" style="margin-top:8px">Chave de acesso</span>
   <span class="chave">${ped.chave}</span><br>
   <span style="font-size:10px">Consulta de autenticidade no portal nacional da NF-e<br>www.nfe.fazenda.gov.br/portal ou no site da Sefaz autorizadora</span></td>
 </tr></table>
 <table><tr>
  <td style="width:55%"><span class="rot">Natureza da operação</span><span class="val">VENDA DE MERCADORIA / PEDIDO DE COMPRA</span></td>
  <td><span class="rot">Protocolo de autorização de uso</span><span class="val">${ped.protocolo} ${ped.data} ${horaAgora()}</span></td>
 </tr><tr>
  <td><span class="rot">Inscrição estadual</span><span class="val">ISENTO</span></td>
  <td><span class="rot">Inscrição estadual do subst. tributário</span><span class="val"></span></td>
  <td><span class="rot">CNPJ</span><span class="val">00.000.000/0001-00</span></td>
 </tr></table>
 <div class="secao">Destinatário / Remetente</div>
 <table><tr>
  <td style="width:45%"><span class="rot">Nome / Razão social</span><span class="val">${ped.empresa}</span></td>
  <td><span class="rot">CNPJ / CPF</span><span class="val"></span></td>
  <td><span class="rot">Data da emissão</span><span class="val">${ped.data}</span></td>
 </tr><tr>
  <td><span class="rot">Endereço</span></td>
  <td><span class="rot">Bairro / Distrito</span></td>
  <td><span class="rot">CEP</span></td>
  <td><span class="rot">Data da saída/entrada</span><span class="val">${ped.data}</span></td>
 </tr><tr>
  <td><span class="rot">Município</span></td>
  <td><span class="rot">Fone / Fax</span></td>
  <td><span class="rot">UF</span><span class="val">SP</span></td>
  <td><span class="rot">Inscrição estadual</span></td>
  <td><span class="rot">Hora da saída</span><span class="val">${horaAgora()}</span></td>
 </tr></table>
 <div class="secao">Cálculo do imposto</div>
 <table><tr>
  <td><span class="rot">Base de cálculo do ICMS</span><span class="val dir" style="display:block">${fmt(ped.total)}</span></td>
  <td><span class="rot">Valor do ICMS</span><span class="val dir" style="display:block">R$ 0,00</span></td>
  <td><span class="rot">Base de cálculo do ICMS ST</span><span class="val dir" style="display:block">R$ 0,00</span></td>
  <td><span class="rot">Valor do ICMS ST</span><span class="val dir" style="display:block">R$ 0,00</span></td>
  <td><span class="rot">Valor total dos produtos</span><span class="val dir" style="display:block">${fmt(ped.total)}</span></td>
 </tr><tr>
  <td><span class="rot">Valor do frete</span><span class="val dir" style="display:block">R$ 0,00</span></td>
  <td><span class="rot">Valor do seguro</span><span class="val dir" style="display:block">R$ 0,00</span></td>
  <td><span class="rot">Desconto</span><span class="val dir" style="display:block">R$ 0,00</span></td>
  <td><span class="rot">Outras despesas acessórias</span><span class="val dir" style="display:block">R$ 0,00</span></td>
  <td><span class="rot">Valor do IPI</span><span class="val dir" style="display:block">R$ 0,00</span></td>
  <td><span class="rot">Valor total da nota</span><span class="val dir" style="display:block">${fmt(ped.total)}</span></td>
 </tr></table>
 <div class="secao">Transportador / Volumes transportados</div>
 <table><tr>
  <td style="width:40%"><span class="rot">Razão social</span></td>
  <td><span class="rot">Frete por conta</span><span class="val">9 - Sem frete</span></td>
  <td><span class="rot">Código ANTT</span></td>
  <td><span class="rot">Placa do veículo</span></td>
  <td><span class="rot">UF</span></td>
  <td><span class="rot">CNPJ / CPF</span></td>
 </tr><tr>
  <td><span class="rot">Endereço</span></td>
  <td><span class="rot">Município</span></td>
  <td><span class="rot">UF</span></td>
  <td><span class="rot">Inscrição estadual</span></td>
  <td><span class="rot">Quantidade</span><span class="val">${ped.itens.reduce((s,it)=>s+it.qtd,0)}</span></td>
  <td><span class="rot">Espécie</span><span class="val">PEÇAS</span></td>
  <td><span class="rot">Peso bruto</span></td>
  <td><span class="rot">Peso líquido</span></td>
 </tr></table>
 <div class="secao">Dados dos produtos / Serviços</div>
 <table>
  <thead><tr>
   <th>Código</th><th>Descrição do produto / serviço</th><th>NCM/SH</th><th>CST</th><th>CFOP</th><th>UN</th>
   <th class="dir">Qtd</th><th class="dir">Valor unitário</th><th class="dir">Valor total</th>
   <th class="dir">BC ICMS</th><th class="dir">Valor ICMS</th><th class="dir">Alíq. ICMS</th>
  </tr></thead>
  <tbody>${ped.itens.map((it,n)=>`<tr>
   <td>${String(n+1).padStart(4,'0')}</td>
   <td><b>${it.nome}</b><br><small>${it.categoria}</small></td>
   <td>8517.70.99</td><td>102</td><td>5102</td><td>UN</td>
   <td class="dir">${it.qtd}</td>
   <td class="dir">${fmt(it.custo)}</td>
   <td class="dir"><b>${fmt(it.custo*it.qtd)}</b></td>
   <td class="dir">${fmt(it.custo*it.qtd)}</td>
   <td class="dir">R$ 0,00</td>
   <td class="dir">0%</td>
  </tr>`).join('')}</tbody>
 </table>
 <div class="secao">Dados adicionais</div>
 <table><tr>
  <td style="width:65%"><span class="rot">Informações complementares</span>
   Pedido de compra gerado pelo sistema interno CONECTE +em ${ped.data} às ${horaAgora()}.<br>
   Fornecedor: ${ped.empresa}. Total de ${ped.itens.reduce((s,it)=>s+it.qtd,0)} peça(s).</td>
  <td><span class="rot">Reservado ao fisco</span></td>
 </tr></table>`;
}
/* DANFE EM PDF - MESMO DESENHO DA TELA */
function gerarCanvasDanfe(){
 const ped=ultimoPedidoForn;
 const L=1240,linha=42;
 const altura=1180+ped.itens.length*linha;
 const canvas=document.createElement('canvas');
 canvas.width=L;canvas.height=altura;
 const c=canvas.getContext('2d');
 c.fillStyle='#fff';c.fillRect(0,0,L,altura);
 c.strokeStyle='#000';c.fillStyle='#000';c.lineWidth=1.5;
 const caixa=(x,y,w,h,rot,val,dir)=>{
  c.strokeRect(x,y,w,h);
  c.textAlign='left';c.font='13px Arial';c.fillText(rot.toUpperCase(),x+8,y+19);
  if(val){c.font='bold 19px Arial';c.textAlign=dir?'right':'left';
   c.fillText(val,dir?x+w-8:x+8,y+h-12);c.textAlign='left'}
 };
 const secao=(y,texto)=>{
  c.fillStyle='#e8e8e8';c.fillRect(20,y,L-40,30);
  c.strokeRect(20,y,L-40,30);c.fillStyle='#000';
  c.font='bold 16px Arial';c.fillText(texto.toUpperCase(),28,y+21);
  return y+30;
 };
 let y=20;
 c.strokeRect(20,y,450,190);
 c.font='13px Arial';c.fillText('IDENTIFICAÇÃO DO EMITENTE',28,y+22);
 c.font='bold 34px Arial';c.fillText('CONECTE +',28,y+66);
 c.font='20px Arial';
 c.fillText('Peças e acessórios para celular',28,y+100);
 c.fillText('Mirassol/SP',28,y+130);
 c.fillText('Fone: (17) 99999-9999',28,y+160);
 c.strokeRect(470,y,290,190);
 c.textAlign='center';
 c.font='bold 30px Arial';c.fillText('DANFE',615,y+42);
 c.font='16px Arial';
 c.fillText('Documento Auxiliar da',615,y+68);
 c.fillText('Nota Fiscal Eletrônica',615,y+90);
 c.font='18px Arial';c.fillText('0 - Entrada    1 - Saída',615,y+124);
 c.strokeRect(604,y+104,28,28);c.font='bold 18px Arial';c.fillText('1',618,y+125);
 c.font='bold 20px Arial';c.fillText('Nº '+ped.numero.padStart(9,'0'),615,y+156);
 c.font='17px Arial';c.fillText('Série 1   Folha 1/1',615,y+180);
 c.textAlign='left';
 c.strokeRect(760,y,L-780,190);
 c.font='13px Arial';c.fillText('CONTROLE DO FISCO',768,y+22);
 let bx=768;
 while(bx<L-36){const w=2+Math.random()*6;if(Math.random()>.35)c.fillRect(bx,y+32,w,58);bx+=w+3}
 c.font='13px Arial';c.fillText('CHAVE DE ACESSO',768,y+116);
 c.font='20px monospace';c.fillText(ped.chave||'',768,y+144);
 c.font='14px Arial';
 c.fillText('Consulta de autenticidade no portal nacional da NF-e',768,y+168);
 c.fillText('www.nfe.fazenda.gov.br/portal',768,y+186);
 y+=190;
 caixa(20,y,660,62,'Natureza da operação','VENDA DE MERCADORIA / PEDIDO DE COMPRA');
 caixa(680,y,L-700,62,'Protocolo de autorização de uso',(ped.protocolo||'')+' '+ped.data+' '+horaAgora());
 y+=62;
 caixa(20,y,400,62,'Inscrição estadual','ISENTO');
 caixa(420,y,400,62,'Inscrição estadual do subst. tributário','');
 caixa(820,y,L-840,62,'CNPJ','00.000.000/0001-00');
 y+=62;
 y=secao(y+10,'Destinatário / Remetente');
 caixa(20,y,540,62,'Nome / Razão social',ped.empresa);
 caixa(560,y,340,62,'CNPJ / CPF','');
 caixa(900,y,L-920,62,'Data da emissão',ped.data);
 y+=62;
 caixa(20,y,540,62,'Endereço','');
 caixa(560,y,200,62,'Bairro / Distrito','');
 caixa(760,y,140,62,'CEP','');
 caixa(900,y,L-920,62,'Data da saída/entrada',ped.data);
 y+=62;
 caixa(20,y,300,62,'Município','');
 caixa(320,y,240,62,'Fone / Fax','');
 caixa(560,y,80,62,'UF','SP');
 caixa(640,y,260,62,'Inscrição estadual','');
 caixa(900,y,L-920,62,'Hora da saída',horaAgora());
 y+=62;
 y=secao(y+10,'Cálculo do imposto');
 const imp1=[['Base de cálculo do ICMS',fmt(ped.total)],['Valor do ICMS','R$ 0,00'],['Base de cálculo do ICMS ST','R$ 0,00'],['Valor do ICMS ST','R$ 0,00'],['Valor total dos produtos',fmt(ped.total)]];
 imp1.forEach((it,n)=>caixa(20+n*240,y,240,62,it[0],it[1],true));
 y+=62;
 const imp2=[['Valor do frete','R$ 0,00'],['Valor do seguro','R$ 0,00'],['Desconto','R$ 0,00'],['Outras despesas','R$ 0,00'],['Valor do IPI','R$ 0,00'],['Valor total da nota',fmt(ped.total)]];
 imp2.forEach((it,n)=>caixa(20+n*200,y,200,62,it[0],it[1],true));
 y+=62;
 y=secao(y+10,'Transportador / Volumes transportados');
 caixa(20,y,480,62,'Razão social','');
 caixa(500,y,220,62,'Frete por conta','9 - Sem frete');
 caixa(720,y,140,62,'Código ANTT','');
 caixa(860,y,160,62,'Placa do veículo','');
 caixa(1020,y,70,62,'UF','');
 caixa(1090,y,130,62,'CNPJ / CPF','');
 y+=62;
 caixa(20,y,300,62,'Endereço','');
 caixa(320,y,200,62,'Município','');
 caixa(520,y,70,62,'UF','');
 caixa(590,y,200,62,'Inscrição estadual','');
 caixa(790,y,120,62,'Quantidade',String(ped.itens.reduce((s,it)=>s+it.qtd,0)));
 caixa(910,y,110,62,'Espécie','PEÇAS');
 caixa(1020,y,100,62,'Peso bruto','');
 caixa(1120,y,100,62,'Peso líquido','');
 y+=62;
 y=secao(y+10,'Dados dos produtos / Serviços');
 const cols=[['Código',80],['Descrição do produto / serviço',360],['NCM/SH',110],['CST',60],['CFOP',70],['UN',50],['Qtd',60],['Valor unitário',120],['Valor total',120],['BC ICMS',90],['Valor ICMS',0]];
 let cx=20;
 c.fillStyle='#f2f2f2';c.fillRect(20,y,L-40,44);c.fillStyle='#000';
 cols.forEach(([nome,w],n)=>{
  const largura=n===cols.length-1?L-20-cx:w;
  c.strokeRect(cx,y,largura,44);
  c.font='bold 14px Arial';c.textAlign='center';
  c.fillText(nome,cx+largura/2,y+28);
  cx+=largura;
 });
 c.textAlign='left';y+=44;
 ped.itens.forEach((it,n)=>{
  const valores=[String(n+1).padStart(4,'0'),it.nome,'8517.70.99','102','5102','UN',String(it.qtd),fmt(it.custo),fmt(it.custo*it.qtd),fmt(it.custo*it.qtd),'R$ 0,00'];
  cx=20;
  valores.forEach((v,i)=>{
   const largura=i===valores.length-1?L-20-cx:cols[i][1];
   c.strokeRect(cx,y,largura,linha);
   c.font=(i===1||i===8?'bold ':'')+'16px Arial';
   c.textAlign=i>=6?'right':(i===1?'left':'center');
   let texto=v;
   while(c.measureText(texto).width>largura-12&&texto.length>3)texto=texto.slice(0,-1);
   if(texto!==v)texto=texto.slice(0,-1)+'…';
   c.fillText(texto,i>=6?cx+largura-6:(i===1?cx+6:cx+largura/2),y+27);
   cx+=largura;
  });
  c.textAlign='left';y+=linha;
 });
 y=secao(y+10,'Dados adicionais');
 c.strokeRect(20,y,780,110);
 c.font='13px Arial';c.fillText('INFORMAÇÕES COMPLEMENTARES',28,y+22);
 c.font='18px Arial';
 c.fillText('Pedido de compra gerado pelo sistema interno CONECTE +',28,y+54);
 c.fillText('em '+ped.data+' às '+horaAgora()+'. Fornecedor: '+ped.empresa+'.',28,y+82);
 c.strokeRect(800,y,L-820,110);
 c.font='13px Arial';c.fillText('RESERVADO AO FISCO',808,y+22);
 return canvas;
}
function canvasParaPdf(canvas){
 return new Promise(resolve=>{
  canvas.toBlob(async blob=>{
   const jpeg=new Uint8Array(await blob.arrayBuffer());
   const larguraPt=595,alturaPt=Math.round(595*canvas.height/canvas.width);
   const conteudo='q '+larguraPt+' 0 0 '+alturaPt+' 0 0 cm /Im1 Do Q';
   const objetos=[
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+larguraPt+' '+alturaPt+'] /Resources << /XObject << /Im1 4 0 R >> >> /Contents 5 0 R >>',
    null,
    '<< /Length '+conteudo.length+' >>\nstream\n'+conteudo+'\nendstream'
   ];
   const partes=[];let tamanho=0;
   const empurrar=dado=>{
    const bytes=typeof dado==='string'?new TextEncoder().encode(dado):dado;
    partes.push(bytes);tamanho+=bytes.length;
   };
   empurrar('%PDF-1.4\n');
   const posicoes=[];
   objetos.forEach((obj,i)=>{
    posicoes.push(tamanho);
    empurrar((i+1)+' 0 obj\n');
    if(i===3){
     empurrar('<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n');
     empurrar(jpeg);
     empurrar('\nendstream');
    }else empurrar(obj);
    empurrar('\nendobj\n');
   });
   const inicioXref=tamanho;
   empurrar('xref\n0 6\n0000000000 65535 f \n');
   posicoes.forEach(p=>empurrar(String(p).padStart(10,'0')+' 00000 n \n'));
   empurrar('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+inicioXref+'\n%%EOF');
   resolve(new Blob(partes,{type:'application/pdf'}));
  },'image/jpeg',0.92);
 });
}
async function compartilharDanfe(){
 if(!ultimoPedidoForn)return alert('Gera um pedido primeiro');
 const pdf=await canvasParaPdf(gerarCanvasDanfe());
 const nomeArquivo='danfe-pedido-'+ultimoPedidoForn.numero+'.pdf';
 const arquivo=new File([pdf],nomeArquivo,{type:'application/pdf'});
 if(navigator.canShare&&navigator.canShare({files:[arquivo]})){
  try{await navigator.share({files:[arquivo],title:'DANFE do pedido '+ultimoPedidoForn.numero})}catch(e){}
 }else{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(pdf);
  a.download=nomeArquivo;
  a.click();
  URL.revokeObjectURL(a.href);
  alert('Seu aparelho não compartilha PDF direto, baixei o PDF pra você enviar');
 }
}