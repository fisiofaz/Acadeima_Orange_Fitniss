-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 017 - COMPLETAR HISTÓRICO
-- ============================================

BEGIN;

INSERT INTO schema_migrations (versao, descricao)
VALUES
    ('016', 'Registro das migrações 011 a 015'),
    ('017', 'Complemento do histórico de migrações');

COMMIT;
