document.addEventListener('DOMContentLoaded', () => {
  const paymentMethods = document.querySelectorAll(
    'input[name="paymentMethod"]'
  );

  const paymentDetails = document.querySelectorAll('.paymentDetails');

  // Recuperar os itens selecionados no carrinho
  let itensCarrinho = [];

  try {
    itensCarrinho = JSON.parse(
      localStorage.getItem('itensCarrinho') || '[]'
    );

    if (!Array.isArray(itensCarrinho)) {
      itensCarrinho = [];
    }
  } catch (error) {
    console.error('Erro ao recuperar os itens do carrinho:', error);
    itensCarrinho = [];
  }

  // Identificar o plano e o pacote adicional
  const planoSelecionado = itensCarrinho.find(
    item => item.type === 'plano'
  );

  const adicionalSelecionado = itensCarrinho.find(
    item => item.type === 'adicional'
  );

  console.log('Plano selecionado:', planoSelecionado);
  console.log('Adicional selecionado:', adicionalSelecionado);

  // ---------- INTEGRAÇÃO COM A API DE COMPRAS ---------- //
  async function enviarCompra(metodo) {
    const token = sessionStorage.getItem('orange_token');

    if (!token) {
      alert('Sua sessão expirou. Faça login novamente.');
      window.location.replace('loginMembros.html');
      return;
    }

    if (!planoSelecionado) {
      alert('Selecione um plano antes de continuar.');
      return;
    }

    const dadosCompra = {
      planoId: planoSelecionado.id,
      adicionalId: adicionalSelecionado
        ? adicionalSelecionado.id
        : null,
      metodo
    };

    try {
      const resposta = await fetch('http://localhost:3000/api/compras', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(dadosCompra)
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.mensagem || 'Não foi possível registrar a compra.'
        );
      }

      console.log('Compra registrada:', dados);

      alert(
        'Compra registrada com sucesso! O pagamento está pendente de confirmação pelo administrador.'
      );

    } catch (error) {
      console.error('Erro ao registrar compra:', error);
      alert(error.message);
    }
  }

  // ---------- ENVIO DO FORMULÁRIO PIX ---------- //
  const pixForm = document.getElementById('pixForm');

  if (pixForm) {
    pixForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const botaoPix = pixForm.querySelector('button[type="submit"]');

      if (botaoPix.disabled) {
        return;
      }

      if (!pixForm.checkValidity()) {
        pixForm.reportValidity();
        return;
      }

      botaoPix.disabled = true;

      try {
        await enviarCompra('PIX');
      } finally {
        botaoPix.disabled = false;
      }
    });
  }

  // ---------- ENVIO DO FORMULÁRIO BOLETO ---------- //
  const boletoForm = document.getElementById('boletoForm');

  if (boletoForm) {
    boletoForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const botaoBoleto = boletoForm.querySelector(
        'button[type="submit"]'
      );

      if (botaoBoleto.disabled) {
        return;
      }

      if (!boletoForm.checkValidity()) {
        boletoForm.reportValidity();
        return;
      }

      botaoBoleto.disabled = true;

      try {
        await enviarCompra('BOLETO');
      } finally {
        botaoBoleto.disabled = false;
      }
    });
  }

    // ---------- ENVIO DO FORMULÁRIO CARTÃO ---------- //
  const cardPaymentForm = document.getElementById('cardPaymentForm');

  if (cardPaymentForm) {
    cardPaymentForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const botaoCartao = cardPaymentForm.querySelector(
        'button[type="submit"]'
      );

      if (botaoCartao.disabled) {
        return;
      }

      if (!cardPaymentForm.checkValidity()) {
        cardPaymentForm.reportValidity();
        return;
      }

      botaoCartao.disabled = true;

      try {
        await enviarCompra('CARTAO');
      } finally {
        botaoCartao.disabled = false;
      }
    });
  }

  const totalArmazenado = localStorage.getItem('total') || '0';

  const totalNumerico = Number(
    totalArmazenado
      .replace(/[^\d,.-]/g, '')
      .replace(/\./g, '')
      .replace(',', '.')
  );

  const total = Number.isFinite(totalNumerico)
    ? totalNumerico.toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
    : '0,00';

  const paymentValues = {
    pix: document.getElementById('valorPix'),
    cartao: document.getElementById('valorCartao'),
    boleto: document.getElementById('valorBoleto')
  };

  function exibirFormularioSelecionado() {
    const selectedMethod = document.querySelector(
      'input[name="paymentMethod"]:checked'
    );

    paymentDetails.forEach((form) => {
      form.style.display = 'none';
    });

    if (!selectedMethod) {
      return;
    }

    document.querySelectorAll(
      '.pagamento__icon-pix, .pagamento__icon-cartao, .pagamento__icon-boleto'
    ).forEach((item) => {
      item.classList.remove('active');
    });

    const selectedLabel = selectedMethod.closest('label');

    if (selectedLabel) {
      selectedLabel.classList.add('active');
    }

    const selectedForm = document.getElementById(
      `${selectedMethod.value}Form`
    );

    if (!selectedForm) {
      return;
    }

    selectedForm.style.display = 'flex';

    if (paymentValues[selectedMethod.value]) {
      paymentValues[selectedMethod.value].value = total || '';
    }
  }

  paymentMethods.forEach((radio) => {
    radio.addEventListener('change', exibirFormularioSelecionado);
  });

  exibirFormularioSelecionado();
});

