import { useState, useEffect } from 'react';
import './App.css';

const APP_ID = import.meta.env.VITE_BACK4APP_APP_ID || 'COLE_SEU_APPLICATION_ID_AQUI';
const REST_KEY = import.meta.env.VITE_BACK4APP_REST_KEY || 'COLE_SUA_REST_API_KEY_AQUI';
const BASE_URL = 'https://parseapi.back4app.com/classes/Tarefa';

const headers = {
  'X-Parse-Application-Id': APP_ID,
  'X-Parse-REST-API-Key': REST_KEY,
  'Content-Type': 'application/json',
};

export default function App() {
  const [tarefas, setTarefas] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [concluidas, setConcluidas] = useState({});

  // 1. Carregar tarefas do Back4App ao abrir a página (GET)
  useEffect(() => {
    async function carregarTarefas() {
      try {
        const resposta = await fetch(BASE_URL, {
          method: 'GET',
          headers,
        });
        const dados = await resposta.json();
        if (dados.results) {
          setTarefas(dados.results);
        }
      } catch (erro) {
        console.error('Erro ao buscar tarefas:', erro);
      } finally {
        setCarregando(false);
      }
    }

    carregarTarefas();
  }, []);

  // 2. Salvar nova tarefa no Back4App (POST)
  async function adicionarTarefa(e) {
    e.preventDefault();
    if (!titulo.trim()) return;

    try {
      const resposta = await fetch(BASE_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify({ titulo: titulo.trim() }),
      });
      const novaTarefaCriada = await resposta.json();

      const itemCompleto = {
        objectId: novaTarefaCriada.objectId,
        titulo: titulo.trim(),
      };

      setTarefas([...tarefas, itemCompleto]);
      setTitulo('');
    } catch (erro) {
      console.error('Erro ao adicionar tarefa:', erro);
    }
  }

  // 3. Excluir tarefa do Back4App (DELETE)
  async function excluirTarefa(objectId) {
    try {
      await fetch(`${BASE_URL}/${objectId}`, {
        method: 'DELETE',
        headers,
      });

      setTarefas(tarefas.filter((tarefa) => tarefa.objectId !== objectId));
      setConcluidas((prev) => {
        const copia = { ...prev };
        delete copia[objectId];
        return copia;
      });
    } catch (erro) {
      console.error('Erro ao excluir tarefa:', erro);
    }
  }

  function alternarConclusao(objectId) {
    setConcluidas((prev) => ({
      ...prev,
      [objectId]: !prev[objectId],
    }));
  }

  const totalConcluidas = tarefas.filter((t) => concluidas[t.objectId]).length;

  return (
    <div className="page">
      <div className="wrapper">
        {/* Cabeçalho sem Timer */}
        <header className="header">
          <div className="brand">
            <span className="brand-square" />
            <span className="brand-name">foco.</span>
          </div>

          <span className="badge-active">Checklist</span>
        </header>

        {/* Título + Contador */}
        <div className="section-header">
          <h1>Lista de tarefas</h1>
          <span className="counter">
            {totalConcluidas} de {tarefas.length}
          </span>
        </div>

        {/* Formulário de adição */}
        <form onSubmit={adicionarTarefa} className="input-row">
          <input
            type="text"
            placeholder="Adicionar tarefa..."
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
          />
          <button type="submit" className="btn-add">
            Adicionar
          </button>
        </form>

        {/* Estado carregando / vazio / lista */}
        {carregando ? (
          <div className="empty-box">a carregar tarefas...</div>
        ) : tarefas.length === 0 ? (
          <div className="empty-box">
            nenhuma tarefa ainda — adicione a primeira acima
          </div>
        ) : (
          <ul className="task-list">
            {tarefas.map((tarefa) => {
              const feita = !!concluidas[tarefa.objectId];
              return (
                <li key={tarefa.objectId} className="task-item">
                  <label className="task-left">
                    <input
                      type="checkbox"
                      checked={feita}
                      onChange={() => alternarConclusao(tarefa.objectId)}
                    />
                    <span className={feita ? 'task-text done' : 'task-text'}>
                      {tarefa.titulo}
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={() => excluirTarefa(tarefa.objectId)}
                    className="btn-delete"
                    aria-label="Excluir"
                    title="Excluir"
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}