-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 018 - CORRIGIR RESERVAS DUPLICADAS
-- ============================================

BEGIN;

-- Remover a restrição que impede novas reservas
-- mesmo depois do cancelamento.
ALTER TABLE agendamentos
DROP CONSTRAINT uq_agendamento_usuario_aula;

-- Impedir duplicidade enquanto a reserva estiver
-- confirmada ou concluída.
CREATE UNIQUE INDEX uq_agendamento_usuario_aula_ativo
ON agendamentos (fk_id_cadastro, fk_id_aula)
WHERE status IN ('CONFIRMADO', 'CONCLUIDO');

COMMIT;
