-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 014 - PAGAMENTOS SIMULADOS
-- ============================================

BEGIN;

CREATE TABLE pagamentos (
    id SERIAL PRIMARY KEY,

    fk_id_compra INTEGER NOT NULL,

    metodo VARCHAR(20) NOT NULL,

    valor NUMERIC(10, 2) NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE',

    referencia VARCHAR(100) NOT NULL UNIQUE,

    codigo_pix TEXT,
    codigo_boleto VARCHAR(100),

    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    confirmado_em TIMESTAMP,

    CONSTRAINT fk_pagamentos_compra
        FOREIGN KEY (fk_id_compra)
        REFERENCES compras(id),

    CONSTRAINT chk_pagamentos_metodo
        CHECK (
            metodo IN ('PIX', 'CARTAO', 'BOLETO')
        ),

    CONSTRAINT chk_pagamentos_status
        CHECK (
            status IN (
                'PENDENTE',
                'APROVADO',
                'RECUSADO',
                'CANCELADO'
            )
        ),

    CONSTRAINT chk_pagamentos_valor
        CHECK (valor > 0),

    CONSTRAINT chk_pagamentos_confirmacao
        CHECK (
            (status = 'APROVADO' AND confirmado_em IS NOT NULL)
            OR
            (status <> 'APROVADO' AND confirmado_em IS NULL)
        )
);

CREATE INDEX idx_pagamentos_compra
    ON pagamentos(fk_id_compra);

CREATE INDEX idx_pagamentos_status
    ON pagamentos(status);

CREATE INDEX idx_pagamentos_criado_em
    ON pagamentos(criado_em);

COMMIT;
