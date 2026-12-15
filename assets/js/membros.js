// ---------- PROTEÇÃO DA ÁREA DE MEMBROS ---------- //
async function verificarSessao() {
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

    const welcomeUser = document.getElementById("welcome-user");

    if (welcomeUser) {
      welcomeUser.textContent = `Olá, ${dados.usuario.username}`;
    }

  } catch (error) {
    sessionStorage.removeItem("orange_token");
    sessionStorage.removeItem("orange_usuario");

    window.location.replace("loginMembros.html");
  }
}

verificarSessao();

// ---------- ENCERRAR SESSÃO ---------- //
const logoutButton = document.getElementById("logout-button");

if (logoutButton) {
  logoutButton.addEventListener("click", () => {
    sessionStorage.removeItem("orange_token");
    sessionStorage.removeItem("orange_usuario");

    window.location.replace("loginMembros.html");
  });
}

function addNewClass() {
  const className = document.getElementById('class-name').value.trim();
  const classTime = document.getElementById('class-time').value;
  const dateStart = document.getElementById('date-start').value;

  if (className.trim() && classTime && dateStart) {
    const selectedDate = new Date(`${dateStart}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      alert('Não é possível agendar aulas em datas anteriores a hoje.');
      return;
    }
    const schedule = document.getElementById('schedule');
    
    // Preparar os formatos de data e horário do agendamento
    const [year, month, day] = dateStart.split('-');
    const formattedDate = `${day}/${month}/${year}`;
    const uniqueDateTime = `${dateStart} ${classTime}`;
    const displayDateTime = `${formattedDate} às ${classTime}`;

    // Verificar se já existe um agendamento para a mesma data e hora
    if (!isDuplicateAppointment(uniqueDateTime)) {
      // Div para aula agendada
      const scheduledDiv = document.createElement('div');
      scheduledDiv.classList.add('schedule-scheduled');
      scheduledDiv.dataset.datetime = uniqueDateTime;

      const title = document.createElement('h2');
      title.textContent = className;
      scheduledDiv.appendChild(title);

      const dateParagraph = document.createElement('p');

      const dateLabel = document.createElement('strong');
      dateLabel.textContent = 'Data e Horário:';

      dateParagraph.appendChild(dateLabel);
      dateParagraph.append(` ${displayDateTime}`);

      scheduledDiv.appendChild(dateParagraph);

      const cancelButton = document.createElement('button');
      cancelButton.classList.add('button');
      cancelButton.textContent = 'Cancelar';
      cancelButton.addEventListener('click', function () {
        cancelClass(this);
      });

      scheduledDiv.appendChild(cancelButton);

      // Adicionar a div com aula agendada à div "schedule"
      schedule.appendChild(scheduledDiv);
      document.getElementById('no-class-message').style.display = 'none';
    } else {
      alert('Já existe um agendamento para esse horário.');
    }
  } else {
    alert('Por favor, preencha todos os campos.');
  }
}

function isDuplicateAppointment(uniqueDateTime) {
  const scheduledDivs = document.querySelectorAll('.schedule-scheduled');

  return Array.from(scheduledDivs).some(div =>
    div.dataset.datetime === uniqueDateTime
  );
}

function cancelClass(element) {
  const classItem = element.closest('.schedule-scheduled');
  if (!classItem) {
    return;
  }

  classItem.remove();

  const schedule = document.getElementById('schedule');
  const scheduledClasses = schedule.querySelectorAll('.schedule-scheduled');
  const noClassMessage = document.getElementById('no-class-message');

  noClassMessage.style.display = scheduledClasses.length === 0 ? 'block' : 'none';
}


document.addEventListener('DOMContentLoaded', function () {
  const today = new Date();
  const dd = String(today.getDate()).padStart(2, '0');
  const mm = String(today.getMonth() + 1).padStart(2, '0'); // Mês começa do zero
  const yyyy = today.getFullYear();

  const minDate = `${yyyy}-${mm}-${dd}`;
  document.getElementById('date-start').min = minDate;
});