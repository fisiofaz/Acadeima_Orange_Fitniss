-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 008 - ASSINATURAS
-- ============================================

BEGIN;

CREATE TABLE assinaturas (
    id SERIAL PRIMARY KEY,
    fk_id_cadastro INTEGER NOT NULL,
    fk_id_plano INTEGER NOT NULL,

    valor_mensal NUMERIC(10, 2) NOT NULL,

    data_inicio DATE,
    data_fim DATE,

    status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE',

    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_assinaturas_cadastro
        FOREIGN KEY (fk_id_cadastro)
        REFERENCES cadastro(id),

    CONSTRAINT fk_assinaturas_plano
        FOREIGN KEY (fk_id_plano)
        REFERENCES planos(id),

    CONSTRAINT chk_assinaturas_valor
        CHECK (valor_mensal >= 0),

    CONSTRAINT chk_assinaturas_status
        CHECK (
            status IN (
                'PENDENTE',
                'ATIVA',
                'SUSPENSA',
                'CANCELADA',
                'EXPIRADA'
            )
        ),

    CONSTRAINT chk_assinaturas_periodo
        CHECK (
            data_fim IS NULL
            OR data_inicio IS NULL
            OR data_fim >= data_inicio
        )
);

CREATE INDEX idx_assinaturas_cadastro
    ON assinaturas(fk_id_cadastro);

CREATE INDEX idx_assinaturas_status
    ON assinaturas(status);

COMMIT;
