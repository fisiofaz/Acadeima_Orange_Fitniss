-- ============================================
-- ORANGE FITNESS
-- MIGRAÇÃO 010 - VINCULAR PROFESSORES ÀS AULAS
-- ============================================

BEGIN;

ALTER TABLE aulas
ADD COLUMN fk_id_professor INTEGER;

ALTER TABLE aulas
ADD CONSTRAINT fk_aulas_professor
FOREIGN KEY (fk_id_professor)
REFERENCES professores(id);

CREATE INDEX idx_aulas_professor
ON aulas(fk_id_professor);

COMMIT;
