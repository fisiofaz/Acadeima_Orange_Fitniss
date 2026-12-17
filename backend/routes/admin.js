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

module.exports = router;

