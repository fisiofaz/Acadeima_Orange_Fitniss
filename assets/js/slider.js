$(document).ready(() => {
  const slickOptions = {
    autoplay: true,
    autoplaySpeed: 4000,
    dots: false,
    prevArrow: '<button type="button" class="slick-prev slider__prev-arrow" aria-label="Slide anterior"></button>',
    nextArrow: '<button type="button" class="slick-next slider__next-arrow" aria-label="Próximo slide"></button>',
  }
  $('.slider').slick(slickOptions);
});

