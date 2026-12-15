const express = require("express");
const pool = require("../config/database");
const authMiddleware = require("../middleware/authMiddleware");
const autorizarPerfil = require("../middleware/autorizarPerfil");

const router = express.Router();

// Listar aulas disponíveis para agendamento
router.get(
  "/aulas-disponiveis",
  authMiddleware,
  autorizarPerfil("ALUNO"),
  async (req, res) => {
    try {
      const resultado = await pool.query(
        `SELECT
          a.id,
          a.nome AS nome_aula,
          a.data_aula,
          a.horario,
          a.duracao_minutos,
          a.capacidade,
          m.nome AS modalidade,
          c.username AS nome_professor,
          COUNT(ag.id) FILTER (
            WHERE ag.status = 'CONFIRMADO'
          )::int AS vagas_ocupadas,
          a.capacidade - COUNT(ag.id) FILTER (
            WHERE ag.status = 'CONFIRMADO'
          )::int AS vagas_disponiveis
        FROM aulas a
        INNER JOIN modalidades m
          ON m.id = a.fk_id_modalidade
        LEFT JOIN professores p
          ON p.id = a.fk_id_professor
        LEFT JOIN cadastro c
          ON c.id = p.fk_id_cadastro
        LEFT JOIN agendamentos ag
          ON ag.fk_id_aula = a.id
        WHERE a.status = 'AGENDADA'
          AND a.data_aula >= CURRENT_DATE
        GROUP BY
          a.id,
          a.nome,
          a.data_aula,
          a.horario,
          a.duracao_minutos,
          a.capacidade,
          m.nome,
          c.username
        HAVING a.capacidade - COUNT(ag.id) FILTER (
          WHERE ag.status = 'CONFIRMADO'
        )::int > 0
        ORDER BY a.data_aula ASC, a.horario ASC`,
        []
      );

      return res.status(200).json({
        aulas: resultado.rows
      });

    } catch (error) {
      console.error("Erro ao consultar aulas disponíveis:", error);

      return res.status(500).json({
        mensagem: "Erro interno ao consultar aulas disponíveis."
      });
    }
  }
);

// Listar agendamentos do aluno autenticado
router.get(
  "/",
  authMiddleware,
  autorizarPerfil("ALUNO"),
  async (req, res) => {
    try {
      const resultado = await pool.query(
        `SELECT
          ag.id,
          ag.status,
          ag.data_agendamento,
          ag.data_cancelamento,
          a.id AS id_aula,
          a.nome AS nome_aula,
          a.data_aula,
          a.horario,
          a.duracao_minutos,
          m.nome AS modalidade
        FROM agendamentos ag
        INNER JOIN aulas a ON a.id = ag.fk_id_aula
        INNER JOIN modalidades m ON m.id = a.fk_id_modalidade
        WHERE ag.fk_id_cadastro = $1
        ORDER BY a.data_aula DESC, a.horario DESC`,
        [req.usuario.id]
      );

      return res.status(200).json({
        agendamentos: resultado.rows
      });

    } catch (error) {
      console.error("Erro ao consultar agendamentos:", error);

      return res.status(500).json({
        mensagem: "Erro interno ao consultar agendamentos."
      });
    }
  }
);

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

// Cancelar agendamento de aula
router.patch(
  "/:id/cancelar",
  authMiddleware,
  autorizarPerfil("ALUNO"),
  async (req, res) => {
    const idAgendamento = Number(req.params.id);

    if (!Number.isInteger(idAgendamento) || idAgendamento <= 0) {
      return res.status(400).json({
        mensagem: "Informe um ID de agendamento válido."
      });
    }

    try {
      const resultado = await pool.query(
        `UPDATE agendamentos
         SET status = 'CANCELADO',
             data_cancelamento = CURRENT_TIMESTAMP
         WHERE id = $1
           AND fk_id_cadastro = $2
           AND status = 'CONFIRMADO'
         RETURNING id, fk_id_cadastro, fk_id_aula,
                   status, data_agendamento, data_cancelamento`,
        [idAgendamento, req.usuario.id]
      );

      if (resultado.rows.length === 0) {
        return res.status(404).json({
          mensagem: "Agendamento não encontrado ou não pode ser cancelado."
        });
      }

      return res.status(200).json({
        mensagem: "Agendamento cancelado com sucesso!",
        agendamento: resultado.rows[0]
      });

    } catch (error) {
      console.error("Erro ao cancelar agendamento:", error);

      return res.status(500).json({
        mensagem: "Erro interno ao cancelar agendamento."
      });
    }
  }
);

module.exports = router;
