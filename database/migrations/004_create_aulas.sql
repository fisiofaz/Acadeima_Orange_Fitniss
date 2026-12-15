-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 004 - AULAS
-- ============================================

BEGIN;

CREATE TABLE aulas (
    id SERIAL PRIMARY KEY,

    fk_id_modalidade INTEGER NOT NULL,

    nome VARCHAR(100) NOT NULL,

    data_aula DATE NOT NULL,

    horario TIME NOT NULL,

    duracao_minutos INTEGER NOT NULL DEFAULT 60,

    capacidade INTEGER NOT NULL DEFAULT 15,

    status VARCHAR(20) NOT NULL DEFAULT 'AGENDADA',

    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_aulas_modalidade
        FOREIGN KEY (fk_id_modalidade)
        REFERENCES modalidades(id),

    CONSTRAINT chk_aulas_duracao
        CHECK (duracao_minutos > 0),

    CONSTRAINT chk_aulas_capacidade
        CHECK (capacidade > 0),

    CONSTRAINT chk_aulas_status
        CHECK (status IN ('AGENDADA', 'CANCELADA', 'CONCLUIDA'))
);

-- Índice para consultar aulas por modalidade, data e horário
CREATE INDEX idx_aulas_modalidade_data
ON aulas (fk_id_modalidade, data_aula, horario);

-- Índice para consultar aulas por data
CREATE INDEX idx_aulas_data
ON aulas (data_aula);

COMMIT;
