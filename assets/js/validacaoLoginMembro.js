// ---------- ELEMENTOS DO FORMULÁRIO ---------- //
const registerForm = document.getElementById("register-form");
const loginForm = document.getElementById("b-form");
const loginEmailInput = document.getElementById("login-email");
const loginPasswordInput = document.getElementById("login-password");
const loginMessage = document.getElementById("login-message");

const usernameInput = document.getElementById("username");
const emailInput = document.getElementById("email");
const senhaInput = document.getElementById("senha");
const confirmaSenhaInput = document.getElementById("confirma-senha");

const usernameHelper = document.getElementById("username-helper");
const emailHelper = document.getElementById("email-helper");
const senhaHelper = document.getElementById("senha-helper");
const confirmaSenhaHelper = document.getElementById("confirma-senha-helper");

// ---------- ESTADO DA VALIDAÇÃO ---------- //
const inputsCorretos = {
  username: false,
  email: false,
  senha: false,
  confirmaSenha: false
};

// ---------- FUNÇÕES DE ESTILIZAÇÃO ---------- //
function estilizarInputCorreto(input, helper) {
  helper.classList.remove("visible");
  input.classList.remove("error");
  input.classList.add("correct");
}

function estilizarInputIncorreto(input, helper, mensagem) {
  helper.textContent = mensagem;
  helper.classList.add("visible");
  input.classList.add("error");
  input.classList.remove("correct");
}

// ---------- VALIDAÇÃO DO NOME ---------- //
function validarUsername() {
  const valor = usernameInput.value.trim();

  if (valor.length < 5) {
    estilizarInputIncorreto(
      usernameInput,
      usernameHelper,
      "Seu nome de usuário precisa ter pelo menos 5 caracteres."
    );

    inputsCorretos.username = false;
    return false;
  }

  estilizarInputCorreto(usernameInput, usernameHelper);
  inputsCorretos.username = true;
  return true;
}

// ---------- VALIDAÇÃO DO E-MAIL ---------- //
function validarEmail() {
  const valor = emailInput.value.trim();

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);

  if (!emailValido) {
    estilizarInputIncorreto(
      emailInput,
      emailHelper,
      "Digite um endereço de e-mail válido."
    );

    inputsCorretos.email = false;
    return false;
  }

  estilizarInputCorreto(emailInput, emailHelper);
  inputsCorretos.email = true;
  return true;
}

// ---------- VALIDAÇÃO DA SENHA ---------- //
function validarSenha() {
  const valor = senhaInput.value;

  if (valor.length < 8) {
    estilizarInputIncorreto(
      senhaInput,
      senhaHelper,
      "A senha deve ter pelo menos 8 caracteres."
    );

    inputsCorretos.senha = false;
    return false;
  }

  if (!/\d/.test(valor)) {
    estilizarInputIncorreto(
      senhaInput,
      senhaHelper,
      "A senha deve conter pelo menos um número."
    );

    inputsCorretos.senha = false;
    return false;
  }

  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]+/.test(valor)) {
    estilizarInputIncorreto(
      senhaInput,
      senhaHelper,
      "A senha deve conter pelo menos um caractere especial."
    );

    inputsCorretos.senha = false;
    return false;
  }

  estilizarInputCorreto(senhaInput, senhaHelper);
  inputsCorretos.senha = true;

  return true;
}

// ---------- CONFIRMAÇÃO DA SENHA ---------- //
function validarConfirmaSenha() {
  const valor = confirmaSenhaInput.value;

  if (!valor || valor !== senhaInput.value) {
    estilizarInputIncorreto(
      confirmaSenhaInput,
      confirmaSenhaHelper,
      "As senhas precisam ser iguais."
    );

    inputsCorretos.confirmaSenha = false;
    return false;
  }

  estilizarInputCorreto(confirmaSenhaInput, confirmaSenhaHelper);
  inputsCorretos.confirmaSenha = true;

  return true;
}

// ---------- EVENTOS DE VALIDAÇÃO ---------- //
usernameInput.addEventListener("input", validarUsername);
emailInput.addEventListener("input", validarEmail);
senhaInput.addEventListener("input", () => {
  validarSenha();

  if (confirmaSenhaInput.value) {
    validarConfirmaSenha();
  }
});

confirmaSenhaInput.addEventListener("input", validarConfirmaSenha);

// ---------- ENVIO DO CADASTRO ---------- //
const registerMessage = document.getElementById("register-message");

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const usernameValido = validarUsername();
  const emailValido = validarEmail();
  const senhaValida = validarSenha();
  const confirmacaoValida = validarConfirmaSenha();

  if (
    !usernameValido ||
    !emailValido ||
    !senhaValida ||
    !confirmacaoValida
  ) {
    alert("Verifique os campos e corrija os dados informados.");
    return;
  }

  try {
    registerMessage.textContent = "Realizando cadastro...";
    registerMessage.classList.add("visible");

    const resposta = await fetch("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        username: usernameInput.value.trim(),
        email: emailInput.value.trim(),
        senha: senhaInput.value,
        confirmaSenha: confirmaSenhaInput.value
      })
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.mensagem || "Não foi possível realizar o cadastro.");
    }

    registerMessage.textContent = dados.mensagem;

    registerForm.reset();

  } catch (error) {
    registerMessage.textContent = error.message;
    registerMessage.classList.add("visible");
  }
});

// ---------- ENVIO DO LOGIN ---------- //
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = loginEmailInput.value.trim();
  const senha = loginPasswordInput.value;

  if (!email || !senha) {
    loginMessage.textContent = "Informe seu e-mail e sua senha.";
    loginMessage.classList.add("visible");
    return;
  }

  try {
    loginMessage.textContent = "Verificando seus dados...";
    loginMessage.classList.add("visible");

    const resposta = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        senha
      })
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.mensagem || "Não foi possível realizar o login.");
    }

    sessionStorage.setItem("orange_token", dados.token);
    sessionStorage.setItem("orange_usuario", JSON.stringify(dados.usuario));

    // Redirecionar conforme o perfil
    if (dados.usuario.perfil === "ADMIN") {
      window.location.href = "admin.html";
    } else {
      window.location.href = "membros.html";
    }

  } catch (error) {
    loginMessage.textContent = error.message;
    loginMessage.classList.add("visible");
  }
});

// ---------- MOSTRAR E OCULTAR SENHA ---------- //
document.querySelectorAll(".password-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const inputId = button.getAttribute("aria-controls");
    const input = document.getElementById(inputId);

    if (!input) return;

    const mostrarSenha = input.type === "password";

    input.type = mostrarSenha ? "text" : "password";

    button.setAttribute("aria-pressed", String(mostrarSenha));
    button.setAttribute(
      "aria-label",
      mostrarSenha ? "Ocultar senha" : "Mostrar senha"
    );
  });
});
