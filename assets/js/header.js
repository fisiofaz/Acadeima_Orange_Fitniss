// Elementos do novo cabeçalho
const navigation = document.querySelector('#headerNavigation');
const openButton = document.querySelector('.nav-button');
const closeButton = document.querySelector('.closebtn');

// Abre o menu
function openNav() {
  if (navigation) {
    navigation.classList.add('is-open');
    openButton?.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
    return;
  }

  // Compatibilidade com páginas que ainda usam o menu antigo
  const oldNavigation = document.getElementById('myNav');

  if (oldNavigation) {
    oldNavigation.style.width = '100%';
  }
}

// Fecha o menu
function closeNav() {
  if (navigation) {
    navigation.classList.remove('is-open');
    openButton?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    return;
  }

  // Compatibilidade com páginas antigas
  const oldNavigation = document.getElementById('myNav');

  if (oldNavigation) {
    oldNavigation.style.width = '0';
  }
}

// Eventos do novo menu
if (navigation && openButton && closeButton) {
  openButton.addEventListener('click', openNav);
  closeButton.addEventListener('click', closeNav);

  // Fecha ao selecionar um link
  navigation.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeNav);
  });

  // Fecha ao pressionar Escape
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeNav();
    }
  });

  // Fecha o menu ao voltar para desktop
  const desktopQuery = window.matchMedia('(min-width: 769px)');

  desktopQuery.addEventListener('change', (event) => {
    if (event.matches) {
      closeNav();
    }
  });
}
