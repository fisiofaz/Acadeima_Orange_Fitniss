const searchWrapper = document.querySelector('.search-box');

if (searchWrapper) {
  const inputBox = searchWrapper.querySelector('input');
  const sugestBox = searchWrapper.querySelector('.list');
  const icon = searchWrapper.querySelector('.icon');

  if (inputBox && sugestBox && icon ) {
    function openSearch(term) {
      const searchTerm = term.trim();

      if (!searchTerm) return;

      const searchUrl = new URL('https://www.google.com/search');
      searchUrl.searchParams.set('q', searchTerm);

      window.open(searchUrl.toString(), '_blank', 'noopener,noreferrer');
    }

    function showSuggestions(list) {
      sugestBox.replaceChildren();

      const suggestions = list.length ? list : [inputBox.value];

      suggestions.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;

        li.addEventListener('click', () => {
          inputBox.value = item;
          searchWrapper.classList.remove('active');
        });

        sugestBox.appendChild(li);
      });
    }

    inputBox.addEventListener('input', () => {
      const userData = inputBox.value.trim();

      if (!userData) {
        searchWrapper.classList.remove('active');
        sugestBox.replaceChildren();
        return;
      }

      const suggestions = suggestion.filter((item) =>
        item.toLocaleLowerCase().startsWith(userData.toLocaleLowerCase())
      );

      showSuggestions(suggestions);
      searchWrapper.classList.add('active');
    });

     inputBox.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        openSearch(inputBox.value);
      }

      if (event.key === 'Escape') {
        searchWrapper.classList.remove('active');
      }
    });

    icon.addEventListener('click', () => {
      openSearch(inputBox.value);
    });

  }
}
