-- ============================================================================
-- GeoSphere (Hub do Conhecimento) - Dados Iniciais (Seed)
-- Arquivo: database/03_seed.sql
-- ============================================================================

INSERT INTO categoria (nome, descricao) VALUES
    ('Geopolítica', 'Relações internacionais, blocos econômicos, conflitos e fronteiras.'),
    ('Climatologia', 'Tipos climáticos, fenômenos atmosféricos e mudanças climáticas.'),
    ('Geomorfologia', 'Formação do relevo, tectônica de placas, solos e erosão.'),
    ('Cartografia', 'Escalas, projeções cartográficas, fusos horários e geotecnologias.'),
    ('Urbanização', 'Crescimento urbano, metropolização, segregação socioespacial e mobilidade.')
ON CONFLICT (nome) DO NOTHING;

INSERT INTO vestibulares (nomev, sigla) VALUES
    ('ENEM', 'ENEM'),
    ('FUVEST', 'FUVEST'),
    ('UNICAMP', 'UNICAMP'),
    ('UNESP', 'UNESP')
ON CONFLICT (nomev) DO NOTHING;

INSERT INTO temas (nomet, id_categoria)
SELECT t.nomet, c.id_categoria
FROM (VALUES
    ('Globalização e Blocos Econômicos', 'Geopolítica'),
    ('Massas de Ar e El Niño', 'Climatologia'),
    ('Agentes Endógenos e Exógenos do Relevo', 'Geomorfologia'),
    ('Projeções Cartográficas', 'Cartografia'),
    ('Metropolização e Gentrificação', 'Urbanização')
) AS t(nomet, cat_nome)
INNER JOIN categoria c ON c.nome = t.cat_nome
ON CONFLICT (nomet) DO NOTHING;

-- Questão 1
WITH q1 AS (
    INSERT INTO questoes (id_categoria, id_vestibular, id_tema, ano, pergunta, comentario)
    SELECT c.id_categoria, v.id_vestibular, t.id_tema, 2023,
        'O fenômeno El Niño caracteriza-se pelo aquecimento anormal das águas superficiais do Oceano Pacífico Equatorial. Entre seus principais impactos climáticos no Brasil, destaca-se:',
        'Durante anos de El Niño, há maior volume de chuvas na Região Sul e tendência de secas mais severas no Norte e Nordeste do Brasil.'
    FROM categoria c, vestibulares v, temas t
    WHERE c.nome = 'Climatologia' AND v.nomev = 'ENEM' AND t.nomet = 'Massas de Ar e El Niño'
    RETURNING id_questao
)
INSERT INTO alternativas (id_questao, texto_alternativa, correta)
SELECT id_questao, alt.texto, alt.correta FROM q1, (VALUES
    ('Aumento das chuvas na Região Sul e redução das precipitações no Norte e Nordeste.', true),
    ('Resfriamento intenso das águas do Atlântico Sul e geadas frequentes no Nordeste.', false),
    ('Diminuição das temperaturas médias em todo o território nacional durante o verão.', false),
    ('Intensificação das chuvas no Sertão nordestino e seca prolongada no Rio Grande do Sul.', false),
    ('Ausência total de alterações no regime pluviométrico da Amazônia.', false)
) AS alt(texto, correta);

-- Questão 2
WITH q2 AS (
    INSERT INTO questoes (id_categoria, id_vestibular, id_tema, ano, pergunta, comentario)
    SELECT c.id_categoria, v.id_vestibular, t.id_tema, 2022,
        'Na cartografia, a projeção de Mercator foi amplamente utilizada durante as Grandes Navegações por preservar os ângulos e facilitar a orientação marítima. Contudo, uma de suas principais distorções é:',
        'A projeção de Mercator é conforme (preserva ângulos), mas distorce as áreas, exagerando o tamanho das terras situadas em altas latitudes.'
    FROM categoria c, vestibulares v, temas t
    WHERE c.nome = 'Cartografia' AND v.nomev = 'FUVEST' AND t.nomet = 'Projeções Cartográficas'
    RETURNING id_questao
)
INSERT INTO alternativas (id_questao, texto_alternativa, correta)
SELECT id_questao, alt.texto, alt.correta FROM q2, (VALUES
    ('Exagerar a extensão territorial das áreas próximas aos polos em relação às regiões equatoriais.', true),
    ('Inverter os pontos cardeais norte e sul no hemisfério ocidental.', false),
    ('Preservar fielmente as áreas dos continentes, sacrificando completamente a forma.', false),
    ('Representar apenas o hemisfério sul sem distorção angular.', false),
    ('Eliminar os meridianos e paralelos da representação plana.', false)
) AS alt(texto, correta);

