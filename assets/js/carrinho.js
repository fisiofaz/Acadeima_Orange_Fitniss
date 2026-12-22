const cartItems = [];
let total = 0;

function addToCartAddon(addonId, addonName, price) {
  // Remove qualquer adicional selecionado anteriormente.
  const index = cartItems.findIndex(item =>
    item.type === "adicional"
  );

  if (index !== -1) {
    cartItems.splice(index, 1);
  }

  // Adiciona o novo pacote.
  cartItems.push({
    id: Number(addonId),
    name: addonName,
    price: Number(price),
    type: "adicional"
  });

  // Recalcula o total.
  total = cartItems.reduce(
    (soma, item) => soma + Number(item.price),
    0
  );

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
    const jaSelecionado =
      checkbox.dataset.selecionado === "true";

    // Remover todos os planos anteriores
    for (let i = cartItems.length - 1; i >= 0; i--) {
      if (
        cartItems[i].type === "plano" ||
        cartItems[i].name.startsWith("Plano ")
      ) {
        cartItems.splice(i, 1);
      }
    }

    // Atualizar o estado dos planos
    document.querySelectorAll('input[name="plano"]').forEach(campo => {
      campo.dataset.selecionado = "false";
    });

    if (jaSelecionado) {
      checkbox.checked = false;
    } else {
      checkbox.dataset.selecionado = "true";

      cartItems.push({
        id: Number(checkbox.dataset.planId),
        name: addonName,
        price: addonPrice,
        type: "plano"
      });
    }

    total = cartItems.reduce(
      (soma, item) => soma + Number(item.price),
      0
    );

    updateCart();
    return;
  }

  if (checkbox.name === "pacote_adicional") {
    const jaSelecionado =
      checkbox.dataset.selecionado === "true";

    // Limpar o estado dos outros pacotes
    document.querySelectorAll('input[name="pacote_adicional"]').forEach(campo => {
      campo.dataset.selecionado = "false";
    });

    // Remover o adicional anterior
    for (let i = cartItems.length - 1; i >= 0; i--) {
      if (cartItems[i].type === "adicional") {
        cartItems.splice(i, 1);
      }
    }

    if (jaSelecionado) {
      checkbox.checked = false;
    } else {
      checkbox.dataset.selecionado = "true";

      addToCartAddon(
        checkbox.dataset.addonId,
        addonName,
        addonPrice
      );
    }

    total = cartItems.reduce(
      (soma, item) => soma + Number(item.price),
      0
    );

    updateCart();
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
      const selecionado = cartItems.some(item =>
        item.name === campo.dataset.addonName
      );

      campo.checked = selecionado;
      campo.dataset.selecionado = selecionado ? "true" : "false";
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

      const planoSelecionado = cartItems.some(
        item => item.type === "plano" && Number.isInteger(item.id)
      );

      if (!planoSelecionado) {
        alert('Selecione um plano antes de finalizar a compra.');
        return;
      }

      salvarCarrinhoNoLocalStorage();

      window.location.href = botaoFinalizar.href;
    });
  }
});
