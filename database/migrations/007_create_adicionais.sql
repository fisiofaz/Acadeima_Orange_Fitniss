-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 007 - ADICIONAIS
-- ============================================

BEGIN;

CREATE TABLE adicionais (
    id SERIAL PRIMARY KEY,

    nome VARCHAR(100) NOT NULL UNIQUE,

    descricao TEXT,

    preco_mensal NUMERIC(10, 2) NOT NULL,

    ativo BOOLEAN NOT NULL DEFAULT TRUE,

    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_adicionais_preco
        CHECK (preco_mensal >= 0)
);

-- Serviços adicionais da Orange Fitness
INSERT INTO adicionais (
    nome,
    descricao,
    preco_mensal
)
VALUES
    (
        'Orange Fit Coach',
        'Serviço adicional de acompanhamento fitness.',
        40.00
    ),
    (
        'Orange Fit Nutri + Orange Fit Body',
        'Pacote adicional de nutrição e acompanhamento corporal.',
        40.00
    ),
    (
        'Orange Fit Body',
        'Serviço adicional de acompanhamento corporal.',
        10.00
    )
ON CONFLICT (nome) DO NOTHING;

COMMIT;
