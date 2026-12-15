-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 009 - PROFESSORES
-- ============================================

BEGIN;

CREATE TABLE professores (
    id SERIAL PRIMARY KEY,
    fk_id_cadastro INTEGER NOT NULL UNIQUE,

    especialidade VARCHAR(100),
    biografia TEXT,

    ativo BOOLEAN NOT NULL DEFAULT TRUE,

    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_professores_cadastro
        FOREIGN KEY (fk_id_cadastro)
        REFERENCES cadastro(id)
);

CREATE INDEX idx_professores_ativo
    ON professores(ativo);

COMMIT;
