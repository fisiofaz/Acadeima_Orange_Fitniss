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

    // ==========================================
    // GERENCIAMENTO DE AULAS
    // ==========================================

    const addClassButton = document.getElementById("addClassButton");
    const classesTableBody = document.getElementById("classesTableBody");
    const classesMessage = document.getElementById("classesMessage");

    const classDialog = document.getElementById("classDialog");
    const classForm = document.getElementById("classForm");
    const cancelClassButton = document.getElementById("cancelClassButton");

    // Elementos do formulário de edição de aulas
    const editClassDialog = document.getElementById("editClassDialog");
    const editClassForm = document.getElementById("editClassForm");
    const cancelEditClassButton = document.getElementById("cancelEditClassButton");

    // GERENCIAMENTO DE ALUNOS
    const studentsTableBody = document.getElementById("studentsTableBody");
    const studentsMessage = document.getElementById("studentsMessage");

    // Modal de detalhes do aluno
    const studentDetailsDialog = document.getElementById("studentDetailsDialog");
    const closeStudentDetails = document.getElementById("closeStudentDetails");

    closeStudentDetails.addEventListener("click", () => {
        studentDetailsDialog.close();
    });

    // Modal de edição do aluno
    const editStudentDialog = document.getElementById("editStudentDialog");
    const editStudentForm = document.getElementById("editStudentForm");
    const cancelEditStudent = document.getElementById("cancelEditStudent");

    cancelEditStudent.addEventListener("click", () => {
        editStudentDialog.close();
    });

    editStudentForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const alunoId = document.getElementById("editStudentId").value;

        const alunoAtualizado = {
            username: document.getElementById("editStudentName").value.trim(),
            email: document.getElementById("editStudentEmail").value.trim()
        };

        try {
            const resposta = await fetch(
                `${API_URL}/api/admin/alunos/${alunoId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(alunoAtualizado)
                }
            );

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(dados.mensagem || "Erro ao atualizar aluno.");
            }

            editStudentDialog.close();
            editStudentForm.reset();

            studentsMessage.textContent = "Aluno atualizado com sucesso!";
            studentsMessage.style.color = "#16a34a";

            await carregarAlunos(token);

        } catch (erro) {
            studentsMessage.textContent = erro.message;
            studentsMessage.style.color = "#dc2626";
        }
    });

    // Abrir formulário de cadastro de aulas
    if (addClassButton && classDialog && classForm) {
      addClassButton.addEventListener("click", () => {
        classForm.reset();
        classDialog.showModal();
      });
    }

    // Fechar formulário de cadastro de aulas
    if (cancelClassButton && classDialog) {
      cancelClassButton.addEventListener("click", () => {
        classDialog.close();
      });
    }

    // Fechar formulário de edição de aulas
    if (cancelEditClassButton && editClassDialog) {
      cancelEditClassButton.addEventListener("click", () => {
        editClassDialog.close();
      });
    }

    // Cadastrar nova aula
    if (classForm) {
      classForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const botaoEnviar = classForm.querySelector('button[type="submit"]');

        const novaAula = {
          nome: document.getElementById("className").value.trim(),
          fk_id_modalidade: Number(document.getElementById("classModality").value),
          fk_id_professor: document.getElementById("classTeacher").value
            ? Number(document.getElementById("classTeacher").value)
            : null,
          data_aula: document.getElementById("classDate").value,
          horario: document.getElementById("classTime").value,
          duracao_minutos: Number(document.getElementById("classDuration").value),
          capacidade: Number(document.getElementById("classCapacity").value)
        };

        try {
          botaoEnviar.disabled = true;
          botaoEnviar.textContent = "Cadastrando...";

          const resposta = await fetch(`${API_URL}/api/admin/aulas`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(novaAula)
          });

          const dados = await resposta.json();

          if (!resposta.ok) {
            throw new Error(dados.mensagem || "Não foi possível cadastrar a aula.");
          }

          classDialog.close();
          classForm.reset();

          classesMessage.textContent = "Aula cadastrada com sucesso!";
          classesMessage.style.color = "green";

          await carregarAulas(token);

        } catch (erro) {
          console.error("Erro ao cadastrar aula:", erro);

          classesMessage.textContent = erro.message;
          classesMessage.style.color = "red";

        } finally {
          botaoEnviar.disabled = false;
          botaoEnviar.textContent = "Cadastrar aula";
        }
      });
    }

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

    // Salvar alterações da aula
    if (editClassForm) {
      editClassForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const aulaId = document.getElementById("editClassId").value;

        const botaoEnviar = editClassForm.querySelector(
          'button[type="submit"]'
        );

        const aulaAtualizada = {
          nome: document.getElementById("editClassName").value.trim(),
          fk_id_modalidade: Number(
            document.getElementById("editClassModality").value
          ),
          fk_id_professor: document.getElementById("editClassTeacher").value
            ? Number(document.getElementById("editClassTeacher").value)
            : null,
          data_aula: document.getElementById("editClassDate").value,
          horario: document.getElementById("editClassTime").value,
          duracao_minutos: Number(
            document.getElementById("editClassDuration").value
          ),
          capacidade: Number(
            document.getElementById("editClassCapacity").value
          )
        };

        try {
          botaoEnviar.disabled = true;
          botaoEnviar.textContent = "Salvando...";

          const resposta = await fetch(
            `${API_URL}/api/admin/aulas/${aulaId}`,
            {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
              },
              body: JSON.stringify(aulaAtualizada)
            }
          );

          const dados = await resposta.json();

          if (!resposta.ok) {
            throw new Error(
              dados.mensagem || "Não foi possível atualizar a aula."
            );
          }

          editClassDialog.close();
          editClassForm.reset();

          classesMessage.textContent = "Aula atualizada com sucesso!";
          classesMessage.style.color = "green";

          await carregarAulas(token);

        } catch (erro) {
          console.error("Erro ao atualizar aula:", erro);

          classesMessage.textContent = erro.message;
          classesMessage.style.color = "red";

        } finally {
          botaoEnviar.disabled = false;
          botaoEnviar.textContent = "Salvar alterações";
        }
      });
    }

    // Carregar professores cadastrados
    await carregarProfessores(token);

    // Carregar opções para cadastro de aulas
    await carregarOpcoesAulas(token);

    // Carregar aulas cadastradas
    await carregarAulas(token);

    // Carregar alunos cadastrados
    await carregarAlunos(token);

  } catch (erro) {
    console.error("Erro na autenticação:", erro);

    sessionStorage.removeItem("orange_token");
    sessionStorage.removeItem("orange_usuario");

    window.location.href = "./loginMembros.html";
  }
});

// carregar professores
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

// Carregar modalidades e professores disponíveis para aulas
async function carregarOpcoesAulas(token) {
  const modalidadeSelect = document.getElementById("classModality");
  const professorSelect = document.getElementById("classTeacher");
  const editModalidadeSelect = document.getElementById("editClassModality");
  const editProfessorSelect = document.getElementById("editClassTeacher");

  if (!modalidadeSelect || !professorSelect) return;

  try {
    const resposta = await fetch(`${API_URL}/api/admin/aulas/opcoes`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.mensagem || "Não foi possível carregar as opções das aulas.");
    }

    modalidadeSelect.innerHTML =
      '<option value="">Selecione uma modalidade</option>';

    professorSelect.innerHTML =
      '<option value="">Sem professor definido</option>';

    editModalidadeSelect.innerHTML =
      '<option value="">Selecione uma modalidade</option>';

    editProfessorSelect.innerHTML =
      '<option value="">Sem professor definido</option>';

    dados.modalidades.forEach((modalidade) => {
      const opcao = document.createElement("option");
      opcao.value = modalidade.id;
      opcao.textContent = modalidade.nome;
      modalidadeSelect.appendChild(opcao);
    });

    dados.professores.forEach((professor) => {
      const opcao = document.createElement("option");
      opcao.value = professor.id;
      opcao.textContent = `${professor.username} - ${professor.especialidade}`;
      professorSelect.appendChild(opcao);
    });

    // Preencher modalidades do formulário de edição
    dados.modalidades.forEach((modalidade) => {
      const opcao = document.createElement("option");
      opcao.value = modalidade.id;
      opcao.textContent = modalidade.nome;
      editModalidadeSelect.appendChild(opcao);
    });

    // Preencher professores do formulário de edição
    dados.professores.forEach((professor) => {
      const opcao = document.createElement("option");
      opcao.value = professor.id;
      opcao.textContent = `${professor.username} - ${professor.especialidade}`;
      editProfessorSelect.appendChild(opcao);
    });

  } catch (erro) {
    console.error("Erro ao carregar opções das aulas:", erro);

    const mensagem = document.getElementById("classesMessage");

    if (mensagem) {
      mensagem.textContent = erro.message;
      mensagem.style.color = "red";
    }
  }
}

// Carregar aulas cadastradas
async function carregarAulas(token) {
  const tabela = document.getElementById("classesTableBody");
  const mensagem = document.getElementById("classesMessage");

  if (!tabela) return;

  try {
    const resposta = await fetch(`${API_URL}/api/admin/aulas`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.mensagem || "Não foi possível carregar as aulas.");
    }

    tabela.innerHTML = "";

    if (dados.aulas.length === 0) {
      tabela.innerHTML = `
        <tr>
          <td colspan="8">Nenhuma aula cadastrada.</td>
        </tr>
      `;
      return;
    }

    dados.aulas.forEach((aula) => {
      const linha = document.createElement("tr");

      const dataFormatada = new Date(aula.data_aula)
        .toLocaleDateString("pt-BR", { timeZone: "UTC" });

      const vagasDisponiveis = aula.capacidade - aula.vagas_ocupadas;

      linha.innerHTML = `
        <td>${aula.nome}</td>
        <td>${aula.modalidade}</td>
        <td>${aula.professor || "Não definido"}</td>
        <td>${dataFormatada}</td>
        <td>${aula.horario.substring(0, 5)}</td>
        <td>${vagasDisponiveis} / ${aula.capacidade}</td>
        <td>
            <span class="class-status status-${aula.status.toLowerCase()}">
                ${aula.status}
            </span>
        </td>
        <td class="class-actions"></td>
      `;

      // Botão de edição
      const acoes = linha.querySelector(".class-actions");

      const editarButton = document.createElement("button");
      editarButton.type = "button";
      editarButton.textContent = "Editar";
      editarButton.classList.add("btn-edit-class");

      // Somente aulas agendadas podem ser editadas
      editarButton.disabled = aula.status !== "AGENDADA";

      editarButton.addEventListener("click", () => {
        document.getElementById("editClassId").value = aula.id;
        document.getElementById("editClassName").value = aula.nome;
        document.getElementById("editClassModality").value =
          aula.fk_id_modalidade;
        document.getElementById("editClassTeacher").value =
          aula.fk_id_professor || "";
        document.getElementById("editClassDate").value =
          aula.data_aula.substring(0, 10);
        document.getElementById("editClassTime").value =
          aula.horario.substring(0, 5);
        document.getElementById("editClassDuration").value =
          aula.duracao_minutos;
        document.getElementById("editClassCapacity").value =
          aula.capacidade;

        editClassDialog.showModal();
      });

      acoes.appendChild(editarButton);

      const cancelarButton = document.createElement("button");
      cancelarButton.type = "button";
      cancelarButton.textContent = "Cancelar";
      cancelarButton.classList.add("btn-cancel-class");
      cancelarButton.disabled = aula.status !== "AGENDADA";

      cancelarButton.addEventListener("click", async () => {
          const confirmar = confirm(
              `Deseja realmente cancelar a aula "${aula.nome}"?`
          );

          if (!confirmar) return;

          try {
              const resposta = await fetch(
                  `${API_URL}/api/admin/aulas/${aula.id}/cancelar`,
                  {
                      method: "PATCH",
                      headers: {
                          Authorization: `Bearer ${token}`
                      }
                  }
              );

              const dados = await resposta.json();

              if (!resposta.ok) {
                  throw new Error(dados.mensagem || "Erro ao cancelar.");
              }

              alert("Aula cancelada com sucesso!");
              await carregarAulas(token);

          } catch (erro) {
              alert(erro.message);
          }
      });

      acoes.appendChild(cancelarButton);

      const concluirButton = document.createElement("button");
      concluirButton.type = "button";
      concluirButton.textContent = "Concluir";
      concluirButton.classList.add("btn-complete-class");
      concluirButton.disabled = aula.status !== "AGENDADA";

      concluirButton.addEventListener("click", async () => {
          const confirmar = confirm(
              `Deseja realmente concluir a aula "${aula.nome}"?`
          );

          if (!confirmar) return;

          try {
              const resposta = await fetch(
                  `${API_URL}/api/admin/aulas/${aula.id}/concluir`,
                  {
                      method: "PATCH",
                      headers: {
                          Authorization: `Bearer ${token}`
                      }
                  }
              );

              const dados = await resposta.json();

              if (!resposta.ok) {
                  throw new Error(dados.mensagem || "Erro ao concluir.");
              }

              alert("Aula concluída com sucesso!");
              await carregarAulas(token);

          } catch (erro) {
              alert(erro.message);
          }
      });

      acoes.appendChild(concluirButton);

      tabela.appendChild(linha);
    });

  } catch (erro) {
    console.error("Erro ao carregar aulas:", erro);

    tabela.innerHTML = `
      <tr>
        <td colspan="8">Erro ao carregar aulas.</td>
      </tr>
    `;

    if (mensagem) {
      mensagem.textContent = erro.message;
      mensagem.style.color = "red";
    }
  }
}

// CARREGAR ALUNOS
async function carregarAlunos(token) {
    const tabela = document.getElementById("studentsTableBody");
    const mensagem = document.getElementById("studentsMessage");

    try {
        const resposta = await fetch(`${API_URL}/api/admin/alunos`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.mensagem || "Erro ao carregar alunos.");
        }

        tabela.innerHTML = "";

        if (dados.alunos.length === 0) {
            tabela.innerHTML = `
                <tr>
                    <td colspan="5">Nenhum aluno cadastrado.</td>
                </tr>
            `;
            return;
        }

        dados.alunos.forEach(aluno => {
            const linha = document.createElement("tr");

            const dataFormatada = new Date(aluno.criado_em)
                .toLocaleDateString("pt-BR");

            linha.innerHTML = `
                <td>${aluno.id}</td>
                <td>${aluno.username}</td>
                <td>${aluno.email}</td>
                <td>${dataFormatada}</td>
                <td class="student-actions"></td>
            `;

            const acoes = linha.querySelector(".student-actions");

            const visualizarButton = document.createElement("button");
            visualizarButton.type = "button";
            visualizarButton.textContent = "Visualizar";
            visualizarButton.classList.add("btn-view-student");

            acoes.appendChild(visualizarButton);

            const editarButton = document.createElement("button");
            editarButton.type = "button";
            editarButton.textContent = "Editar";
            editarButton.classList.add("btn-edit-student");

            acoes.appendChild(editarButton);

            visualizarButton.addEventListener("click", () => {
                document.getElementById("detailStudentId").textContent = aluno.id;
                document.getElementById("detailStudentName").textContent = aluno.username;
                document.getElementById("detailStudentEmail").textContent = aluno.email;
                document.getElementById("detailStudentDate").textContent = dataFormatada;

                document.getElementById("studentDetailsDialog").showModal();
            });

            editarButton.addEventListener("click", () => {
                document.getElementById("editStudentId").value = aluno.id;
                document.getElementById("editStudentName").value = aluno.username;
                document.getElementById("editStudentEmail").value = aluno.email;

                document.getElementById("editStudentDialog").showModal();
            });

            tabela.appendChild(linha);
        });

        mensagem.textContent = "";

    } catch (erro) {
        console.error("Erro ao carregar alunos:", erro);

        mensagem.textContent = erro.message;
        mensagem.style.color = "#dc2626";
    }
}

