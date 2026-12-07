-- ============================================================================
-- GeoSphere (Hub do Conhecimento) - Row Level Security (RLS) para Supabase
-- Arquivo: database/02_rls.sql
-- ============================================================================
-- Nota: O backend Express conecta-se via DATABASE_URL (role postgres/service_role)
-- e aplica autenticação JWT nas rotas de escrita (POST/PUT/DELETE).
-- Estas políticas RLS garantem proteção adicional caso o Supabase PostgREST
-- (anon/authenticated) seja acessado diretamente.

ALTER TABLE categoria ENABLE ROW LEVEL SECURITY;
ALTER TABLE vestibulares ENABLE ROW LEVEL SECURITY;
ALTER TABLE temas ENABLE ROW LEVEL SECURITY;
ALTER TABLE questoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE alternativas ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE material_auxiliar ENABLE ROW LEVEL SECURITY;

-- Políticas de leitura pública (conteúdo educacional aberto para consulta)
DROP POLICY IF EXISTS "Leitura publica categoria" ON categoria;
CREATE POLICY "Leitura publica categoria" ON categoria
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Leitura publica vestibulares" ON vestibulares;
CREATE POLICY "Leitura publica vestibulares" ON vestibulares
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Leitura publica temas" ON temas;
CREATE POLICY "Leitura publica temas" ON temas
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Leitura publica questoes" ON questoes;
CREATE POLICY "Leitura publica questoes" ON questoes
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Leitura publica alternativas" ON alternativas;
CREATE POLICY "Leitura publica alternativas" ON alternativas
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Leitura publica flashcards" ON flashcards;
CREATE POLICY "Leitura publica flashcards" ON flashcards
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Leitura publica material_auxiliar" ON material_auxiliar;
CREATE POLICY "Leitura publica material_auxiliar" ON material_auxiliar
    FOR SELECT USING (true);

-- Políticas de escrita restritas ao service_role (API Backend)
DROP POLICY IF EXISTS "Escrita restrita questoes" ON questoes;
CREATE POLICY "Escrita restrita questoes" ON questoes
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Escrita restrita alternativas" ON alternativas;
CREATE POLICY "Escrita restrita alternativas" ON alternativas
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Escrita restrita flashcards" ON flashcards;
CREATE POLICY "Escrita restrita flashcards" ON flashcards
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Escrita restrita categoria" ON categoria;
CREATE POLICY "Escrita restrita categoria" ON categoria
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Escrita restrita vestibulares" ON vestibulares;
CREATE POLICY "Escrita restrita vestibulares" ON vestibulares
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Escrita restrita temas" ON temas;
CREATE POLICY "Escrita restrita temas" ON temas
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Escrita restrita material_auxiliar" ON material_auxiliar;
CREATE POLICY "Escrita restrita material_auxiliar" ON material_auxiliar
    FOR ALL TO service_role USING (true) WITH CHECK (true);