-- Questão 3
WITH q3 AS (
    INSERT INTO questoes (id_categoria, id_vestibular, id_tema, ano, pergunta, comentario)
    SELECT c.id_categoria, v.id_vestibular, t.id_tema, 2024,
        'O processo urbano caracterizado pela revitalização de áreas centrais degradadas, acompanhada da valorização imobiliária e da substituição da população de baixa renda por moradores de maior poder aquisitivo, é denominado:',
        'A gentrificação envolve requalificação urbana e encarecimento do custo de vida, expulsando antigos moradores de menor renda.'
    FROM categoria c, vestibulares v, temas t
    WHERE c.nome = 'Urbanização' AND v.nomev = 'UNICAMP' AND t.nomet = 'Metropolização e Gentrificação'
    RETURNING id_questao
)
INSERT INTO alternativas (id_questao, texto_alternativa, correta)
SELECT id_questao, alt.texto, alt.correta FROM q3, (VALUES
    ('Gentrificação.', true),
    ('Conurbação.', false),
    ('Êxodo rural.', false),
    ('Macrocefalia urbana.', false),
    ('Periferização.', false)
) AS alt(texto, correta);

-- Flashcards iniciais
INSERT INTO flashcards (id_categoria, pergunta, resposta)
SELECT c.id_categoria, f.pergunta, f.resposta
FROM (VALUES
    ('Climatologia', 'O que são ilhas de calor?', 'Fenômeno microclimático urbano caracterizado pelo aumento das temperaturas nas áreas centrais em comparação com as áreas periféricas e rurais, devido à impermeabilização do solo e baixa arborização.'),
    ('Cartografia', 'O que é uma projeção cartográfica equivalente?', 'É a projeção que preserva a proporção real das áreas dos continentes e países, mesmo que distorça suas formas (ex.: projeção de Peters).'),
    ('Geomorfologia', 'Qual a diferença entre intemperismo físico e químico?', 'O intemperismo físico fragmenta a rocha sem alterar sua composição mineralógica (ex.: dilatação térmica), enquanto o químico altera os minerais pela ação da água e ácidos.'),
    ('Geopolítica', 'O que define uma Zona de Livre Comércio?', 'Bloco econômico que elimina ou reduz tarifas alfandegárias entre os países-membros, mantendo cada país sua própria tarifa externa com terceiros (ex.: USMCA).'),
    ('Urbanização', 'O que é conurbação?', 'Unificação física da malha urbana de duas ou mais cidades vizinhas devido ao crescimento horizontal contínuo.')
) AS f(cat_nome, pergunta, resposta)
INNER JOIN categoria c ON c.nome = f.cat_nome;

-- Material Auxiliar inicial
INSERT INTO material_auxiliar (id_categoria, titulo, tipo, url, descricao)
SELECT c.id_categoria, m.titulo, m.tipo, m.url, m.descricao
FROM (VALUES
    ('Cartografia', 'Atlas Geográfico Escolar - IBGE', 'mapa', 'https://atlasescolar.ibge.gov.br/', 'Coleção de mapas temáticos e conceitos cartográficos oficiais do IBGE.'),
    ('Climatologia', 'Monitoramento Climático CPTEC/INPE', 'artigo', 'https://www.cptec.inpe.br/', 'Dados atualizados sobre clima, El Niño, La Niña e massas de ar no Brasil.'),
    ('Urbanização', 'Milton Santos e o Espaço Urbano', 'resumo', 'https://www.ibge.gov.br/', 'Síntese sobre redes urbanas, metropolização e desigualdade socioespacial.')
) AS m(cat_nome, titulo, tipo, url, descricao)
INNER JOIN categoria c ON c.nome = m.cat_nome;
