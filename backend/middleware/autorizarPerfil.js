function autorizarPerfil(...perfisPermitidos) {
  return (req, res, next) => {
    if (!req.usuario || !perfisPermitidos.includes(req.usuario.perfil)) {
      return res.status(403).json({
        mensagem: "Você não tem permissão para acessar este recurso."
      });
    }

    next();
  };
}

module.exports = autorizarPerfil;