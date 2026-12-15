const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../config/database");
const authMiddleware = require("../middleware/authMiddleware");
const { rateLimit } = require("express-rate-limit");

const router = express.Router();

// Limitar tentativas de autenticação
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    mensagem: "Muitas tentativas. Aguarde 15 minutos e tente novamente."
  }
});

// Cadastro de usuário
router.post("/register", authLimiter, async (req, res) => {
  try {
    const { username, email, senha, confirmaSenha } = req.body;

    // Validar os tipos dos campos recebidos
    if (
      typeof username !== "string" ||
      typeof email !== "string" ||
      typeof senha !== "string" ||
      typeof confirmaSenha !== "string"
    ) {
      return res.status(400).json({
        mensagem: "Informe os dados corretamente."
      });
    }

    // Verificar campos obrigatórios
    if (
      !username.trim() ||
      !email.trim() ||
      !senha ||
      !confirmaSenha
    ) {
      return res.status(400).json({
        mensagem: "Preencha todos os campos."
      });
    }

    const nome = username.trim();
    const emailNormalizado = email.trim().toLowerCase();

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

    if (senha !== confirmaSenha) {
      return res.status(400).json({
        mensagem: "As senhas não coincidem."
      });
    }

    // Verificar se o e-mail já está cadastrado
    const usuarioExistente = await pool.query(
      "SELECT id FROM cadastro WHERE email = $1",
      [emailNormalizado]
    );

    if (usuarioExistente.rows.length > 0) {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    // Proteger a senha
    const senhaHash = await bcrypt.hash(senha, 12);

    // Salvar usuário no banco
    const resultado = await pool.query(
      `INSERT INTO cadastro (username, email, senha, fk_id_perfil)
      VALUES ($1, $2, $3, 2)
      RETURNING id, username, email, fk_id_perfil, criado_em`,
      [nome, emailNormalizado, senhaHash]
    );

    const usuario = resultado.rows[0];

    return res.status(201).json({
      mensagem: "Cadastro realizado com sucesso!",
      usuario
    });

  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    console.error("Erro no cadastro:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao realizar cadastro."
    });
  }
});

// Login de usuário
router.post("/login", authLimiter, async (req, res) => {
  try {
    const { email, senha } = req.body;

    // Validar os tipos dos campos
    if (
      typeof email !== "string" ||
      typeof senha !== "string"
    ) {
      return res.status(400).json({
        mensagem: "Informe o e-mail e a senha corretamente."
      });
    }

    // Verificar campos obrigatórios
    if (!email.trim() || !senha) {
      return res.status(400).json({
        mensagem: "Informe o e-mail e a senha."
      });
    }

    const emailNormalizado = email.trim().toLowerCase();

    // Buscar usuário pelo e-mail
    const resultado = await pool.query(
      `SELECT
        c.id,
        c.username,
        c.email,
        c.senha,
        p.nome AS perfil
      FROM cadastro c
      INNER JOIN perfis p ON p.id = c.fk_id_perfil
      WHERE c.email = $1`,
      [emailNormalizado]
    );

    if (resultado.rows.length === 0) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos."
      });
    }

    const usuario = resultado.rows[0];

    // Comparar senha informada com o hash armazenado
    const senhaValida = await bcrypt.compare(
      senha,
      usuario.senha
    );

    if (!senhaValida) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos."
      });
    }

    // Gerar token de autenticação
    const token = jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
        perfil: usuario.perfil
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "8h"
      }
    );

    return res.status(200).json({
      mensagem: "Login realizado com sucesso!",
      token,
      usuario: {
        id: usuario.id,
        username: usuario.username,
        email: usuario.email,
        perfil: usuario.perfil
      }
    });

  } catch (error) {
    console.error("Erro no login:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao realizar login."
    });
  }
});

// Verificar se a sessão do usuário continua válida
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const resultado = await pool.query(
      `SELECT
        c.id,
        c.username,
        c.email,
        p.nome AS perfil
      FROM cadastro c
      INNER JOIN perfis p ON p.id = c.fk_id_perfil
      WHERE c.id = $1`,
      [req.usuario.id]
    );

    if (resultado.rows.length === 0) {
      return res.status(401).json({
        mensagem: "Usuário não encontrado."
      });
    }

    return res.status(200).json({
      usuario: resultado.rows[0]
    });

  } catch (error) {
    console.error("Erro ao verificar sessão:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao verificar sessão."
    });
  }
});

module.exports = router;
