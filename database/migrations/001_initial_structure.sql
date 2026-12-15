-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 001 - PERFIS E PERMISSÕES
-- ============================================

BEGIN;

-- Perfis disponíveis no sistema
CREATE TABLE IF NOT EXISTS perfis (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(30) NOT NULL UNIQUE,
    descricao VARCHAR(150),
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Relacionamento entre usuários e perfis
ALTER TABLE cadastro
ADD COLUMN IF NOT EXISTS fk_id_perfil INTEGER;

-- Inserir os perfis iniciais
INSERT INTO perfis (nome, descricao)
VALUES
    ('ADMIN', 'Administrador do sistema'),
    ('ALUNO', 'Aluno da academia'),
    ('PROFESSOR', 'Professor da academia')
ON CONFLICT (nome) DO NOTHING;

-- Associar os usuários existentes ao perfil ALUNO
UPDATE cadastro
SET fk_id_perfil = (
    SELECT id FROM perfis WHERE nome = 'ALUNO'
)
WHERE fk_id_perfil IS NULL;

-- Criar relacionamento com a tabela de perfis
ALTER TABLE cadastro
ADD CONSTRAINT fk_cadastro_perfil
FOREIGN KEY (fk_id_perfil)
REFERENCES perfis(id);

COMMIT;