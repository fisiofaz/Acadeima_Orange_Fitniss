const cartItems = [];
let total = 0;

function addToCartAddon(addonName, price) {
  const existingItem = cartItems.some(item =>
    item.name === addonName && item.type === "adicional"
  );

  if (!existingItem) {
    cartItems.push({
      name: addonName,
      price: price,
      type: "adicional"
    });

    total += price;
  }

  updateCart();
}

function removeAddonFromCart(addonName, price) {
  const index = cartItems.findIndex(item =>
    item.name === addonName &&
    Number(item.price) === Number(price) &&
    item.type === "adicional"
  );

  if (index !== -1) {
    cartItems.splice(index, 1);

    total = cartItems.reduce(
      (soma, item) => soma + Number(item.price),
      0
    );

    updateCart();
  }
}

function toggleCheckbox(checkbox) {
  const addonName = checkbox.dataset.addonName;
  const addonPrice = Number(checkbox.dataset.addonPrice);

  if (checkbox.name === "plano") {
    // Remove todos os planos anteriores do carrinho.
    const planosAnteriores = cartItems.filter(item =>
      item.type === "plano" ||
      item.name.startsWith("Plano ")
    );

    planosAnteriores.forEach(plano => {
      const index = cartItems.indexOf(plano);

      if (index !== -1) {
        cartItems.splice(index, 1);
        total -= Number(plano.price);
      }
    });

    // Adiciona o plano selecionado.
    if (checkbox.checked) {
      cartItems.push({
        name: addonName,
        price: addonPrice,
        type: "plano"
      });

      total += addonPrice;
    }

    updateCart();
    return;
  }

  if (checkbox.checked) {
    addToCartAddon(addonName, addonPrice);
  } else {
    removeAddonFromCart(addonName, addonPrice);
  }
}

// Função para atualizar visualmente o carrinho na interface
function updateCart() {
  const cartElement = document.getElementById("cart");
  const totalElement = document.getElementById("total");

  if (!cartElement || !totalElement) {
    return;
  }

  cartElement.innerHTML = "";
  cartItems.forEach(item => {
    const listItem = document.createElement("li");
    listItem.innerHTML = `
      <span>${item.name}</span>
      <strong>R$ ${item.price.toFixed(2).replace(".", ",")}/mês</strong>
    `;
    cartElement.appendChild(listItem);
  });

  totalElement.textContent = total.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

  salvarCarrinhoNoLocalStorage();
}

// Função para salvar os dados do carrinho no localStorage
function salvarCarrinhoNoLocalStorage() {
  localStorage.setItem('itensCarrinho', JSON.stringify(cartItems));
  localStorage.setItem('total', String(total));
}

// Função para carregar os dados do carrinho do localStorage
function carregarCarrinhoDoLocalStorage() {
  try {
    const itensCarrinhoArmazenados = JSON.parse(
      localStorage.getItem('itensCarrinho') || '[]'
    );

    if (!Array.isArray(itensCarrinhoArmazenados)) {
      throw new Error('Dados do carrinho inválidos.');
    }

    cartItems.length = 0;

    itensCarrinhoArmazenados.forEach(item => {
      if (
        item &&
        typeof item.name === 'string' &&
        item.name.trim() !== '' &&
        item.price !== null &&
        item.price !== '' &&
        Number.isFinite(Number(item.price)) &&
        Number(item.price) >= 0
      ) {
        cartItems.push({
          ...item,
          price: Number(item.price)
        });
      }
    });

    total = cartItems.reduce(
      (soma, item) => soma + item.price,
      0
    );

    total = Number(total.toFixed(2));

    const campos = document.querySelectorAll(
      'input[data-addon-name]'
    );

    campos.forEach(campo => {
      campo.checked = cartItems.some(item =>
        item.name === campo.dataset.addonName
      );
    });

    updateCart();

  } catch (error) {
    console.error('Erro ao carregar o carrinho:', error);

    cartItems.length = 0;
    total = 0;

    localStorage.removeItem('itensCarrinho');
    localStorage.removeItem('total');

    updateCart();
  }
}


// Event listener para finalizar a compra
document.addEventListener('DOMContentLoaded', function () {
  carregarCarrinhoDoLocalStorage();

  const botaoFinalizar = document.querySelector('.botao-finalizar');

  if (botaoFinalizar) {
    botaoFinalizar.addEventListener('click', function (event) {
      event.preventDefault();

      if (cartItems.length === 0) {
        alert('Selecione um plano ou adicional antes de finalizar.');
        return;
      }

      salvarCarrinhoNoLocalStorage();

      window.location.href = botaoFinalizar.href;
    });
  }
});



