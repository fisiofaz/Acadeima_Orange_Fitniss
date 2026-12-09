const searchWrappers = document.querySelectorAll('.search-box');

searchWrappers.forEach((searchWrapper) => {
  const inputBox = searchWrapper.querySelector('.search-text');
  const sugestBox = searchWrapper.querySelector('.list');
  const icon = searchWrapper.querySelector('.icon');

  if (!inputBox || !sugestBox || !icon) return;

  function openSearch(term) {
    const searchTerm = term.trim();

    if (!searchTerm) return;

    const searchUrl = new URL('https://www.google.com/search');
    searchUrl.searchParams.set('q', searchTerm);

    window.open(searchUrl.toString(), '_blank', 'noopener,noreferrer');
  }

  function closeSuggestions() {
    searchWrapper.classList.remove('active');
  }

  function showSuggestions(list) {
    sugestBox.replaceChildren();

    const suggestions = list.length ? list : [inputBox.value];

    suggestions.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;

      li.addEventListener('click', () => {
        inputBox.value = item;
        closeSuggestions();
      });

      sugestBox.appendChild(li);
    });
  }

  inputBox.addEventListener('input', () => {
    const userData = inputBox.value.trim();

    if (!userData) {
      closeSuggestions();
      sugestBox.replaceChildren();
      return;
    }

    const availableSuggestions =
      typeof suggestion !== 'undefined' ? suggestion : [];

    const filteredSuggestions = availableSuggestions.filter((item) =>
      item.toLocaleLowerCase().startsWith(userData.toLocaleLowerCase())
    );

    showSuggestions(filteredSuggestions);
    searchWrapper.classList.add('active');
  });

  inputBox.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      openSearch(inputBox.value);
    }

    if (event.key === 'Escape') {
      closeSuggestions();
    }
  });

  icon.addEventListener('click', () => {
    openSearch(inputBox.value);
  });

  // Permite acionar a pesquisa pelo teclado
  icon.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openSearch(inputBox.value);
    }
  });
});

// Atualiza automaticamente o ano do rodapé
const currentYear = document.querySelector('#currentYear');

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}
