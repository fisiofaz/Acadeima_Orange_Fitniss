const express = require("express");
const bcrypt = require("bcrypt");
const pool = require("../config/database");
const authMiddleware = require("../middleware/authMiddleware");
const autorizarPerfil = require("../middleware/autorizarPerfil");

const router = express.Router();

// Todas as rotas exigem autenticação e perfil ADMIN
router.use(authMiddleware, autorizarPerfil("ADMIN"));

// Cadastro administrativo de professores
router.post("/professores", async (req, res) => {
  const { username, email, senha, especialidade } = req.body;

  // Validar tipos
  if (
    typeof username !== "string" ||
    typeof email !== "string" ||
    typeof senha !== "string" ||
    (especialidade !== undefined && typeof especialidade !== "string")
  ) {
    return res.status(400).json({
      mensagem: "Informe os dados corretamente."
    });
  }

  const nome = username.trim();
  const emailNormalizado = email.trim().toLowerCase();
  const especialidadeNormalizada = especialidade?.trim() || null;

  // Validar campos obrigatórios
  if (!nome || !emailNormalizado || !senha) {
    return res.status(400).json({
      mensagem: "Preencha nome, e-mail e senha."
    });
  }

  if (nome.length < 5 || nome.length > 50) {
    return res.status(400).json({
      mensagem: "O nome deve ter entre 5 e 50 caracteres."
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
    return res.status(400).json({
      mensagem: "Informe um e-mail válido."
    });
  }

  if (senha.length < 8 || senha.length > 72) {
    return res.status(400).json({
      mensagem: "A senha deve ter entre 8 e 72 caracteres."
    });
  }

  if (
    especialidadeNormalizada &&
    especialidadeNormalizada.length > 100
  ) {
    return res.status(400).json({
      mensagem: "A especialidade deve ter no máximo 100 caracteres."
    });
  }

  let client;
  let transacaoIniciada = false;

  try {
    client = await pool.connect();

    await client.query("BEGIN");
    transacaoIniciada = true;

    // Buscar o perfil PROFESSOR
    const perfilResultado = await client.query(
      "SELECT id FROM perfis WHERE nome = 'PROFESSOR'"
    );

    if (perfilResultado.rows.length === 0) {
      throw new Error("Perfil PROFESSOR não encontrado.");
    }

    const perfilId = perfilResultado.rows[0].id;

    // Criptografar senha
    const senhaHash = await bcrypt.hash(senha, 12);

    // Criar usuário
    const usuarioResultado = await client.query(
      `INSERT INTO cadastro
        (username, email, senha, fk_id_perfil)
       VALUES ($1, $2, $3, $4)
       RETURNING id, username, email`,
      [nome, emailNormalizado, senhaHash, perfilId]
    );

    const usuario = usuarioResultado.rows[0];

    // Criar registro de professor
    const professorResultado = await client.query(
      `INSERT INTO professores
        (fk_id_cadastro, especialidade)
       VALUES ($1, $2)
       RETURNING id, especialidade, ativo`,
      [usuario.id, especialidadeNormalizada]
    );

    await client.query("COMMIT");
    transacaoIniciada = false;

    return res.status(201).json({
      mensagem: "Professor cadastrado com sucesso!",
      professor: {
        id: professorResultado.rows[0].id,
        username: usuario.username,
        email: usuario.email,
        especialidade: professorResultado.rows[0].especialidade,
        ativo: professorResultado.rows[0].ativo
      }
    });

  } catch (error) {
    if (client && transacaoIniciada) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Erro ao desfazer transação:", rollbackError);
      }
    }

    if (error.code === "23505") {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    console.error("Erro ao cadastrar professor:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao cadastrar professor."
    });

  } finally {
    if (client) {
      client.release();
    }
  }
});

