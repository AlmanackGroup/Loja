/* CLIENTES */
function iniciais(nome){return nome.split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase()}
function renderClientes(){
 const busca=(buscaCliente.value||'').toLowerCase();
 const ordenados=[...clientes].sort((a,b)=>ordemCliente==='ranking'?b.gasto-a.gasto:a.nome.localeCompare(b.nome));
 const maior=ordenados[0]?ordenados[0].gasto||1:1;
 totalClientes.textContent=clientes.length;
 totalComprasClientes.textContent=fmt(clientes.reduce((s,c)=>s+c.gasto,0));
 filtrosClientes.innerHTML=`
  <button class="filtro rosa ${ordemCliente==='ranking'?'ativo':''}" onclick="ordemCliente='ranking';renderClientes()">Ranking</button>
  <button class="filtro rosa ${ordemCliente==='nome'?'ativo':''}" onclick="ordemCliente='nome';renderClientes()">Nome A-Z</button>`;
 if(ordenados[0]&&ordenados[0].gasto>0){
  const top=ordenados[0];
  destaqueCliente.innerHTML=`<div class="top-cliente">
   <div class="avatar-grande">${iniciais(top.nome)}</div>
   <div><small>🏆 Cliente que mais comprou</small><strong>${top.nome}</strong>
   <small>${top.compras} compras • ${fmt(top.gasto)}</small></div></div>`;
 }else destaqueCliente.innerHTML='';
 const lista=ordenados.filter(c=>c.nome.toLowerCase().includes(busca));
 listaClientes.innerHTML=lista.length?lista.map(c=>{
  const pos=ordenados.indexOf(c)+1;
  const medalha=pos===1?'ouro':pos===2?'prata':pos===3?'bronze':'';
  const cor=cores[clientes.indexOf(c)%cores.length];
  return `<div class="item" onclick="abrirCliente('${c.nome.replace(/'/g,"\\'")}')">
   <div class="posicao ${medalha}">${pos}</div>
   <div class="avatar-cli" style="background:${cor}">${iniciais(c.nome)}</div>
   <div style="flex:1;min-width:0"><strong>${c.nome}</strong>
   <small>${c.compras} compras • última: ${c.ultima}</small>
   <div class="barra"><i style="width:${c.gasto/maior*100}%;background:${cor}"></i></div></div>
   <div class="cli-dados"><strong>${fmt(c.gasto)}</strong><small>total gasto</small></div>
  </div>`;
 }).join(''):'<p style="text-align:center;color:#6b7280;margin-top:30px">Nenhum cliente encontrado</p>';
}
function abrirCliente(nome){
 clienteAberto=clientes.find(c=>c.nome===nome);
 const c=clienteAberto;if(!c)return;
 const cor=cores[clientes.indexOf(c)%cores.length];
 const pedidosCli=pedidos.filter(p=>p.cliente===c.nome);
 const emAberto=pedidosCli.reduce((s,p)=>s+restante(p),0);
 fichaCliente.innerHTML=`
  <div class="top-cliente" style="background:${cor}">
   <div class="avatar-grande" style="color:${cor}">${iniciais(c.nome)}</div>
   <div><small>Cliente Conecte +</small><strong>${c.nome}</strong>
   <small>Última compra: ${c.ultima}</small></div></div>
  <div class="resumo">
   <div><small>Compras</small><strong>${c.compras}</strong></div>
   <div><small>Total gasto</small><strong>${fmt(c.gasto)}</strong></div>
   <div><small>Ticket médio</small><strong>${fmt(c.compras?c.gasto/c.compras:0)}</strong></div>
   <div><small>Em aberto</small><strong style="color:${emAberto?'#e63946':'#00a896'}">${fmt(emAberto)}</strong></div>
  </div>
  <div class="folha">
   ${c.fone?`<div class="linha"><span>WhatsApp</span><strong>${c.fone}</strong></div>`:''}
   ${c.email?`<div class="linha"><span>E-mail</span><strong>${c.email}</strong></div>`:''}
   ${c.aparelho?`<div class="linha"><span>Aparelho</span><strong>${c.aparelho}</strong></div>`:''}
   ${c.obs?`<div class="linha"><span>Observação</span><strong>${c.obs}</strong></div>`:''}
   <div class="linha"><span>Pedidos</span><strong>${pedidosCli.length}</strong></div>
  </div>
  <h3 style="margin-top:22px">Pedidos desse cliente</h3>
  ${pedidosCli.length?pedidosCli.map(p=>`
   <div class="pedido-card" onclick="abrirPedido(${p.id})">
    <div class="pedido-topo"><div><strong>#${p.id} • ${p.produto}</strong>
    <small>${p.data}</small></div>${tagStatus(p.status)}</div>
    <div class="pedido-valores">
     <div>Valor<strong>${fmt(p.valor)}</strong></div>
     <div>Pago<strong>${fmt(p.pago)}</strong></div>
     <div>Falta<strong style="color:${restante(p)?'#e63946':'#00a896'}">${fmt(restante(p))}</strong></div>
    </div></div>`).join('')
   :'<p style="text-align:center;color:#6b7280;margin-top:16px">Esse cliente ainda não tem pedidos</p>'}`;
 btnWhatsCliente.onclick=()=>{
  const fone=c.fone?c.fone.replace(/\D/g,''):'';
  const texto=encodeURIComponent('Olá '+c.nome.split(' ')[0]+', aqui é da CONECTE +.');
  window.open('https://wa.me/'+(fone?'55'+fone:'')+'?text='+texto,'_blank');
 };
 abrir('telaCliente');
}
function abrirCadastroCliente(){
 cliNome.value=cliFone.value=cliEmail.value=cliAparelho.value=cliObs.value='';
 avatarPreview.textContent='?';
 abrir('telaCadastroCliente');
}
function salvarCliente(){
 const nome=cliNome.value.trim();
 if(!nome)return alert('Digita o nome do cliente');
 if(clientes.some(c=>c.nome.toLowerCase()===nome.toLowerCase()))return alert('Esse cliente já existe');
 clientes.push({nome,fone:cliFone.value.trim(),email:cliEmail.value.trim(),
  aparelho:cliAparelho.value.trim(),obs:cliObs.value.trim(),
  compras:0,gasto:0,ultima:'Nunca'});
 renderClientes();renderSelects();abrirCliente(nome);
}
function registrarCompraCliente(){
 if(!clienteAberto)return;
 abrir('telaVenda');
 vendaCliente.value=clienteAberto.nome;
}
function excluirCliente(){
 if(!clienteAberto)return;
 if(!confirm('Excluir '+clienteAberto.nome+'?'))return;
 clientes=clientes.filter(c=>c!==clienteAberto);
 clienteAberto=null;
 renderClientes();renderSelects();abrir('telaClientes');
}