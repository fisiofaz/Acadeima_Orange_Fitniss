-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 015 - HISTÓRICO DE EVENTOS
-- ============================================

BEGIN;

CREATE TABLE historico_eventos (
    id SERIAL PRIMARY KEY,

    fk_id_cadastro INTEGER,

    entidade VARCHAR(50) NOT NULL,
    id_entidade INTEGER,

    evento VARCHAR(100) NOT NULL,

    descricao TEXT,

    dados JSONB,

    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_historico_cadastro
        FOREIGN KEY (fk_id_cadastro)
        REFERENCES cadastro(id)
        ON DELETE SET NULL
);

CREATE INDEX idx_historico_cadastro
    ON historico_eventos(fk_id_cadastro);

CREATE INDEX idx_historico_entidade
    ON historico_eventos(entidade, id_entidade);

CREATE INDEX idx_historico_criado_em
    ON historico_eventos(criado_em);

COMMIT;