// Listar professores cadastrados
router.get("/professores", async (req, res) => {
  try {
    const resultado = await pool.query(
      `SELECT
        p.id,
        c.username,
        c.email,
        p.especialidade,
        p.biografia,
        p.ativo,
        p.criado_em
      FROM professores p
      INNER JOIN cadastro c ON c.id = p.fk_id_cadastro
      ORDER BY c.username ASC`
    );

    return res.status(200).json({
      professores: resultado.rows
    });

  } catch (error) {
    console.error("Erro ao listar professores:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao consultar professores."
    });
  }
});

// Editar dados de um professor

router.put("/professores/:id", async (req, res) => {
  const { id } = req.params;
  const { username, email, especialidade, biografia, ativo } = req.body;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      mensagem: "ID de professor inválido."
    });
  }

  if (
    !req.body ||
    typeof req.body !== "object" ||
    Array.isArray(req.body)
  ) {
    return res.status(400).json({
      mensagem: "Informe os dados corretamente."
    });
  }

  if (
    (username !== undefined && typeof username !== "string") ||
    (email !== undefined && typeof email !== "string") ||
    (especialidade !== undefined && especialidade !== null && typeof especialidade !== "string") ||
    (biografia !== undefined && biografia !== null && typeof biografia !== "string") ||
    (ativo !== undefined && typeof ativo !== "boolean")
  ) {
    return res.status(400).json({
      mensagem: "Informe os dados corretamente."
    });
  }

  const nome = username?.trim();
  const emailNormalizado = email?.trim().toLowerCase();

  const especialidadeNormalizada =
    especialidade === undefined ? null : especialidade?.trim() || null;

  const biografiaNormalizada =
    biografia === undefined ? null : biografia?.trim() || null;

  if (nome !== undefined && (nome.length < 5 || nome.length > 50)) {
    return res.status(400).json({
      mensagem: "O nome deve ter entre 5 e 50 caracteres."
    });
  }

  if (
    emailNormalizado !== undefined &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)
  ) {
    return res.status(400).json({
      mensagem: "Informe um e-mail válido."
    });
  }

  if (
    especialidadeNormalizada &&
    especialidadeNormalizada.length > 100
  ) {
    return res.status(400).json({
      mensagem: "A especialidade deve ter no máximo 100 caracteres."
    });
  }

  if (
    biografiaNormalizada !== null &&
    biografiaNormalizada.length > 5000
  ) {
    return res.status(400).json({
      mensagem: "A biografia deve ter no máximo 5000 caracteres."
    });
  }

  const camposEnviados = [
    username,
    email,
    especialidade,
    biografia,
    ativo
  ].some(valor => valor !== undefined);

  if (!camposEnviados) {
    return res.status(400).json({
      mensagem: "Informe pelo menos um campo para atualizar."
    });
  }

  let client;
  let transacaoIniciada = false;

  try {
    client = await pool.connect();

    await client.query("BEGIN");
    transacaoIniciada = true;

    // Atualizar os dados da conta, quando informados
    await client.query(
      `UPDATE cadastro
       SET username = CASE WHEN $1 THEN $2 ELSE username END,
           email = CASE WHEN $3 THEN $4 ELSE email END
       WHERE id = (
         SELECT fk_id_cadastro
         FROM professores
         WHERE id = $5
       )`,
      [
        username !== undefined,
        nome,
        email !== undefined,
        emailNormalizado,
        Number(id)
      ]
    );

    // Atualizar os dados profissionais
    const resultado = await client.query(
      `UPDATE professores
       SET especialidade = CASE WHEN $1 THEN $2 ELSE especialidade END,
           biografia = CASE WHEN $3 THEN $4 ELSE biografia END,
           ativo = CASE WHEN $5 THEN $6 ELSE ativo END
       WHERE id = $7
       RETURNING id, fk_id_cadastro, especialidade,
                 biografia, ativo, criado_em`,
      [
        especialidade !== undefined,
        especialidadeNormalizada,
        biografia !== undefined,
        biografiaNormalizada,
        ativo !== undefined,
        ativo,
        Number(id)
      ]
    );

    if (resultado.rows.length === 0) {
      await client.query("ROLLBACK");
      transacaoIniciada = false;

      return res.status(404).json({
        mensagem: "Professor não encontrado."
      });
    }

    const professor = resultado.rows[0];

    const usuarioResultado = await client.query(
      `SELECT username, email
       FROM cadastro
       WHERE id = $1`,
      [professor.fk_id_cadastro]
    );

    await client.query("COMMIT");
    transacaoIniciada = false;

    return res.status(200).json({
      mensagem: "Professor atualizado com sucesso!",
      professor: {
        id: professor.id,
        username: usuarioResultado.rows[0].username,
        email: usuarioResultado.rows[0].email,
        especialidade: professor.especialidade,
        biografia: professor.biografia,
        ativo: professor.ativo,
        criado_em: professor.criado_em
      }
    });

  } catch (error) {
    if (client && transacaoIniciada) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Erro ao desfazer transação:", rollbackError);
      }
    }

    if (error.code === "23505") {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    console.error("Erro ao atualizar professor:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao atualizar professor."
    });

  } finally {
    if (client) {
      client.release();
    }
  }
});

