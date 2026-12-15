-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 005 - AGENDAMENTOS
-- ============================================

BEGIN;

CREATE TABLE agendamentos (
    id SERIAL PRIMARY KEY,

    fk_id_cadastro INTEGER NOT NULL,

    fk_id_aula INTEGER NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'CONFIRMADO',

    data_agendamento TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    data_cancelamento TIMESTAMP,

    CONSTRAINT fk_agendamentos_cadastro
        FOREIGN KEY (fk_id_cadastro)
        REFERENCES cadastro(id),

    CONSTRAINT fk_agendamentos_aula
        FOREIGN KEY (fk_id_aula)
        REFERENCES aulas(id),

    CONSTRAINT chk_agendamentos_status
        CHECK (
            status IN (
                'CONFIRMADO',
                'CANCELADO',
                'CONCLUIDO'
            )
        ),

    CONSTRAINT chk_agendamentos_cancelamento
        CHECK (
            (status = 'CANCELADO' AND data_cancelamento IS NOT NULL)
            OR
            (status <> 'CANCELADO' AND data_cancelamento IS NULL)
        ),

    CONSTRAINT uq_agendamento_usuario_aula
        UNIQUE (fk_id_cadastro, fk_id_aula)
);

-- Consultar agendamentos de um usuário
CREATE INDEX idx_agendamentos_usuario
ON agendamentos (fk_id_cadastro);

-- Consultar reservas de uma aula
CREATE INDEX idx_agendamentos_aula_status
ON agendamentos (fk_id_aula, status);

COMMIT;
