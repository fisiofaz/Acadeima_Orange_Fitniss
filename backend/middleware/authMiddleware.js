const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        mensagem: "Acesso não autorizado. Faça login."
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.usuario = {
      id: decoded.id,
      email: decoded.email,
      perfil: decoded.perfil
    };

    next();

  } catch (error) {
    return res.status(401).json({
      mensagem: "Token inválido ou expirado. Faça login novamente."
    });
  }
}

module.exports = authMiddleware;