// Desativar professor
router.patch("/professores/:id/desativar", async (req, res) => {
  const { id } = req.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      mensagem: "ID do professor inválido."
    });
  }

  try {
    const resultado = await pool.query(
      `UPDATE professores
       SET ativo = false
       WHERE id = $1
       RETURNING id, ativo`,
      [Number(id)]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        mensagem: "Professor não encontrado."
      });
    }

    return res.status(200).json({
      mensagem: "Professor desativado com sucesso!",
      professor: resultado.rows[0]
    });
  } catch (erro) {
    console.error("Erro ao desativar professor:", erro);

    return res.status(500).json({
      mensagem: "Erro interno ao desativar professor."
    });
  }
});

// Ativar professor
router.patch("/professores/:id/ativar", async (req, res) => {
  const { id } = req.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      mensagem: "ID do professor inválido."
    });
  }

  try {
    const resultado = await pool.query(
      `UPDATE professores
       SET ativo = true
       WHERE id = $1
       RETURNING id, ativo`,
      [Number(id)]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        mensagem: "Professor não encontrado."
      });
    }

    return res.status(200).json({
      mensagem: "Professor ativado com sucesso!",
      professor: resultado.rows[0]
    });

  } catch (erro) {
    console.error("Erro ao ativar professor:", erro);

    return res.status(500).json({
      mensagem: "Erro interno ao ativar professor."
    });
  }
});

// Listar modalidades e professores disponíveis para cadastro de aulas
router.get("/aulas/opcoes", async (req, res) => {
  try {
    const modalidadesResultado = await pool.query(
      `SELECT id, nome, descricao
       FROM modalidades
       WHERE ativo = true
       ORDER BY nome ASC`
    );

    const professoresResultado = await pool.query(
      `SELECT
        p.id,
        c.username,
        p.especialidade
       FROM professores p
       INNER JOIN cadastro c
         ON c.id = p.fk_id_cadastro
       WHERE p.ativo = true
       ORDER BY c.username ASC`
    );

    return res.status(200).json({
      modalidades: modalidadesResultado.rows,
      professores: professoresResultado.rows
    });

  } catch (error) {
    console.error("Erro ao consultar opções das aulas:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao consultar opções das aulas."
    });
  }
});


