const SENHA='668010',campo=document.getElementById('saldo');
let visivel=true,valorReal=campo.value,acaoPendente=null,vendas=32,hoje=640;
let fotoAtual=null,editando=null,filtroPedido='Todos',filtroCategoria='Todas';
let ordemCliente='ranking',clienteAberto=null,pedidoAberto=null,filtroTroca='Todas';
let pedidoForn={},ultimoPedidoForn=null,historicoForn=[],contagemQtd={};
let metaMes=12000,ultimaVenda=null;
const taxasMaquininha={debito:1.99,credito:3.99,parcelado:5.99,porParcela:1.49};
let trocas=[
 {cliente:'João Pedro',peca:'Bateria iPhone XR',motivo:'Veio com defeito',destino:'fornecedor',valor:0,obs:'Bateria inchou em 2 dias, mandei pra TechParts',data:'28/12/2026',status:'Pendente'},
 {cliente:'Ana Paula',peca:'Tela Samsung A54',motivo:'Peça errada',destino:'estoque',valor:0,obs:'Era do A34, voltou lacrada',data:'26/12/2026',status:'Resolvida'}
];
let caixaLancamentos=[
 {descricao:'Venda Tela iPhone 11',tipo:'entrada',valor:349.90,hora:'09:42'},
 {descricao:'Venda Bateria Samsung A54',tipo:'entrada',valor:189.90,hora:'10:15'},
 {descricao:'Venda Conector de carga Moto G54',tipo:'entrada',valor:100.20,hora:'11:03'},
 {descricao:'Compra de peças fornecedor',tipo:'saida',valor:85,hora:'11:30'}
];
let vendasHistorico=[
 {dia:'23/12',peca:'Tela iPhone 11',categoria:'Tela',valor:349.90,lucro:139.90,qtd:1},
 {dia:'23/12',peca:'Bateria iPhone XR',categoria:'Bateria',valor:179.90,lucro:84.90,qtd:1},
 {dia:'24/12',peca:'Tela Samsung A54',categoria:'Tela',valor:289.90,lucro:114.90,qtd:1},
 {dia:'24/12',peca:'Conector de carga Moto G54',categoria:'Conector de carga',valor:89.90,lucro:47.90,qtd:1},
 {dia:'26/12',peca:'Câmera traseira iPhone 12',categoria:'Câmera',valor:429.90,lucro:149.90,qtd:1},
 {dia:'26/12',peca:'Tela iPhone 11',categoria:'Tela',valor:349.90,lucro:139.90,qtd:1},
 {dia:'27/12',peca:'Bateria Samsung A54',categoria:'Bateria',valor:189.90,lucro:79.90,qtd:1},
 {dia:'27/12',peca:'Tampa traseira Redmi Note 12',categoria:'Tampa traseira',valor:119.90,lucro:54.90,qtd:1},
 {dia:'28/12',peca:'Tela Samsung A54',categoria:'Tela',valor:579.80,lucro:229.80,qtd:2},
 {dia:'29/12',peca:'Tela iPhone 11',categoria:'Tela',valor:349.90,lucro:139.90,qtd:1},
 {dia:'29/12',peca:'Bateria Samsung A54',categoria:'Bateria',valor:189.90,lucro:79.90,qtd:1}
];
const cores=['#f72585','#4361ee','#00a896','#ff6b35','#7209b7','#e63946'];
const horaAgora=()=>new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
const fmt=n=>'R$ '+n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const num=n=>n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const faturamento=()=>parseFloat((visivel?campo.value:valorReal).replace(/\./g,'').replace(',','.'))||0;
const restante=p=>Math.max(0,p.valor-p.pago);
function imgPeca(c1,c2,d){
 const s='<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">'+d+'</g></svg>';
 return 'data:image/svg+xml;utf8,'+encodeURIComponent(s);
}
const dTela='<rect x="155" y="35" width="90" height="230" rx="14"/><path d="M185 245h30"/>';
const dBat='<rect x="110" y="105" width="165" height="90" rx="14"/><path d="M290 130v40M205 120l-28 38h34l-24 34"/>';
const dCon='<path d="M120 210h160"/><rect x="165" y="80" width="70" height="90" rx="10"/><path d="M185 80V50M215 80V50"/>';
const dCam='<circle cx="200" cy="150" r="62"/><circle cx="200" cy="150" r="30"/><circle cx="285" cy="85" r="12"/>';
const dTam='<rect x="150" y="35" width="100" height="230" rx="18"/><circle cx="180" cy="75" r="13"/><circle cx="180" cy="112" r="13"/>';
let pecas=[
 {nome:'Tela iPhone 11',categoria:'Tela',custo:210,preco:349.90,qtd:8,foto:imgPeca('#4361ee','#7209b7',dTela)},
 {nome:'Tela Samsung A54',categoria:'Tela',custo:175,preco:289.90,qtd:5,foto:imgPeca('#00a896','#4361ee',dTela)},
 {nome:'Bateria iPhone XR',categoria:'Bateria',custo:95,preco:179.90,qtd:12,foto:imgPeca('#ff6b35','#f72585',dBat)},
 {nome:'Bateria Samsung A54',categoria:'Bateria',custo:110,preco:189.90,qtd:3,foto:imgPeca('#f72585','#7209b7',dBat)},
 {nome:'Conector de carga Moto G54',categoria:'Conector de carga',custo:42,preco:89.90,qtd:15,foto:imgPeca('#7209b7','#4361ee',dCon)},
 {nome:'Câmera traseira iPhone 12',categoria:'Câmera',custo:280,preco:429.90,qtd:2,foto:imgPeca('#1a1a2e','#4361ee',dCam)},
 {nome:'Tampa traseira Redmi Note 12',categoria:'Tampa traseira',custo:65,preco:119.90,qtd:0,foto:imgPeca('#00a896','#7209b7',dTam)}
];
let clientes=[
 {nome:'Carlos Silva',fone:'(17) 99812-4432',email:'carlos@email.com',aparelho:'iPhone 12',obs:'Prefere peça original',compras:6,gasto:1849.40,ultima:'Hoje'},
 {nome:'Ana Paula',fone:'(17) 99745-8890',email:'ana@email.com',aparelho:'Galaxy A54',obs:'',compras:3,gasto:759.70,ultima:'Ontem'},
 {nome:'João Pedro',fone:'(17) 99630-1127',email:'',aparelho:'Galaxy A32',obs:'Paga no Pix',compras:2,gasto:319.80,ultima:'12/12'},
 {nome:'Mariana Costa',fone:'(17) 99521-7764',email:'mari@email.com',aparelho:'iPhone 11',obs:'',compras:8,gasto:2410,ultima:'Hoje'},
 {nome:'Roberto Alves',fone:'(17) 99408-3319',email:'',aparelho:'Moto G54',obs:'Cliente de revenda',compras:1,gasto:89.90,ultima:'05/12'}
];
let pedidos=[
 {id:1042,cliente:'Carlos Silva',peca:'Tela iPhone 12',categoria:'Tela',valor:399.90,pago:150,status:'Novo',previsao:'30/12/2026',obs:'Peça original',chat:[{de:'cliente',texto:'Oi, conseguiu encomendar minha tela?',hora:'09:12'},{de:'loja',texto:'Consegui sim, Carlos. Previsão dia 30.',hora:'09:20'},{de:'cliente',texto:'Beleza, te passei 150 de sinal no Pix.',hora:'09:24'}]},
 {id:1041,cliente:'Ana Paula',peca:'Bateria Moto G54',categoria:'Bateria',valor:149.90,pago:149.90,status:'Separado',previsao:'26/12/2026',obs:'',chat:[{de:'loja',texto:'Ana, seu pedido já foi separado! Pode passar quando quiser.',hora:'14:03'},{de:'cliente',texto:'Passo amanhã de manhã, obrigada!',hora:'14:15'}]},
 {id:1040,cliente:'João Pedro',peca:'Placa de carga A32',categoria:'Placa',valor:129.90,pago:0,status:'Pendente',previsao:'02/01/2027',obs:'Cliente sem pressa',chat:[{de:'cliente',texto:'Quando chegar me avisa?',hora:'18:40'}]},
 {id:1038,cliente:'Mariana Costa',peca:'Câmera traseira iPhone 11',categoria:'Câmera',valor:329.90,pago:329.90,status:'Entregue',previsao:'20/12/2026',obs:'',chat:[{de:'sistema',texto:'Pedido entregue e quitado',hora:'11:02'}]}
];