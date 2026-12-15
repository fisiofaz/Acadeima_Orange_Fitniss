
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Rotas de autenticação
app.use("/api/auth", require("./routes/auth"));

// Rotas de agendamentos
app.use("/api/agendamentos", require("./routes/agendamentos"));

// Rota inicial para testar o servidor
app.get("/", (req, res) => {
  res.status(200).json({
    mensagem: "API Orange Fitness funcionando!",
    status: "online"
  });
});

// Inicialização do servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
