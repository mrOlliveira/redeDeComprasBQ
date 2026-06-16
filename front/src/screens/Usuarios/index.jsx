import React, { useEffect, useState } from 'react';
import { usuarioService } from '../../services/usuariosServices';
import { lojaService } from '../../services/lojaServices';

export default function Usuarios() {
  const [aba, setAba] = useState('usuarios'); // 'usuarios' | 'armarios'

  const [usuarios, setUsuarios] = useState([]);
  const [armarios, setArmarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);

  const [busca, setBusca] = useState('');
  const [editando, setEditando] = useState(null); // usuário em edição (objeto) ou null

  const carregarDados = async () => {
    try {
      setLoading(true);
      const [listaUsuarios, listaArmarios] = await Promise.all([
        usuarioService.buscarTodos(),
        lojaService.buscarTodos(),
      ]);
      setUsuarios(listaUsuarios);
      setArmarios(listaArmarios);
    } catch (err) {
      setErro('Não foi possível carregar os dados. Verifique se o servidor está rodando.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  // --- AÇÕES DE USUÁRIO ---
  const salvarEdicao = async (e) => {
    e.preventDefault();
    try {
      await usuarioService.atualizar(editando.id, {
        nome: editando.nome,
        email: editando.email,
        admin: editando.admin,
      });
      setUsuarios((lista) =>
        lista.map((u) => (u.id === editando.id ? { ...u, ...editando } : u))
      );
      setEditando(null);
    } catch (err) {
      alert('Erro ao salvar as alterações.');
    }
  };

  const excluirUsuario = async (usuario) => {
    if (!window.confirm(`Excluir o usuário "${usuario.nome}"?`)) return;
    try {
      await usuarioService.excluir(usuario.id);
      setUsuarios((lista) => lista.filter((u) => u.id !== usuario.id));
    } catch (err) {
      alert('Erro ao excluir o usuário.');
    }
  };

  // --- AÇÕES DE ARMÁRIO ---
  const liberarArmario = async (armario) => {
    if (!window.confirm(`Liberar o armário ${armario.posicao}?`)) return;
    try {
      await lojaService.atualizarStatus(armario.id, 0);
      setArmarios((lista) =>
        lista.map((a) => (a.id === armario.id ? { ...a, status: 0, preco: 100 } : a))
      );
    } catch (err) {
      alert('Erro ao atualizar o armário.');
    }
  };

  const usuariosFiltrados = usuarios.filter(
    (u) =>
      u.nome?.toLowerCase().includes(busca.toLowerCase()) ||
      u.email?.toLowerCase().includes(busca.toLowerCase())
  );

  const armariosComprados = armarios.filter((a) => a.status === 1);

  if (loading)
    return <div className="text-slate-300 text-center py-16">Carregando dados...</div>;
  if (erro)
    return <div className="text-rose-400 text-center py-16">{erro}</div>;

  return (
    <div className="max-w-6xl mx-auto text-white font-sans">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold m-0">Gerenciar Usuários</h2>
          <p className="text-sm text-[#8fa0dd] mt-1">
            Administre os cadastros e acompanhe os armários comprados.
          </p>
        </div>

        {/* Abas */}
        <div className="flex gap-2 bg-[#1c243d] p-1.5 rounded-lg self-start">
          <button
            onClick={() => setAba('usuarios')}
            className={`px-4 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer ${
              aba === 'usuarios'
                ? 'bg-cyan-400 text-[#111524]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Usuários ({usuarios.length})
          </button>
          <button
            onClick={() => setAba('armarios')}
            className={`px-4 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer ${
              aba === 'armarios'
                ? 'bg-cyan-400 text-[#111524]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Armários comprados ({armariosComprados.length})
          </button>
        </div>
      </div>

      {/* === ABA USUÁRIOS === */}
      {aba === 'usuarios' && (
        <>
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome ou e-mail..."
            className="w-full mb-6 px-4 py-3 rounded-lg bg-[#1c243d] border border-white/10 text-white text-sm outline-none focus:border-cyan-400/60 transition-colors"
          />

          {usuariosFiltrados.length === 0 ? (
            <p className="text-center text-[#8fa0dd] py-12">Nenhum usuário encontrado.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {usuariosFiltrados.map((u) => (
                <div
                  key={u.id}
                  className="bg-[#1c243d] border border-white/5 rounded-xl p-5 flex flex-col gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center font-bold text-[#0b0f19] text-lg shrink-0">
                      {u.nome?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <div className="min-w-0">
                      <h3 className="m-0 text-base font-semibold truncate">{u.nome}</h3>
                      <p className="m-0 text-xs text-[#8fa0dd] truncate">{u.email}</p>
                    </div>
                  </div>

                  <span
                    className={`self-start text-[11px] font-bold px-2.5 py-1 rounded-full ${
                      u.admin
                        ? 'bg-cyan-500/15 text-cyan-300'
                        : 'bg-emerald-500/15 text-emerald-300'
                    }`}
                  >
                    {u.admin ? 'Administrador' : 'Aluno'}
                  </span>

                  <div className="flex gap-2 mt-auto">
                    <button
                      onClick={() => setEditando({ ...u })}
                      className="flex-1 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium transition-colors cursor-pointer"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => excluirUsuario(u)}
                      className="flex-1 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300 text-sm font-medium transition-colors cursor-pointer"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* === ABA ARMÁRIOS COMPRADOS === */}
      {aba === 'armarios' && (
        <>
          {armariosComprados.length === 0 ? (
            <p className="text-center text-[#8fa0dd] py-12">
              Nenhum armário comprado no momento.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {armariosComprados.map((a) => (
                <div
                  key={a.id}
                  className="bg-[#1c243d] border border-rose-500/20 rounded-xl p-4 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold">{a.posicao}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300">
                      Comprado
                    </span>
                  </div>
                  <p className="m-0 text-xs text-[#8fa0dd]">{a.nomeCorredor}</p>
                  <button
                    onClick={() => liberarArmario(a)}
                    className="mt-auto py-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-300 text-xs font-medium transition-colors cursor-pointer"
                  >
                    Liberar
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* === MODAL DE EDIÇÃO === */}
      {editando && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setEditando(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={salvarEdicao}
            className="bg-[#1c243d] border border-white/10 rounded-2xl p-6 w-full max-w-md flex flex-col gap-5 shadow-2xl"
          >
            <h3 className="m-0 text-lg font-bold border-b border-white/5 pb-3">
              Editar Usuário
            </h3>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-slate-300">Nome</label>
              <input
                type="text"
                value={editando.nome}
                onChange={(e) => setEditando({ ...editando, nome: e.target.value })}
                className="px-3 py-2.5 rounded-lg bg-[#121829] border border-white/10 text-white text-sm outline-none focus:border-cyan-400/60"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-slate-300">E-mail</label>
              <input
                type="email"
                value={editando.email}
                onChange={(e) => setEditando({ ...editando, email: e.target.value })}
                className="px-3 py-2.5 rounded-lg bg-[#121829] border border-white/10 text-white text-sm outline-none focus:border-cyan-400/60"
                required
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={!!editando.admin}
                onChange={(e) => setEditando({ ...editando, admin: e.target.checked })}
                className="w-4 h-4 cursor-pointer"
              />
              Conceder permissão de administrador
            </label>

            <div className="flex gap-3 mt-2">
              <button
                type="button"
                onClick={() => setEditando(null)}
                className="flex-1 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-lg bg-cyan-400 hover:brightness-110 text-[#111524] text-sm font-bold transition-all cursor-pointer"
              >
                Salvar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
