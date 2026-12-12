
document.addEventListener('DOMContentLoaded', () => {
  const cardNumberInput = document.querySelector('.card-number-input');
  const cardNumberBox = document.querySelector('.card-number-box');

  const cardHolderInput = document.querySelector('.card-holder-input');
  const cardHolderName = document.querySelector('.card-holder-name');

  const monthInput = document.querySelector('.month-input');
  const expMonth = document.querySelector('.exp-month');

  const yearInput = document.querySelector('.year-input');
  const expYear = document.querySelector('.exp-year');

  const cvvInput = document.querySelector('.cvv-input');
  const cvvBox = document.querySelector('.cvv-box');

  const front = document.querySelector('.front');
  const back = document.querySelector('.back');

  // Atualizar número do cartão
  cardNumberInput.addEventListener('input', () => {
    const digits = cardNumberInput.value
      .replace(/\D/g, '')
      .slice(0, 16);

    const formattedNumber = digits.match(/.{1,4}/g)?.join(' ') || '';

    cardNumberInput.value = formattedNumber;
    cardNumberBox.innerText = formattedNumber || '#### #### #### ####';
  });

  // Atualizar nome do titular
  cardHolderInput.addEventListener('input', () => {
    cardHolderName.innerText =
      cardHolderInput.value || 'NOME DO TITULAR';
  });

  // Atualizar validade
  monthInput.addEventListener('change', () => {
    expMonth.innerText = monthInput.value;
  });

  yearInput.addEventListener('change', () => {
    expYear.innerText = yearInput.value;
  });

  // Atualizar CVV
  cvvInput.addEventListener('input', () => {
    cvvBox.innerText = cvvInput.value;
  });

  // Virar cartão ao entrar no campo CVV
  cvvInput.addEventListener('focus', () => {
    front.style.transform = 'perspective(1000px) rotateY(-180deg)';
    back.style.transform = 'perspective(1000px) rotateY(0deg)';
  });

  // Retornar cartão ao sair do campo CVV
  cvvInput.addEventListener('blur', () => {
    front.style.transform = 'perspective(1000px) rotateY(0deg)';
    back.style.transform = 'perspective(1000px) rotateY(180deg)';
  });
});
