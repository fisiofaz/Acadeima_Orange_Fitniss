-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 012 - COMPRAS
-- ============================================

BEGIN;

CREATE TABLE compras (
    id SERIAL PRIMARY KEY,

    fk_id_cadastro INTEGER NOT NULL,

    valor_total NUMERIC(10, 2) NOT NULL DEFAULT 0,

    status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE',

    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_compras_cadastro
        FOREIGN KEY (fk_id_cadastro)
        REFERENCES cadastro(id),

    CONSTRAINT chk_compras_valor
        CHECK (valor_total >= 0),

    CONSTRAINT chk_compras_status
        CHECK (
            status IN (
                'PENDENTE',
                'AGUARDANDO_PAGAMENTO',
                'PAGA',
                'CANCELADA',
                'REEMBOLSADA'
            )
        )
);

CREATE INDEX idx_compras_cadastro
    ON compras(fk_id_cadastro);

CREATE INDEX idx_compras_status
    ON compras(status);

CREATE INDEX idx_compras_criado_em
    ON compras(criado_em);

COMMIT;
