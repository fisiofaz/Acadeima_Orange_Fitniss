-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 016 - REGISTRO DO HISTÓRICO
-- ============================================

BEGIN;

INSERT INTO schema_migrations (versao, descricao)
VALUES
    ('011', 'Criação do controle de migrações'),
    ('012', 'Criação das compras'),
    ('013', 'Criação dos itens de compra'),
    ('014', 'Criação dos pagamentos simulados'),
    ('015', 'Criação do histórico de eventos');

COMMIT;
