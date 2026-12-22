// ---------- PROTEÇÃO DA PÁGINA DE PAGAMENTO ---------- //

async function verificarSessaoPagamento() {
  const token = sessionStorage.getItem("orange_token");

  if (!token) {
    window.location.replace("loginMembros.html");
    return;
  }

  try {
    const resposta = await fetch("http://localhost:3000/api/auth/me", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!resposta.ok) {
      throw new Error("Sessão inválida.");
    }

    const dados = await resposta.json();

    if (dados.usuario.perfil !== "ALUNO") {
      window.location.replace("loginMembros.html");
      return;
    }

  } catch (error) {
    sessionStorage.removeItem("orange_token");
    sessionStorage.removeItem("orange_usuario");

    window.location.replace("loginMembros.html");
  }
}

verificarSessaoPagamento();
