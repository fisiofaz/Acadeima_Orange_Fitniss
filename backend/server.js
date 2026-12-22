const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Validar configurações obrigatórias
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error(
    "Erro: JWT_SECRET não configurado ou possui menos de 32 caracteres."
  );

  process.exit(1);
}

// Middlewares
app.use(helmet());
app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production"
        ? "https://orangefitness.netlify.app"
        : [
            "http://localhost:5500",
            "http://127.0.0.1:5500"
          ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);
app.use(express.json());

// Rotas de autenticação
app.use("/api/auth", require("./routes/auth"));

// Rotas de agendamentos
app.use("/api/agendamentos", require("./routes/agendamentos"));

// Rotas de compras
app.use("/api/compras", require("./routes/compras"));

// Rotas administrativas
app.use("/api/admin", require("./routes/admin"));

// Rota inicial para testar o servidor
app.get("/", (req, res) => {
  res.status(200).json({
    mensagem: "API Orange Fitness funcionando!",
    status: "online"
  });
});

// Tratamento global de erros
app.use((error, req, res, next) => {
  console.error("Erro interno na API:", error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(error.status || 500).json({
    mensagem:
      error.status && error.status < 500
        ? error.message
        : "Erro interno do servidor. Tente novamente mais tarde."
  });
});

// Inicialização do servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