// Cadastrar uma nova aula
router.post("/aulas", async (req, res) => {
  const {
    nome,
    fk_id_modalidade,
    fk_id_professor,
    data_aula,
    horario,
    duracao_minutos = 60,
    capacidade = 15
  } = req.body || {};

  // Validar tipos e campos obrigatórios
  if (
    typeof nome !== "string" ||
    !Number.isInteger(fk_id_modalidade) ||
    (fk_id_professor !== undefined &&
      fk_id_professor !== null &&
      !Number.isInteger(fk_id_professor)) ||
    typeof data_aula !== "string" ||
    typeof horario !== "string" ||
    !Number.isInteger(duracao_minutos) ||
    !Number.isInteger(capacidade)
  ) {
    return res.status(400).json({
      mensagem: "Informe os dados da aula corretamente."
    });
  }

  const nomeNormalizado = nome.trim();

  if (!nomeNormalizado || nomeNormalizado.length > 100) {
    return res.status(400).json({
      mensagem: "O nome deve ter entre 1 e 100 caracteres."
    });
  }

  if (fk_id_modalidade <= 0) {
    return res.status(400).json({
      mensagem: "Selecione uma modalidade válida."
    });
  }

  if (fk_id_professor !== undefined &&
      fk_id_professor !== null &&
      fk_id_professor <= 0) {
    return res.status(400).json({
      mensagem: "Selecione um professor válido."
    });
  }

  // Validar data no formato YYYY-MM-DD
  const dataValida = /^\d{4}-\d{2}-\d{2}$/.test(data_aula) &&
    (() => {
      const [ano, mes, dia] = data_aula.split("-").map(Number);
      const data = new Date(Date.UTC(ano, mes - 1, dia));

      return (
        data.getUTCFullYear() === ano &&
        data.getUTCMonth() === mes - 1 &&
        data.getUTCDate() === dia
      );
    })();

  if (!dataValida) {
    return res.status(400).json({
      mensagem: "Informe uma data válida no formato AAAA-MM-DD."
    });
  }

  // Validar horário
  if (!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(horario)) {
    return res.status(400).json({
      mensagem: "Informe um horário válido."
    });
  }

  if (duracao_minutos <= 0 || capacidade <= 0) {
    return res.status(400).json({
      mensagem: "Duração e capacidade devem ser maiores que zero."
    });
  }

  try {
    // Verificar se a modalidade está ativa
    const modalidadeResultado = await pool.query(
      `SELECT id
       FROM modalidades
       WHERE id = $1 AND ativo = true`,
      [fk_id_modalidade]
    );

    if (modalidadeResultado.rows.length === 0) {
      return res.status(400).json({
        mensagem: "Modalidade não encontrada ou inativa."
      });
    }

    // Verificar se o professor está ativo, quando informado
    if (fk_id_professor !== undefined && fk_id_professor !== null) {
      const professorResultado = await pool.query(
        `SELECT id
         FROM professores
         WHERE id = $1 AND ativo = true`,
        [fk_id_professor]
      );

      if (professorResultado.rows.length === 0) {
        return res.status(400).json({
          mensagem: "Professor não encontrado ou inativo."
        });
      }
    }

    const resultado = await pool.query(
      `INSERT INTO aulas (
        fk_id_modalidade,
        nome,
        data_aula,
        horario,
        duracao_minutos,
        capacidade,
        fk_id_professor
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING
        id,
        fk_id_modalidade,
        nome,
        data_aula,
        horario,
        duracao_minutos,
        capacidade,
        status,
        fk_id_professor`,
      [
        fk_id_modalidade,
        nomeNormalizado,
        data_aula,
        horario,
        duracao_minutos,
        capacidade,
        fk_id_professor ?? null
      ]
    );

    return res.status(201).json({
      mensagem: "Aula cadastrada com sucesso!",
      aula: resultado.rows[0]
    });

  } catch (error) {
    console.error("Erro ao cadastrar aula:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao cadastrar aula."
    });
  }
});


