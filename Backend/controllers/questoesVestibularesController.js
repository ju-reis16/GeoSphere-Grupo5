const model = require('../models/questoesVestibularesModel');

function validarPayloadQuestao(body) {
    const { id_categoria, id_vestibular, pergunta, alternativas } = body || {};

    if (!id_categoria || Number.isNaN(Number(id_categoria))) {
        return 'Categoria inválida ou não informada.';
    }
    if (!id_vestibular || Number.isNaN(Number(id_vestibular))) {
        return 'Vestibular inválido ou não informado.';
    }
    if (typeof pergunta !== 'string' || pergunta.trim().length < 10) {
        return 'O enunciado da pergunta deve ter pelo menos 10 caracteres.';
    }
    if (!Array.isArray(alternativas) || alternativas.length < 2) {
        return 'Informe pelo menos 2 alternativas.';
    }
    const textosValidos = alternativas.every(
        (alt) => alt && typeof alt.texto_alternativa === 'string' && alt.texto_alternativa.trim().length > 0
    );
    if (!textosValidos) {
        return 'Todas as alternativas devem possuir texto preenchido.';
    }
    const qtdCorretas = alternativas.filter((alt) => Boolean(alt.correta)).length;
    if (qtdCorretas !== 1) {
        return 'Exatamente 1 alternativa deve ser marcada como correta.';
    }
    return null;
}

const listar = async (req, res) => {
    try {
        const questoes = await model.listar();
        res.json(questoes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const buscarPorVestibular = async (req, res) => {
    try {
        const questoes = await model.buscarPorVestibular(req.params.vestibular);
        res.json(questoes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const buscarPorCategoria = async (req, res) => {
    try {
        const questoes = await model.buscarPorCategoria(req.params.categoria);
        res.json(questoes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const buscarPorPergunta = async (req, res) => {
    try {
        const questoes = await model.buscarPorPergunta(req.params.palavra);
        res.json(questoes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const buscarTemas = async (req, res) => {
    try {
        const temas = await model.buscarTemas(req.params.tema);
        res.json(temas);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const buscarMaterialAuxiliar = async (req, res) => {
    try {
        const material = await model.buscarMaterialAuxiliar(req.params.categoria);
        res.json(material);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const listarCategorias = async (req, res) => {
    try {
        const categorias = await model.listarCategorias();
        res.json(categorias);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const listarVestibulares = async (req, res) => {
    try {
        const vestibulares = await model.listarVestibulares();
        res.json(vestibulares);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const buscarQuestoesVestibulares = async (req, res) => {
    try {
        const questoes = await model.buscarQuestoesVestibulares();
        res.json(questoes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const buscarQuestaoPorId = async (req, res) => {
    try {
        const questao = await model.buscarQuestaoPorId(req.params.id);
        res.json(questao);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const criarQuestao = async (req, res) => {
    try {
        const erroValidacao = validarPayloadQuestao(req.body);
        if (erroValidacao) {
            return res.status(400).json({ message: erroValidacao });
        }

        const criada = await model.criarQuestao({
            id_categoria: Number(req.body.id_categoria),
            id_vestibular: Number(req.body.id_vestibular),
            ano: req.body.ano ? Number(req.body.ano) : null,
            pergunta: req.body.pergunta,
            comentario: req.body.comentario,
            alternativas: req.body.alternativas,
        });
        return res.status(201).json(criada);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const atualizarQuestao = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) {
            return res.status(400).json({ message: 'ID da questão inválido.' });
        }

        const erroValidacao = validarPayloadQuestao(req.body);
        if (erroValidacao) {
            return res.status(400).json({ message: erroValidacao });
        }

        const atualizada = await model.atualizarQuestao(id, {
            id_categoria: Number(req.body.id_categoria),
            id_vestibular: Number(req.body.id_vestibular),
            ano: req.body.ano ? Number(req.body.ano) : null,
            pergunta: req.body.pergunta,
            comentario: req.body.comentario,
            alternativas: req.body.alternativas,
        });

        if (!atualizada) {
            return res.status(404).json({ message: 'Questão não encontrada.' });
        }

        return res.json(atualizada);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const removerQuestao = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) {
            return res.status(400).json({ message: 'ID da questão inválido.' });
        }

        const removida = await model.removerQuestao(id);
        if (!removida) {
            return res.status(404).json({ message: 'Questão não encontrada.' });
        }

        return res.json({ message: 'Questão removida com sucesso.' });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const buscarFlashcards = async (req, res) => {
    try {
        const flashcards = await model.buscarFlashcards();
        res.json(flashcards);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const criarFlashcard = async (req, res) => {
    try {
        const { id_tema, pergunta, resposta } = req.body || {};

        if (!id_tema || Number.isNaN(Number(id_tema))) {
            return res.status(400).json({
                message: 'Tema inválido ou não informado.'
            });
        }

        if (typeof pergunta !== 'string' || pergunta.trim().length < 3) {
            return res.status(400).json({
                message: 'A pergunta deve ter pelo menos 3 caracteres.'
            });
        }

        if (typeof resposta !== 'string' || resposta.trim().length < 2) {
            return res.status(400).json({
                message: 'A resposta deve ter pelo menos 2 caracteres.'
            });
        }

        const criado = await model.criarFlashcard({
            id_tema: Number(id_tema),
            pergunta,
            resposta
        });

        return res.status(201).json(criado);

    } catch (error) {
        console.error("Erro ao criar flashcard:", error);
        return res.status(500).json({ message: error.message });
    }
};

const atualizarFlashcard = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { id_tema, pergunta, resposta } = req.body || {};

        if (Number.isNaN(id)) {
            return res.status(400).json({
                message: 'ID do flashcard inválido.'
            });
        }

        if (!id_tema || Number.isNaN(Number(id_tema))) {
            return res.status(400).json({
                message: 'Tema inválido.'
            });
        }

        if (typeof pergunta !== 'string' || pergunta.trim().length < 3) {
            return res.status(400).json({
                message: 'A pergunta deve ter pelo menos 3 caracteres.'
            });
        }

        if (typeof resposta !== 'string' || resposta.trim().length < 2) {
            return res.status(400).json({
                message: 'A resposta deve ter pelo menos 2 caracteres.'
            });
        }

        const atualizado = await model.atualizarFlashcard(id, {
            id_tema: Number(id_tema),
            pergunta,
            resposta
        });

        if (!atualizado) {
            return res.status(404).json({
                message: 'Flashcard não encontrado.'
            });
        }

        return res.json(atualizado);

    } catch (error) {
        console.error("Erro ao atualizar flashcard:", error);
        return res.status(500).json({
            message: error.message
        });
    }
};

const removerFlashcard = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) {
            return res.status(400).json({ message: 'ID do flashcard inválido.' });
        }
        const removido = await model.removerFlashcard(id);
        if (!removido) {
            return res.status(404).json({ message: 'Flashcard não encontrado.' });
        }
        return res.json({ message: 'Flashcard removido com sucesso.' });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

module.exports = {
    listar,
    buscarPorVestibular,
    buscarPorCategoria,
    buscarPorPergunta,
    buscarTemas,
    buscarMaterialAuxiliar,
    listarCategorias,
    listarVestibulares,
    buscarQuestoesVestibulares,
    buscarQuestaoPorId,
    criarQuestao,
    atualizarQuestao,
    removerQuestao,
    buscarFlashcards,
    criarFlashcard,
    atualizarFlashcard,
    removerFlashcard,
};
