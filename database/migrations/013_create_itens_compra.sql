-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 013 - ITENS DE COMPRA
-- ============================================

BEGIN;

CREATE TABLE itens_compra (
    id SERIAL PRIMARY KEY,

    fk_id_compra INTEGER NOT NULL,

    fk_id_plano INTEGER,
    fk_id_adicional INTEGER,

    tipo VARCHAR(20) NOT NULL,

    nome_item VARCHAR(100) NOT NULL,

    quantidade INTEGER NOT NULL DEFAULT 1,

    preco_unitario NUMERIC(10, 2) NOT NULL,

    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_itens_compra_compra
        FOREIGN KEY (fk_id_compra)
        REFERENCES compras(id),

    CONSTRAINT fk_itens_compra_plano
        FOREIGN KEY (fk_id_plano)
        REFERENCES planos(id),

    CONSTRAINT fk_itens_compra_adicional
        FOREIGN KEY (fk_id_adicional)
        REFERENCES adicionais(id),

    CONSTRAINT chk_itens_compra_tipo
        CHECK (tipo IN ('PLANO', 'ADICIONAL')),

    CONSTRAINT chk_itens_compra_referencia
        CHECK (
            (tipo = 'PLANO'
                AND fk_id_plano IS NOT NULL
                AND fk_id_adicional IS NULL)
            OR
            (tipo = 'ADICIONAL'
                AND fk_id_adicional IS NOT NULL
                AND fk_id_plano IS NULL)
        ),

    CONSTRAINT chk_itens_compra_quantidade
        CHECK (quantidade > 0),

    CONSTRAINT chk_itens_compra_preco
        CHECK (preco_unitario >= 0)
);

-- Uma compra pode conter apenas um plano.
CREATE UNIQUE INDEX uq_itens_compra_plano
    ON itens_compra(fk_id_compra)
    WHERE tipo = 'PLANO';

-- Evita adicionar o mesmo adicional duas vezes na compra.
CREATE UNIQUE INDEX uq_itens_compra_adicional
    ON itens_compra(fk_id_compra, fk_id_adicional)
    WHERE tipo = 'ADICIONAL';

CREATE INDEX idx_itens_compra_compra
    ON itens_compra(fk_id_compra);

COMMIT;
