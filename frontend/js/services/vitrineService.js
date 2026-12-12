const API = 'http://127.0.0.1:5000/api';

async function requisitar(caminho, metodo = 'GET', dados) {
  let resposta;
  try {
    resposta = await fetch(`${API}${caminho}`, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: dados === undefined ? undefined : JSON.stringify(dados)
    });
  } catch (erro) {
    console.warn('API inacessível, usando modo offline (localStorage).');
    return modoOffline(caminho, metodo, dados);
  }
  if (resposta.status === 204) return null;
  const resultado = await resposta.json();
  if (!resposta.ok) {
    throw new Error(resultado.erro || `Operação recusada: HTTP ${resposta.status}.`);
  }
  return resultado;
}

// Modo offline (GitHub Pages / Flask desligado): simula a API no localStorage.
const SEMENTES = {
  categorias: [{ id: 1, nome: 'Alimentação' }, { id: 2, nome: 'Artesanato' }, { id: 3, nome: 'Tecnologia' }],
  servicos: [
    { id: 1, nome: 'Maré Alta Artesanatos', categoria: 'Artesanato', bairro: 'Centro', precoBase: 35,
      telefone: '48991234567', descricao: 'Peças feitas à mão com argila local.' },
    { id: 2, nome: 'Garopaba Web Studio', categoria: 'Tecnologia', bairro: 'Ferrugem', precoBase: 150,
      telefone: '48998765432', descricao: 'Sites responsivos para o comércio local.' }
  ]
};

function modoOffline(caminho, metodo, dados) {
  const [, recurso, id] = caminho.split('/');
  const chave = `pw2_offline_${recurso}`;
  let lista = JSON.parse(localStorage.getItem(chave) || 'null') || SEMENTES[recurso] || [];
  if (metodo === 'GET') return lista;
  if (metodo === 'POST') {
    const novo = { id: Date.now(), ...dados };
    lista.push(novo);
    localStorage.setItem(chave, JSON.stringify(lista));
    return novo;
  }
  if (metodo === 'PUT') lista = lista.map(item => (String(item.id) === id ? { ...item, ...dados } : item));
  if (metodo === 'DELETE') lista = lista.filter(item => String(item.id) !== id);
  localStorage.setItem(chave, JSON.stringify(lista));
  return null;
}


export function obterServicos() {
  return requisitar('/servicos');
}

export function salvarServico(dados) {
  return requisitar('/servicos', 'POST', dados);
}

export function atualizarServico(id, dados) {
  return requisitar(`/servicos/${id}`, 'PUT', dados);
}

export function removerServico(id) {
  return requisitar(`/servicos/${id}`, 'DELETE');
}
