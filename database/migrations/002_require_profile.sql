-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 002 - PERFIL OBRIGATÓRIO
-- ============================================

BEGIN;

-- Garantir que todo usuário tenha um perfil
ALTER TABLE cadastro
ALTER COLUMN fk_id_perfil SET NOT NULL;

COMMIT;
