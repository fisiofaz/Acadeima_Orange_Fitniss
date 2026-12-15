-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 006 - PLANOS
-- ============================================

BEGIN;

CREATE TABLE planos (
    id SERIAL PRIMARY KEY,

    nome VARCHAR(50) NOT NULL UNIQUE,

    descricao TEXT,

    preco_mensal NUMERIC(10, 2) NOT NULL,

    taxa_adesao NUMERIC(10, 2) NOT NULL DEFAULT 0,

    fidelidade_meses INTEGER NOT NULL DEFAULT 0,

    ativo BOOLEAN NOT NULL DEFAULT TRUE,

    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_planos_preco
        CHECK (preco_mensal >= 0),

    CONSTRAINT chk_planos_adesao
        CHECK (taxa_adesao >= 0),

    CONSTRAINT chk_planos_fidelidade
        CHECK (fidelidade_meses >= 0)
);

-- Planos comerciais da Orange Fitness
INSERT INTO planos (
    nome,
    descricao,
    preco_mensal,
    taxa_adesao,
    fidelidade_meses
)
VALUES
    (
        'Básico Black',
        'Plano Básico Black da Orange Fitness.',
        50.00,
        0.00,
        12
    ),
    (
        'Premium',
        'Plano Premium da Orange Fitness.',
        80.00,
        0.00,
        12
    ),
    (
        'VIP',
        'Plano VIP da Orange Fitness, sem fidelidade.',
        120.00,
        0.00,
        0
    )
ON CONFLICT (nome) DO NOTHING;

COMMIT;
