-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 011 - CONTROLE DE MIGRAÇÕES
-- ============================================

BEGIN;

CREATE TABLE schema_migrations (
    versao VARCHAR(20) PRIMARY KEY,
    descricao VARCHAR(150) NOT NULL,
    aplicada_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Registrar as migrações já executadas anteriormente.
INSERT INTO schema_migrations (versao, descricao)
VALUES
    ('001', 'Estrutura inicial e perfis'),
    ('002', 'Perfil obrigatório no cadastro'),
    ('003', 'Criação das modalidades'),
    ('004', 'Criação das aulas'),
    ('005', 'Criação dos agendamentos'),
    ('006', 'Criação dos planos'),
    ('007', 'Criação dos adicionais'),
    ('008', 'Criação das assinaturas'),
    ('009', 'Criação dos professores'),
    ('010', 'Vínculo de professores às aulas');

COMMIT;