// Editar uma aula cadastrada
router.put("/aulas/:id", async (req, res) => {
  const { id } = req.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      mensagem: "ID da aula inválido."
    });
  }

  const {
    nome,
    fk_id_modalidade,
    fk_id_professor,
    data_aula,
    horario,
    duracao_minutos,
    capacidade
  } = req.body || {};

  const campos = [
    nome,
    fk_id_modalidade,
    fk_id_professor,
    data_aula,
    horario,
    duracao_minutos,
    capacidade
  ];

  if (campos.every(valor => valor === undefined)) {
    return res.status(400).json({
      mensagem: "Informe pelo menos um campo para atualizar."
    });
  }

  if (
    (nome !== undefined && typeof nome !== "string") ||
    (fk_id_modalidade !== undefined &&
      !Number.isInteger(fk_id_modalidade)) ||
    (fk_id_professor !== undefined &&
      fk_id_professor !== null &&
      !Number.isInteger(fk_id_professor)) ||
    (data_aula !== undefined && typeof data_aula !== "string") ||
    (horario !== undefined && typeof horario !== "string") ||
    (duracao_minutos !== undefined &&
      !Number.isInteger(duracao_minutos)) ||
    (capacidade !== undefined && !Number.isInteger(capacidade))
  ) {
    return res.status(400).json({
      mensagem: "Informe os dados corretamente."
    });
  }

  const nomeNormalizado = nome?.trim();

  if (
    nomeNormalizado !== undefined &&
    (!nomeNormalizado || nomeNormalizado.length > 100)
  ) {
    return res.status(400).json({
      mensagem: "O nome deve ter entre 1 e 100 caracteres."
    });
  }

  if (
    fk_id_modalidade !== undefined &&
    fk_id_modalidade <= 0
  ) {
    return res.status(400).json({
      mensagem: "Selecione uma modalidade válida."
    });
  }

  if (
    fk_id_professor !== undefined &&
    fk_id_professor !== null &&
    fk_id_professor <= 0
  ) {
    return res.status(400).json({
      mensagem: "Selecione um professor válido."
    });
  }

  if (duracao_minutos !== undefined && duracao_minutos <= 0) {
    return res.status(400).json({
      mensagem: "A duração deve ser maior que zero."
    });
  }

  if (capacidade !== undefined && capacidade <= 0) {
    return res.status(400).json({
      mensagem: "A capacidade deve ser maior que zero."
    });
  }

  if (data_aula !== undefined) {
    const dataValida = /^\d{4}-\d{2}-\d{2}$/.test(data_aula) &&
      (() => {
        const [ano, mes, dia] = data_aula.split("-").map(Number);
        const data = new Date(Date.UTC(ano, mes - 1, dia));

        return (
          data.getUTCFullYear() === ano &&
          data.getUTCMonth() === mes - 1 &&
          data.getUTCDate() === dia
        );
      })();

    if (!dataValida) {
      return res.status(400).json({
        mensagem: "Informe uma data válida no formato AAAA-MM-DD."
      });
    }
  }

  if (
    horario !== undefined &&
    !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(horario)
  ) {
    return res.status(400).json({
      mensagem: "Informe um horário válido."
    });
  }

  let client;

  try {
    client = await pool.connect();
    await client.query("BEGIN");

    // Bloquear a aula durante a atualização
    const aulaAtualResultado = await client.query(
      `SELECT *
       FROM aulas
       WHERE id = $1
       FOR UPDATE`,
      [Number(id)]
    );

    if (aulaAtualResultado.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        mensagem: "Aula não encontrada."
      });
    }

    const aulaAtual = aulaAtualResultado.rows[0];

    if (aulaAtual.status !== "AGENDADA") {
      await client.query("ROLLBACK");

      return res.status(400).json({
        mensagem: "Somente aulas agendadas podem ser editadas."
      });
    }

    // Validar modalidade
    const modalidadeId =
      fk_id_modalidade ?? aulaAtual.fk_id_modalidade;

    if (fk_id_modalidade !== undefined) {
      const modalidadeResultado = await client.query(
        `SELECT id
         FROM modalidades
         WHERE id = $1 AND ativo = true`,
        [modalidadeId]
      );

      if (modalidadeResultado.rows.length === 0) {
        await client.query("ROLLBACK");

        return res.status(400).json({
          mensagem: "Modalidade não encontrada ou inativa."
        });
      }
    }

    // Validar professor
    const professorId =
      fk_id_professor === undefined
        ? aulaAtual.fk_id_professor
        : fk_id_professor;

    if (professorId !== null) {
      const professorResultado = await client.query(
        `SELECT id
         FROM professores
         WHERE id = $1 AND ativo = true`,
        [professorId]
      );

      if (professorResultado.rows.length === 0) {
        await client.query("ROLLBACK");

        return res.status(400).json({
          mensagem: "Professor não encontrado ou inativo."
        });
      }
    }

    // Bloquear alterações de capacidade abaixo das vagas ocupadas
    const agendamentosResultado = await client.query(
      `SELECT COUNT(*)::integer AS total
       FROM agendamentos
       WHERE fk_id_aula = $1
         AND status = 'CONFIRMADO'`,
      [Number(id)]
    );

    const vagasOcupadas = agendamentosResultado.rows[0].total;
    const novaCapacidade = capacidade ?? aulaAtual.capacidade;

    if (novaCapacidade < vagasOcupadas) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        mensagem: `A capacidade não pode ser inferior aos ${vagasOcupadas} agendamentos confirmados.`
      });
    }

    const resultado = await client.query(
      `UPDATE aulas
       SET nome = $1,
           fk_id_modalidade = $2,
           fk_id_professor = $3,
           data_aula = $4,
           horario = $5,
           duracao_minutos = $6,
           capacidade = $7
       WHERE id = $8
       RETURNING *`,
      [
        nomeNormalizado ?? aulaAtual.nome,
        modalidadeId,
        professorId,
        data_aula ?? aulaAtual.data_aula,
        horario ?? aulaAtual.horario,
        duracao_minutos ?? aulaAtual.duracao_minutos,
        novaCapacidade,
        Number(id)
      ]
    );

    await client.query("COMMIT");

    return res.status(200).json({
      mensagem: "Aula atualizada com sucesso!",
      aula: resultado.rows[0]
    });

  } catch (error) {
    if (client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Erro ao desfazer transação:", rollbackError);
      }
    }

    console.error("Erro ao atualizar aula:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao atualizar aula."
    });

  } finally {
    if (client) {
      client.release();
    }
  }
});

 // Listar aulas cadastradas
