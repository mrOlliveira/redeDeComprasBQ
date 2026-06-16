const API_URL = 'http://localhost:3000/cadastros';

export const usuarioService = {
  // Lista todos os cadastros do db.json
  buscarTodos: async () => {
    try {
      const response = await fetch(API_URL);
      return await response.json();
    } catch (error) {
      console.error('Falha ao buscar usuários:', error);
      return [];
    }
  },

  // Atualiza um usuário existente (nome, email, admin...)
  atualizar: async (id, dados) => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });
    if (!response.ok) throw new Error('Erro ao atualizar usuário');
    return await response.json();
  },

  // Exclui um usuário pelo id
  excluir: async (id) => {
    const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Erro ao excluir usuário');
    return true;
  },
};
