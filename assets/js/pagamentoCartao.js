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

  if (cardNumberInput && cardNumberBox) {
    cardNumberInput.addEventListener('input', () => {
      const digits = cardNumberInput.value
        .replace(/\D/g, '')
        .slice(0, 16);

      const formattedNumber =
        digits.match(/.{1,4}/g)?.join(' ') || '';

      cardNumberInput.value = formattedNumber;
      cardNumberBox.innerText =
        formattedNumber || '•••• •••• •••• ••••';
    });
  }

  if (cardHolderInput && cardHolderName) {
    cardHolderInput.addEventListener('input', () => {
      cardHolderName.innerText =
        cardHolderInput.value || 'ORANGE FITNESS';
    });
  }

  if (monthInput && expMonth) {
    monthInput.addEventListener('change', () => {
      expMonth.innerText = monthInput.value;
    });
  }

  if (yearInput && expYear) {
    yearInput.addEventListener('change', () => {
      expYear.innerText = yearInput.value;
    });
  }

  if (cvvInput && cvvBox && front && back) {
    cvvInput.addEventListener('input', () => {
      cvvBox.innerText = cvvInput.value;
    });

    cvvInput.addEventListener('focus', () => {
      front.style.transform =
        'perspective(1000px) rotateY(-180deg)';
      back.style.transform =
        'perspective(1000px) rotateY(0deg)';
    });

    cvvInput.addEventListener('blur', () => {
      front.style.transform =
        'perspective(1000px) rotateY(0deg)';
      back.style.transform =
        'perspective(1000px) rotateY(180deg)';
    });
  }
});