-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 019 - REGISTRAR MIGRAÇÃO 018
-- ============================================

BEGIN;

INSERT INTO schema_migrations (versao, descricao)
VALUES ('018', 'Correção de reservas duplicadas após cancelamento');

COMMIT;
