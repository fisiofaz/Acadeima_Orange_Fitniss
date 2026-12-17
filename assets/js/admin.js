const API_URL = "http://localhost:3000";

// ==========================================
// ORANGE FITNESS - PAINEL ADMINISTRATIVO
// ==========================================

document.addEventListener("DOMContentLoaded", async () => {
  const token = sessionStorage.getItem("orange_token");
  const usuarioSalvo = sessionStorage.getItem("orange_usuario");

  // Verificar se existe uma sessão
  if (!token || !usuarioSalvo) {
    window.location.href = "./loginMembros.html";
    return;
  }

  try {
    // Validar a sessão diretamente com o backend
    const resposta = await fetch(`${API_URL}/api/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!resposta.ok) {
      throw new Error("Sessão inválida ou expirada.");
    }

    const dados = await resposta.json();
    const usuario = dados.usuario;

    // Permitir acesso somente ao ADMIN
    if (usuario.perfil !== "ADMIN") {
      window.location.href = "./membros.html";
      return;
    }

    // Atualizar nome no cabeçalho
    const adminName = document.getElementById("adminName");

    if (adminName) {
      adminName.textContent = usuario.username;
    }

    // Atualizar dados armazenados
    sessionStorage.setItem("orange_usuario", JSON.stringify(usuario));

    // Configurar botão de saída
    const logoutButton = document.getElementById("logoutButton");

    if (logoutButton) {
      logoutButton.addEventListener("click", () => {
        sessionStorage.removeItem("orange_token");
        sessionStorage.removeItem("orange_usuario");

        window.location.href = "./loginMembros.html";
      });
    }

    console.log("Painel administrativo Orange Fitness iniciado.");

    // ==========================================
    // FORMULÁRIO DE CADASTRO DE PROFESSORES
    // ==========================================

    const teacherDialog = document.getElementById("teacherDialog");
    const addTeacherButton = document.getElementById("addTeacherButton");
    const cancelTeacherButton = document.getElementById("cancelTeacherButton");
    const teacherForm = document.getElementById("teacherForm");
    const editTeacherDialog = document.getElementById("editTeacherDialog");
    const cancelEditTeacherButton = document.getElementById("cancelEditTeacherButton");
    const editTeacherForm = document.getElementById("editTeacherForm");

    // Fechar formulário de edição
    if (cancelEditTeacherButton && editTeacherDialog) {
      cancelEditTeacherButton.addEventListener("click", () => {
        editTeacherDialog.close();
      });
    }

    // Abrir formulário
    if (addTeacherButton && teacherDialog) {
      addTeacherButton.addEventListener("click", () => {
        teacherForm.reset();
        teacherDialog.showModal();
      });
    }

    // Fechar formulário
    if (cancelTeacherButton && teacherDialog) {
      cancelTeacherButton.addEventListener("click", () => {
        teacherDialog.close();
      });
    }

    // Cadastrar novo professor
    if (teacherForm) {
      teacherForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const botaoEnviar = teacherForm.querySelector('button[type="submit"]');
        const mensagem = document.getElementById("teachersMessage");

        const novoProfessor = {
          username: document.getElementById("teacherName").value.trim(),
          email: document.getElementById("teacherEmail").value.trim(),
          senha: document.getElementById("teacherPassword").value,
          especialidade: document.getElementById("teacherSpecialty").value.trim()
        };

        try {
          botaoEnviar.disabled = true;
          botaoEnviar.textContent = "Cadastrando...";

          const resposta = await fetch(`${API_URL}/api/admin/professores`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(novoProfessor)
          });

          const dados = await resposta.json();

          if (!resposta.ok) {
            throw new Error(dados.mensagem || "Não foi possível cadastrar o professor.");
          }

          teacherDialog.close();
          teacherForm.reset();

          mensagem.textContent = "Professor cadastrado com sucesso!";
          mensagem.style.color = "green";

          await carregarProfessores(token);

        } catch (erro) {
          console.error("Erro ao cadastrar professor:", erro);

          mensagem.textContent = erro.message;
          mensagem.style.color = "red";

        } finally {
          botaoEnviar.disabled = false;
          botaoEnviar.textContent = "Cadastrar professor";
        }
      });
    }

    // Salvar alterações do professor
    if (editTeacherForm) {
      editTeacherForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const professorId = document.getElementById("editTeacherId").value;
        const botaoEnviar = editTeacherForm.querySelector('button[type="submit"]');
        const mensagem = document.getElementById("teachersMessage");

        const professorAtualizado = {
          username: document.getElementById("editTeacherName").value.trim(),
          email: document.getElementById("editTeacherEmail").value.trim(),
          especialidade: document.getElementById("editTeacherSpecialty").value.trim() || null,
          biografia: document.getElementById("editTeacherBiography").value.trim() || null
        };

        try {
          botaoEnviar.disabled = true;
          botaoEnviar.textContent = "Salvando...";

          const resposta = await fetch(
            `${API_URL}/api/admin/professores/${professorId}`,
            {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
              },
              body: JSON.stringify(professorAtualizado)
            }
          );

          const dados = await resposta.json();

          if (!resposta.ok) {
            throw new Error(dados.mensagem || "Não foi possível atualizar o professor.");
          }

          editTeacherDialog.close();
          editTeacherForm.reset();

          mensagem.textContent = "Professor atualizado com sucesso!";
          mensagem.style.color = "green";

          await carregarProfessores(token);

        } catch (erro) {
          console.error("Erro ao atualizar professor:", erro);

          mensagem.textContent = erro.message;
          mensagem.style.color = "red";

        } finally {
          botaoEnviar.disabled = false;
          botaoEnviar.textContent = "Salvar alterações";
        }
      });
    }

    // Carregar professores cadastrados
    await carregarProfessores(token);


  } catch (erro) {
    console.error("Erro na autenticação:", erro);

    sessionStorage.removeItem("orange_token");
    sessionStorage.removeItem("orange_usuario");

    window.location.href = "./loginMembros.html";
  }
});


async function carregarProfessores(token) {
  const tabela = document.getElementById("teachersTableBody");
  const mensagem = document.getElementById("teachersMessage");

  if (!tabela) return;

  try {
    const resposta = await fetch(`${API_URL}/api/admin/professores`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!resposta.ok) {
      throw new Error("Não foi possível carregar os professores.");
    }

    const dados = await resposta.json();
    const professores = dados.professores;

    tabela.innerHTML = "";

    if (professores.length === 0) {
      tabela.innerHTML = `
        <tr>
          <td colspan="5">Nenhum professor cadastrado.</td>
        </tr>
      `;
      return;
    }

    professores.forEach((professor) => {
      const linha = document.createElement("tr");

      const nome = document.createElement("td");
      nome.textContent = professor.username;

      const email = document.createElement("td");
      email.textContent = professor.email;

      const especialidade = document.createElement("td");
      especialidade.textContent = professor.especialidade || "Não informada";

      const status = document.createElement("td");
      status.textContent = professor.ativo ? "Ativo" : "Inativo";

      const acoes = document.createElement("td");

      // Botão Editar
      const editarButton = document.createElement("button");
      editarButton.type = "button";
      editarButton.textContent = "Editar";
      editarButton.classList.add("btn-edit-teacher");

      // Botão Desativar
      const desativarButton = document.createElement("button");
      desativarButton.type = "button";
      desativarButton.textContent = "Desativar";
      desativarButton.classList.add("btn-deactivate-teacher");

      // Botão Ativar
      const ativarButton = document.createElement("button");
      ativarButton.type = "button";
      ativarButton.textContent = "Ativar";
      ativarButton.classList.add("btn-activate-teacher");

      // Controlar botões conforme o status
      if (professor.ativo) {
        ativarButton.disabled = true;
      } else {
        desativarButton.disabled = true;
        desativarButton.textContent = "Inativo";
      }

      // Abrir edição
      editarButton.addEventListener("click", () => {
        const editTeacherDialog = document.getElementById("editTeacherDialog");

        document.getElementById("editTeacherId").value = professor.id;
        document.getElementById("editTeacherName").value = professor.username;
        document.getElementById("editTeacherEmail").value = professor.email;
        document.getElementById("editTeacherSpecialty").value =
          professor.especialidade || "";
        document.getElementById("editTeacherBiography").value =
          professor.biografia || "";

        editTeacherDialog.showModal();
      });

      // Desativar professor
      desativarButton.addEventListener("click", async () => {
        if (!confirm(`Deseja realmente desativar o professor ${professor.username}?`)) {
          return;
        }

        try {
          const resposta = await fetch(
            `${API_URL}/api/admin/professores/${professor.id}/desativar`,
            {
              method: "PATCH",
              headers: { Authorization: `Bearer ${token}` }
            }
          );

          const dados = await resposta.json();

          if (!resposta.ok) {
            throw new Error(dados.mensagem || "Não foi possível desativar o professor.");
          }

          mensagem.textContent = dados.mensagem;
          mensagem.style.color = "green";

          await carregarProfessores(token);

        } catch (erro) {
          console.error("Erro ao desativar professor:", erro);
          mensagem.textContent = erro.message;
          mensagem.style.color = "red";
        }
      });

      // Ativar professor
      ativarButton.addEventListener("click", async () => {
        if (!confirm(`Deseja realmente ativar o professor ${professor.username}?`)) {
          return;
        }

        try {
          const resposta = await fetch(
            `${API_URL}/api/admin/professores/${professor.id}/ativar`,
            {
              method: "PATCH",
              headers: { Authorization: `Bearer ${token}` }
            }
          );

          const dados = await resposta.json();

          if (!resposta.ok) {
            throw new Error(dados.mensagem || "Não foi possível ativar o professor.");
          }

          mensagem.textContent = dados.mensagem;
          mensagem.style.color = "green";

          await carregarProfessores(token);

        } catch (erro) {
          console.error("Erro ao ativar professor:", erro);
          mensagem.textContent = erro.message;
          mensagem.style.color = "red";
        }
      });

      // Adicionar os três botões à tabela
      acoes.append(editarButton, desativarButton, ativarButton);

      linha.append(nome, email, especialidade, status, acoes);
      tabela.appendChild(linha);
    });

  } catch (erro) {
    console.error("Erro ao carregar professores:", erro);

    tabela.innerHTML = `
      <tr>
        <td colspan="5">Erro ao carregar professores.</td>
      </tr>
    `;

    if (mensagem) {
      mensagem.textContent = erro.message;
    }
  }
}

