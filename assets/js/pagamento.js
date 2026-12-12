document.addEventListener('DOMContentLoaded', () => {
  const paymentMethods = document.querySelectorAll(
    'input[name="paymentMethod"]'
  );

  const paymentDetails = document.querySelectorAll('.paymentDetails');

  const pixForm = document.getElementById('pixForm');

  pixForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!pixForm.checkValidity()) {
      pixForm.reportValidity();
      return;
    }

    alert('Dados do Pix validados com sucesso! Esta é apenas uma demonstração.');
  });

  const boletoForm = document.getElementById('boletoForm');

  boletoForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!boletoForm.checkValidity()) {
      boletoForm.reportValidity();
      return;
    }

    alert('Dados do boleto validados com sucesso! Esta é apenas uma demonstração.');
  });

  const cardPaymentForm = document.getElementById('cardPaymentForm');

  cardPaymentForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!cardPaymentForm.checkValidity()) {
      cardPaymentForm.reportValidity();
      return;
    }

    alert('Dados do cartão validados com sucesso! Esta é apenas uma demonstração.');
  });

  const totalArmazenado = localStorage.getItem('total') || '0';

  const totalNumerico = Number(
    totalArmazenado
      .replace('R$', '')
      .replace(/\./g, '')
      .replace(',', '.')
      .trim()
  );

  const total = totalNumerico.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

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

    selectedMethod.closest('label').classList.add('active');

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

