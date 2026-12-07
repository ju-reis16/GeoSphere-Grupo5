const db = require('../config/database');

const listar = async () => {
    const result = await db.query(`SELECT * FROM questoes_vestibulares ORDER BY pergunta ASC`);
    return result.rows;
};

const buscarPorVestibular = async (vestibular) => {
    const result = await db.query(`
        SELECT * FROM questoes_vestibulares
        WHERE lower(vestibular) = lower($1)
        ORDER BY pergunta ASC
    `, [vestibular]);
    return result.rows;
};

const buscarPorCategoria = async (categoria) => {
    const result = await db.query(`
        SELECT * FROM questoes_vestibulares
        WHERE lower(categoria) = lower($1)
        ORDER BY pergunta ASC
    `, [categoria]);
    return result.rows;
};

const buscarPorPergunta = async (palavra) => {
    const result = await db.query(`
        SELECT * FROM questoes_vestibulares
        WHERE lower(pergunta) LIKE lower($1)
        ORDER BY pergunta ASC
    `, [`%${palavra}%`]);
    return result.rows;
};

const buscarTemas = async (tema) => {
    const result = await db.query(`
        SELECT * FROM questoes_vestibulares
        WHERE lower(nomet) = lower($1)
        ORDER BY pergunta ASC
    `, [tema]);
    return result.rows;
};

const buscarMaterialAuxiliar = async (categoria) => {
    const result = await db.query(`
        SELECT * FROM view_material_auxiliar
        WHERE lower(categoria) = lower($1)
    `, [categoria]);
    return result.rows;
};

const listarCategorias = async () => {
    const result = await db.query(`
        SELECT id_categoria AS id, nome, descricao
        FROM categoria
        ORDER BY nome ASC
    `);
    return result.rows;
};

const listarVestibulares = async () => {
    const result = await db.query(`
        SELECT
            id_vestibular AS id,
            nomev AS nome,
            sigla
        FROM vestibulares
        ORDER BY nomev ASC
    `);
    return result.rows;
};

const buscarQuestoesVestibulares = async () => {
    const result = await db.query(`
        SELECT
            q.id_questao AS id,
            q.id_categoria,
            q.id_vestibular,
            q.tema,
            q.link,
            c.nome AS categoria,
            v.nomev AS vestibular,
            q.pergunta,
            q.comentario,
            a.id_alternativa,
            a.texto_alternativa,
            a.correta
        FROM questoes q
        INNER JOIN categoria c
            ON q.id_categoria = c.id_categoria
        INNER JOIN vestibulares v
            ON q.id_vestibular = v.id_vestibular
        LEFT JOIN alternativas a
            ON q.id_questao = a.id_questao
        ORDER BY q.id_questao DESC, a.id_alternativa ASC
    `);

    return result.rows;
};

const buscarQuestaoPorId = async (idQuestao) => {
    const result = await db.query(`
        SELECT
            q.id_questao AS id,
            q.id_categoria,
            q.id_vestibular,
            q.tema,
            q.link,
            c.nome AS categoria,
            v.nomev AS vestibular,
            q.pergunta,
            q.comentario,
            a.id_alternativa,
            a.texto_alternativa,
            a.correta
        FROM questoes q
        INNER JOIN categoria c
            ON q.id_categoria = c.id_categoria
        INNER JOIN vestibulares v
            ON q.id_vestibular = v.id_vestibular
        LEFT JOIN alternativas a
            ON q.id_questao = a.id_questao
        WHERE q.id_questao = $1
        ORDER BY a.id_alternativa ASC
    `, [idQuestao]);

    return result.rows;
};

const criarQuestao = async ({ id_categoria, id_vestibular, ano, pergunta, comentario, alternativas }) => {
    const client = await db.connect();
    try {
        await client.query('BEGIN');
        const questaoRes = await client.query(
            `INSERT INTO questoes (id_categoria, id_vestibular, ano, pergunta, comentario)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id_questao`,
            [id_categoria, id_vestibular, ano || null, pergunta.trim(), comentario ? comentario.trim() : null]
        );
        const idQuestao = questaoRes.rows[0].id_questao;

        for (const alt of alternativas) {
            await client.query(
                `INSERT INTO alternativas (id_questao, texto_alternativa, correta)
                 VALUES ($1, $2, $3)`,
                [idQuestao, alt.texto_alternativa.trim(), Boolean(alt.correta)]
            );
        }

        await client.query('COMMIT');
        return await buscarQuestaoPorId(idQuestao);
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

const atualizarQuestao = async (idQuestao, { id_categoria, id_vestibular, ano, pergunta, comentario, alternativas }) => {
    const client = await db.connect();
    try {
        await client.query('BEGIN');
        const updateRes = await client.query(
            `UPDATE questoes
             SET id_categoria = $1,
                 id_vestibular = $2,
                 ano = $3,
                 pergunta = $4,
                 comentario = $5
             WHERE id_questao = $6
             RETURNING id_questao`,
            [id_categoria, id_vestibular, ano || null, pergunta.trim(), comentario ? comentario.trim() : null, idQuestao]
        );

        if (updateRes.rowCount === 0) {
            await client.query('ROLLBACK');
            return null;
        }

        if (Array.isArray(alternativas) && alternativas.length > 0) {
            await client.query(`DELETE FROM alternativas WHERE id_questao = $1`, [idQuestao]);
            for (const alt of alternativas) {
                await client.query(
                    `INSERT INTO alternativas (id_questao, texto_alternativa, correta)
                     VALUES ($1, $2, $3)`,
                    [idQuestao, alt.texto_alternativa.trim(), Boolean(alt.correta)]
                );
            }
        }

        await client.query('COMMIT');
        return await buscarQuestaoPorId(idQuestao);
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

const removerQuestao = async (idQuestao) => {
    const result = await db.query(
        `DELETE FROM questoes WHERE id_questao = $1 RETURNING id_questao`,
        [idQuestao]
    );
    return result.rowCount > 0;
};

const buscarFlashcards = async () => {
    const result = await db.query(`
        SELECT
            f.id_flashcard AS id,
            f.pergunta,
            f.resposta,
            f.id_tema,
            t.nomet AS tema,
            t.id_categoria,
            c.nome AS categoria
        FROM flashcards f
        INNER JOIN temas t
            ON f.id_tema = t.id_tema
        INNER JOIN categoria c
            ON t.id_categoria = c.id_categoria
        ORDER BY f.id_flashcard DESC
    `);

    return result.rows;
};

const criarFlashcard = async ({ id_tema, pergunta, resposta }) => {
    const result = await db.query(
        `INSERT INTO flashcards (id_tema, pergunta, resposta)
         VALUES ($1, $2, $3)
         RETURNING id_flashcard AS id, id_tema, pergunta, resposta`,
        [id_tema, pergunta.trim(), resposta.trim()]
    );

    return result.rows[0];
};

const atualizarFlashcard = async (idFlashcard, { id_tema, pergunta, resposta }) => {
    const result = await db.query(
        `UPDATE flashcards
         SET id_tema = $1,
             pergunta = $2,
             resposta = $3
         WHERE id_flashcard = $4
         RETURNING id_flashcard AS id, id_tema, pergunta, resposta`,
        [id_tema, pergunta.trim(), resposta.trim(), idFlashcard]
    );

    return result.rows[0] || null;
};

const removerFlashcard = async (idFlashcard) => {
    const result = await db.query(
        `DELETE FROM flashcards WHERE id_flashcard = $1 RETURNING id_flashcard`,
        [idFlashcard]
    );
    return result.rowCount > 0;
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