router.get("/aulas", async (req, res) => {
  try {
    const resultado = await pool.query(
      `SELECT
        a.id,
        a.nome,
        a.data_aula,
        a.horario,
        a.duracao_minutos,
        a.capacidade,
        a.status,
        a.fk_id_modalidade,
        m.nome AS modalidade,
        a.fk_id_professor,
        c.username AS professor,
        COUNT(ag.id) FILTER (
          WHERE ag.status = 'CONFIRMADO'
        )::integer AS vagas_ocupadas
      FROM aulas a
      INNER JOIN modalidades m
        ON m.id = a.fk_id_modalidade
      LEFT JOIN professores p
        ON p.id = a.fk_id_professor
      LEFT JOIN cadastro c
        ON c.id = p.fk_id_cadastro
      LEFT JOIN agendamentos ag
        ON ag.fk_id_aula = a.id
      GROUP BY
        a.id,
        m.nome,
        c.username
      ORDER BY
        a.data_aula ASC,
        a.horario ASC`
    );

    return res.status(200).json({
      aulas: resultado.rows
    });

  } catch (error) {
    console.error("Erro ao listar aulas:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao consultar aulas."
    });
  }
});

// Cancelar uma aula
router.patch("/aulas/:id/cancelar", async (req, res) => {
  const { id } = req.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      mensagem: "ID da aula inválido."
    });
  }

  let client;

  try {
    client = await pool.connect();

    await client.query("BEGIN");

    const aulaAtual = await client.query(
      `SELECT id, nome, status
       FROM aulas
       WHERE id = $1
       FOR UPDATE`,
      [Number(id)]
    );

    if (aulaAtual.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        mensagem: "Aula não encontrada."
      });
    }

    if (aulaAtual.rows[0].status !== "AGENDADA") {
      await client.query("ROLLBACK");

      return res.status(400).json({
        mensagem: "Somente aulas agendadas podem ser canceladas."
      });
    }

    const resultado = await client.query(
      `UPDATE aulas
       SET status = 'CANCELADA'
       WHERE id = $1
       RETURNING id, nome, status`,
      [Number(id)]
    );

    await client.query("COMMIT");

    return res.status(200).json({
      mensagem: "Aula cancelada com sucesso!",
      aula: resultado.rows[0]
    });

  } catch (error) {
    if (client) {
      await client.query("ROLLBACK").catch(() => {});
    }

    console.error("Erro ao cancelar:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao cancelar."
    });

  } finally {
    if (client) {
      client.release();
    }
  }
});

