const express = require("express");
const pool = require("../config/database");
const authMiddleware = require("../middleware/authMiddleware");
const autorizarPerfil = require("../middleware/autorizarPerfil");

const router = express.Router();

// Criar agendamento de aula
router.post(
  "/",
  authMiddleware,
  autorizarPerfil("ALUNO"),
  async (req, res) => {
    const { idAula } = req.body;

    if (!Number.isInteger(idAula) || idAula <= 0) {
      return res.status(400).json({
        mensagem: "Informe um ID de aula válido."
      });
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      // Bloquear a aula durante a verificação de vagas
      const aulaResultado = await client.query(
        `SELECT id, nome, data_aula, horario, capacidade, status
         FROM aulas
         WHERE id = $1
         FOR UPDATE`,
        [idAula]
      );

      if (aulaResultado.rows.length === 0) {
        await client.query("ROLLBACK");

        return res.status(404).json({
          mensagem: "Aula não encontrada."
        });
      }

      const aula = aulaResultado.rows[0];

      if (aula.status !== "AGENDADA") {
        await client.query("ROLLBACK");

        return res.status(400).json({
          mensagem: "Esta aula não está disponível para agendamento."
        });
      }

      // Verificar reservas confirmadas
      const vagasResultado = await client.query(
        `SELECT COUNT(*)::int AS total
         FROM agendamentos
         WHERE fk_id_aula = $1
         AND status = 'CONFIRMADO'`,
        [idAula]
      );

      const vagasOcupadas = vagasResultado.rows[0].total;

      if (vagasOcupadas >= aula.capacidade) {
        await client.query("ROLLBACK");

        return res.status(409).json({
          mensagem: "Não há vagas disponíveis nesta aula."
        });
      }

      // Registrar agendamento
      const agendamentoResultado = await client.query(
        `INSERT INTO agendamentos (fk_id_cadastro, fk_id_aula)
         VALUES ($1, $2)
         RETURNING id, fk_id_cadastro, fk_id_aula,
                   status, data_agendamento`,
        [req.usuario.id, idAula]
      );

      await client.query("COMMIT");

      return res.status(201).json({
        mensagem: "Agendamento realizado com sucesso!",
        agendamento: agendamentoResultado.rows[0],
        vagasDisponiveis: aula.capacidade - vagasOcupadas - 1
      });

    } catch (error) {
      await client.query("ROLLBACK");

      if (error.code === "23505") {
        return res.status(409).json({
          mensagem: "Você já possui um agendamento ativo para esta aula."
        });
      }

      console.error("Erro ao realizar agendamento:", error);

      return res.status(500).json({
        mensagem: "Erro interno ao realizar agendamento."
      });

    } finally {
      client.release();
    }
  }
);

module.exports = router;