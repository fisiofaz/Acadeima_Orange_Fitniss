-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 003 - MODALIDADES
-- ============================================

BEGIN;

CREATE TABLE modalidades (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(50) NOT NULL UNIQUE,
    descricao TEXT,
    preco_inicial NUMERIC(10, 2) NOT NULL DEFAULT 0,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_modalidades_preco
        CHECK (preco_inicial >= 0)
);

-- Modalidades iniciais da Orange Fitness
INSERT INTO modalidades (nome, descricao, preco_inicial)
VALUES
    ('Musculação', 'Treinamento de força e condicionamento físico.', 50.00),
    ('Yoga', 'Prática de equilíbrio, flexibilidade e concentração.', 30.00),
    ('Pilates', 'Exercícios de fortalecimento e consciência corporal.', 30.00),
    ('Zumba', 'Atividade física com dança e movimentos aeróbicos.', 30.00)
ON CONFLICT (nome) DO NOTHING;

COMMIT;