// Concluir uma aula
router.patch("/aulas/:id/concluir", async (req, res) => {
  const { id } = req.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      mensagem: "ID da aula inválido."
    });
  }

  let client;

  try {
    client = await pool.connect();

    await client.query("BEGIN");

    const aulaAtual = await client.query(
      `SELECT id, nome, status
       FROM aulas
       WHERE id = $1
       FOR UPDATE`,
      [Number(id)]
    );

    if (aulaAtual.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        mensagem: "Aula não encontrada."
      });
    }

    if (aulaAtual.rows[0].status !== "AGENDADA") {
      await client.query("ROLLBACK");

      return res.status(400).json({
        mensagem: "Somente aulas agendadas podem ser concluídas."
      });
    }

    const resultado = await client.query(
      `UPDATE aulas
       SET status = 'CONCLUIDA'
       WHERE id = $1
       RETURNING id, nome, status`,
      [Number(id)]
    );

    await client.query("COMMIT");

    return res.status(200).json({
      mensagem: "Aula concluída com sucesso!",
      aula: resultado.rows[0]
    });

  } catch (error) {
    if (client) {
      await client.query("ROLLBACK").catch(() => {});
    }

    console.error("Erro ao concluir:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao concluir."
    });

  } finally {
    if (client) {
      client.release();
    }
  }
});

// ==========================================
// GERENCIAMENTO DE ALUNOS
// ==========================================

// Listar alunos cadastrados
router.get("/alunos", async (req, res) => {
  try {
    const resultado = await pool.query(
      `SELECT
          id,
          username,
          email,
          criado_em
       FROM cadastro
       WHERE fk_id_perfil = 2
       ORDER BY username ASC`
    );

    return res.status(200).json({
      alunos: resultado.rows
    });

  } catch (error) {
    console.error("Erro ao listar alunos:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao listar alunos."
    });
  }
});

// Editar dados de um aluno
router.put("/alunos/:id", async (req, res) => {
  const { id } = req.params;
  const { username, email } = req.body;

  try {
    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        mensagem: "ID do aluno inválido."
      });
    }

    if (
      typeof username !== "string" ||
      typeof email !== "string" ||
      !username.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        mensagem: "Nome e e-mail são obrigatórios."
      });
    }

    const nome = username.trim();
    const emailNormalizado = email.trim().toLowerCase();

    if (nome.length > 50) {
      return res.status(400).json({
        mensagem: "O nome deve ter no máximo 50 caracteres."
      });
    }

    if (
      emailNormalizado.length > 255 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)
    ) {
      return res.status(400).json({
        mensagem: "Informe um e-mail válido."
      });
    }

    const resultado = await pool.query(
      `UPDATE cadastro
       SET username = $1,
           email = $2
       WHERE id = $3
         AND fk_id_perfil = 2
       RETURNING id, username, email, criado_em`,
      [nome, emailNormalizado, Number(id)]
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({
        mensagem: "Aluno não encontrado."
      });
    }

    return res.status(200).json({
      mensagem: "Aluno atualizado com sucesso!",
      aluno: resultado.rows[0]
    });

  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    console.error("Erro ao atualizar aluno:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao atualizar aluno."
    });
  }
});

module.exports = router;

