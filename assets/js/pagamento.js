document.addEventListener('DOMContentLoaded', () => {
  const paymentMethods = document.querySelectorAll(
    'input[name="paymentMethod"]'
  );

  const paymentDetails = document.querySelectorAll('.paymentDetails');

  function configurarFormulario(formId, mensagem) {
    const form = document.getElementById(formId);

    if (!form) {
      return;
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      alert(mensagem);
    });
  }

  configurarFormulario(
    'pixForm',
    'Dados do Pix validados com sucesso! Esta é apenas uma demonstração.'
  );

  configurarFormulario(
    'boletoForm',
    'Dados do boleto validados com sucesso! Esta é apenas uma demonstração.'
  );

  configurarFormulario(
    'cardPaymentForm',
    'Dados do cartão validados com sucesso! Esta é apenas uma demonstração.'
  );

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

