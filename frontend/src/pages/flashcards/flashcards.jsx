import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./flashcards.css";

import api from "../../services/api";

function Flashcards() {
  const [flashcards, setFlashcards] = useState([]);
  const [aberto, setAberto] = useState(null);
  const [filtro, setFiltro] = useState("");
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;

    async function carregarFlashcards() {
      try {
        setCarregando(true);
        setErro("");

        const resposta = await api.get("/view-flashcards");

        if (!ativo) return;

        const dados = resposta.data;

        if (!Array.isArray(dados)) {
          throw new Error("Formato de dados inválido.");
        }

        setFlashcards(dados);
      } catch (error) {
        console.error("Erro ao carregar flashcards:", error);

        if (ativo) {
          setErro(
            error.response
              ? `Erro ao carregar flashcards: ${error.response.status}`
              : "Não foi possível conectar ao servidor."
          );
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarFlashcards();

    return () => {
      ativo = false;
    };
  }, []);

  const flashcardsFiltrados = flashcards.filter((card) => {
    if (!filtro || !busca) return true;

    const termo = busca.toLowerCase();

    if (filtro === "categoria") {
      return (card.categoria || "").toLowerCase().includes(termo)
    }

    if (filtro === "palavra") {
      return (
        (card.pergunta || "").toLowerCase().includes(termo) ||
        (card.resposta || "").toLowerCase().includes(termo)
      );
    }

    return true;
  });

  return (
    <>
      <div className="container">
        <section className="hero">
          <h3><strong>Flashcards de estudo</strong></h3>

          <div className="busca">
            <select
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
            >
              <option value="">Selecione o filtro</option>
              <option value="palavra">Palavra-chave</option>
              <option value="categoria">Categoria</option>
            </select>

            <input
              type="text"
              placeholder="Digite o que deseja buscar..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>

          <p>
            💡 Dica: Clique em um card para virá-lo e ver a resposta.
            Use os flashcards para memorizar conceitos importantes.
          </p>
        </section>

        <div className="tutorial">
          <h2>Como usar os flashcards?</h2>

          <div className="tutorial-grid">
            <div className="passo">
              <div className="numero">1</div>
              <div>
                <h4>Leia a Pergunta</h4>
                <p>Tente responder mentalmente antes de virar o card.</p>
              </div>
            </div>

            <div className="passo">
              <div className="numero">2</div>
              <div>
                <h4>Vire o Card</h4>
                <p>Clique para ver a resposta completa e verificar.</p>
              </div>
            </div>

            <div className="passo">
              <div className="numero">3</div>
              <div>
                <h4>Pratique</h4>
                <p>Revise os cards regularmente para fixar o conteúdo.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="cards-grid">
          {erro ? (
            <p>{erro}</p>
          ) : carregando ? (
            <p>Carregando flashcards...</p>
          ) : flashcardsFiltrados.length > 0 ? (
            flashcardsFiltrados.map((card, index) => (
              <div
                className={`flashcard-container ${
                  aberto === index ? "flipped" : ""
                }`}
                key={card.id || index}
                onClick={() =>
                  setAberto(aberto === index ? null : index)
                }
              >
                <div className="flashcard-inner">
                  <div className="flashcard-front">
                    <span
                      className={`tag ${
                        card.categoria?.toLowerCase() === "globalização"
                          ? "globalizacao"
                          : card.categoria?.toLowerCase() === "geopolítica"
                          ? "geopolitica"
                          : card.categoria?.toLowerCase() === "imigração"
                          ? "imigracao"
                          : "blocos"
                      }`}
                    >
                      {card.categoria}
                    </span>

                    <h3>{card.pergunta}</h3>
                    <p className="hint">
                      Clique para revelar a resposta
                    </p>
                  </div>

                  <div className="flashcard-back">
                    <p>{card.resposta}</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p>Nenhum flashcard encontrado.</p>
          )}
        </div>
      </div>

      <footer>
        <div className="links">
          <Link to="/sobre-nos">SOBRE NÓS</Link>
          <Link to="/autores">AUTORES</Link>
          <a href="https://mail.google.com/mail/u/3/#inbox?compose=new">
            OUTRAS DÚVIDAS
          </a>
          <a href="https://canva.link/9r30t9izr15v7f1">
            TUTORIAL DE USO
          </a>
          <a href="https://canva.link/kqlek4d59qiux5d">
            MATERIAL AUXILIAR
          </a>
        </div>

        <div className="contato">
          <h3>let's be friends.</h3>
          <p>Email Address:</p>
          <p>geosphere@gmail.com</p>
        </div>
      </footer>
    </>
  );
}

export default Flashcards;
