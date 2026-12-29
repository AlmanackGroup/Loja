/* LOGIN */
const USUARIO_FIXO='guilherme';
const SENHA_LOGIN='668010';
function verSenhaLogin(){
 loginSenha.type=loginSenha.type==='password'?'text':'password';
}
function validarLogin(){
 const usuario=loginUsuario.value.trim().toLowerCase();
 if(!usuario)return loginErro.textContent='Digita o usuário';
 if(usuario!==USUARIO_FIXO||loginSenha.value!==SENHA_LOGIN)
  return loginErro.textContent='Usuário ou senha incorretos';
 loginErro.textContent='';
 document.getElementById('login').classList.add('sumiu');
}
function entrarBio(){
 loginErro.textContent='Biometria ainda não ativada nesse aparelho, entra com usuário e senha';
}
function sair(){
 fechar();
 document.getElementById('login').classList.remove('sumiu');
 loginUsuario.value='';loginSenha.value='';loginErro.textContent='';
}
/* INICIALIZAÇÃO */
renderEstoque();renderPedidos();renderClientes();renderSelects();atualizarResumo();