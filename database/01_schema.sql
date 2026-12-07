-- ============================================================================
-- GeoSphere (Hub do Conhecimento) - Script de Criação do Banco (PostgreSQL/Supabase)
-- Arquivo: database/01_schema.sql
-- ============================================================================

-- 1. Tabela de Categorias de Geografia
CREATE TABLE IF NOT EXISTS categoria (
    id_categoria SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL UNIQUE,
    descricao TEXT,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_categoria_nome_nao_vazio CHECK (char_length(trim(nome)) >= 2)
);

-- 2. Tabela de Vestibulares
CREATE TABLE IF NOT EXISTS vestibulares (
    id_vestibular SERIAL PRIMARY KEY,
    nomev VARCHAR(100) NOT NULL UNIQUE,
    sigla VARCHAR(20) NOT NULL UNIQUE,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_vestibular_nome_nao_vazio CHECK (char_length(trim(nomev)) >= 2)
);

-- 3. Tabela de Temas
CREATE TABLE IF NOT EXISTS temas (
    id_tema SERIAL PRIMARY KEY,
    nomet VARCHAR(120) NOT NULL UNIQUE,
    id_categoria INTEGER NOT NULL REFERENCES categoria(id_categoria) ON DELETE RESTRICT ON UPDATE CASCADE,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_tema_nome_nao_vazio CHECK (char_length(trim(nomet)) >= 2)
);

-- 4. Tabela de Questões
CREATE TABLE IF NOT EXISTS questoes (
    id_questao SERIAL PRIMARY KEY,
    id_categoria INTEGER NOT NULL REFERENCES categoria(id_categoria) ON DELETE RESTRICT ON UPDATE CASCADE,
    id_vestibular INTEGER NOT NULL REFERENCES vestibulares(id_vestibular) ON DELETE RESTRICT ON UPDATE CASCADE,
    id_tema INTEGER REFERENCES temas(id_tema) ON DELETE SET NULL ON UPDATE CASCADE,
    ano INTEGER CHECK (ano IS NULL OR (ano >= 1980 AND ano <= 2100)),
    pergunta TEXT NOT NULL,
    comentario TEXT,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_questao_pergunta_nao_vazio CHECK (char_length(trim(pergunta)) >= 10)
);

-- 5. Tabela de Alternativas
CREATE TABLE IF NOT EXISTS alternativas (
    id_alternativa SERIAL PRIMARY KEY,
    id_questao INTEGER NOT NULL REFERENCES questoes(id_questao) ON DELETE CASCADE ON UPDATE CASCADE,
    texto_alternativa TEXT NOT NULL,
    correta BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_alternativa_texto_nao_vazio CHECK (char_length(trim(texto_alternativa)) >= 1)
);

-- 6. Tabela de Flashcards
CREATE TABLE IF NOT EXISTS flashcards (
    id_flashcard SERIAL PRIMARY KEY,
    id_categoria INTEGER NOT NULL REFERENCES categoria(id_categoria) ON DELETE RESTRICT ON UPDATE CASCADE,
    pergunta TEXT NOT NULL,
    resposta TEXT NOT NULL,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_flashcard_pergunta_nao_vazio CHECK (char_length(trim(pergunta)) >= 3),
    CONSTRAINT chk_flashcard_resposta_nao_vazio CHECK (char_length(trim(resposta)) >= 2)
);

-- 7. Tabela de Material Auxiliar
CREATE TABLE IF NOT EXISTS material_auxiliar (
    id_material SERIAL PRIMARY KEY,
    id_categoria INTEGER NOT NULL REFERENCES categoria(id_categoria) ON DELETE RESTRICT ON UPDATE CASCADE,
    titulo VARCHAR(200) NOT NULL,
    tipo VARCHAR(30) NOT NULL CHECK (tipo IN ('artigo', 'video', 'mapa', 'resumo', 'livro')),
    url TEXT,
    descricao TEXT,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_material_titulo_nao_vazio CHECK (char_length(trim(titulo)) >= 3)
);

-- ============================================================================
-- Índices para otimização de consultas e filtros
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_questoes_categoria ON questoes(id_categoria);
CREATE INDEX IF NOT EXISTS idx_questoes_vestibular ON questoes(id_vestibular);
CREATE INDEX IF NOT EXISTS idx_questoes_tema ON questoes(id_tema);
CREATE INDEX IF NOT EXISTS idx_alternativas_questao ON alternativas(id_questao);
CREATE INDEX IF NOT EXISTS idx_flashcards_categoria ON flashcards(id_categoria);
CREATE INDEX IF NOT EXISTS idx_material_categoria ON material_auxiliar(id_categoria);

-- ============================================================================
-- Trigger para atualização automática do campo atualizado_em
-- ============================================================================
CREATE OR REPLACE FUNCTION fn_atualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.atualizado_em = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_questoes_atualizado_em ON questoes;
CREATE TRIGGER trg_questoes_atualizado_em
    BEFORE UPDATE ON questoes
    FOR EACH ROW
    EXECUTE FUNCTION fn_atualizar_timestamp();

DROP TRIGGER IF EXISTS trg_flashcards_atualizado_em ON flashcards;
CREATE TRIGGER trg_flashcards_atualizado_em
    BEFORE UPDATE ON flashcards
    FOR EACH ROW
    EXECUTE FUNCTION fn_atualizar_timestamp();

-- ============================================================================
-- Views compatíveis com as consultas da API
-- ============================================================================
CREATE OR REPLACE VIEW questoes_vestibulares AS
SELECT
    q.id_questao AS id,
    c.nome AS categoria,
    v.nomev AS vestibular,
    t.nomet AS nomet,
    q.ano,
    q.pergunta,
    q.comentario,
    q.criado_em,
    q.atualizado_em
FROM questoes q
INNER JOIN categoria c ON q.id_categoria = c.id_categoria
INNER JOIN vestibulares v ON q.id_vestibular = v.id_vestibular
LEFT JOIN temas t ON q.id_tema = t.id_tema;

CREATE OR REPLACE VIEW view_material_auxiliar AS
SELECT
    m.id_material AS id,
    c.nome AS categoria,
    m.titulo,
    m.tipo,
    m.url,
    m.descricao,
    m.criado_em
FROM material_auxiliar m
INNER JOIN categoria c ON m.id_categoria = c.id_categoria;
