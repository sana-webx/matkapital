const swiperFeedback = document.querySelector('.feedback-list'),
  swiperCpt = document.querySelector('.cpt-slider'),
  homeCounter = document.querySelector('.benefits');

// карусель для отзывов
if (swiperFeedback) {
  let feedSlider = new Swiper(swiperFeedback, {
    autoHeight: true,
    slidesPerView: 1,
    slidesPerGroup: 1,
    speed: 600,
    spaceBetween:30,
 
    breakpoints: {
      800: {
        slidesPerView: 2,
        slidesPerGroup: 2,
      }
    },

  pagination: {
    el: ".swiper-pagination",
    clickable: true
  },

    navigation: {
      nextEl: '.feedback-nav__next',
      prevEl: '.feedback-nav__prev',
    }
  });
}
 
// слайдер в карточках продуктов и услуг
if (swiperCpt) {
  let cptSlider = new Swiper(swiperCpt, {
    loop: true,
    preloadImages: false,
    //lazy: true,
    slidesPerView: 1,
    spaceBetween: 40,
    speed: 600,
    navigation: {
      nextEl: ".cpt-nav__next",
      prevEl: '.cpt-nav__prev',
    }
  });
}


/*
 ===============================================================
 * подключаем lazyload, поп-ап, моб меню
 =============================================================================
 */
jQuery(document).ready(function ($) {

  // lazyload
  $(window).lazyLoadXT({
    edgeY: 100,
    srcAttr: 'data-src',
  });


  $(window).on('ajaxComplete', function () {
    setTimeout(function () {
      $(window).lazyLoadXT();
    }, 50);
  });


  // мобильное меню
  var $trigger = $(".mobile-menu-btn, .mobile-overlay");
  $trigger.on("click", function () {
    var body = $(".body");
    $trigger.toggleClass("is-active");
    $('.mobile-overlay').toggleClass("is-open");
    $('.mobile-nav').toggleClass("is-open");
    $(body).toggleClass("disable-scroll");
  });


  // дочернее меню в мобильном
  $('.mobile-menu .sub-menu').parent().on("click", function (e) {
    var submenu = $(this).children('.sub-menu');
    if ($(submenu).is(':hidden')) {
      $(submenu).slideToggle();
    } else {
      $(submenu).slideToggle();
    }
    e.stopPropagation();
  });


  // поп-ап
  $('.open_modal').on("click", function () {
    var popup_id = $('#' + $(this).attr("rel"));
    var overlay = $(".modal-overlay");
    var body = $(".body");
    $(popup_id).addClass("is-open");
    $(overlay).addClass("is-open");
    $(body).addClass("disable-scroll");
  });

  // закрываем поп-ап
  $('.modal-overlay, .modal__close').on("click", function () {
    var body = $(".body");
    $('.modal-overlay, .modal').removeClass("is-open");
    $(body).removeClass("disable-scroll");
  });

  // Кнопка скроллинга в Постере
  var $root = $('html, body');
  $('a[href^="#start-scrolling"]').on("click", function () {
  $root.animate({
  scrollTop: $( $.attr(this, 'href') ).offset().top
  },'slow');
  return false;
  });

  // кнопка Вверх
  $(window).on("scroll", function () {
    if ($(this).scrollTop() > 200) {
      $(".back2top").addClass("is-active");
    } else {
      $(".back2top").removeClass("is-active");
    }
  });


  // Аккордеон на Главной
  $(function () {
    $('.faq-accordion__title').on("click", function (j) {

      var dropDown = $(this).closest('.faq-accordion__item').find('.faq-accordion__content');
      $(this).closest('.faq-accordion').find('.faq-accordion__content').not(dropDown).slideUp(350);

      if ($(this).hasClass('is-shown')) {
        $(this).removeClass('is-shown');
      } else {
        $(this).closest('.faq-accordion').find('.faq-accordion__title.is-shown').removeClass('is-shown');
        $(this).addClass('is-shown');
      }

      dropDown.stop(false, true).slideToggle(350);
      j.preventDefault();
    });
  });


  // Счетчик в преимуществах на Главной
  if (homeCounter) {
    function isScrolledIntoView(elem) {
      var docViewTop = $(window).scrollTop();
      var docViewBottom = docViewTop + $(window).height();
      var elemTop = $(elem).offset().top;
      var elemBottom = elemTop + $(elem).height();
      return ((elemBottom <= docViewBottom));
    }

    function countUp() {
      $('.benefits__num').each(function () {
        var $this = $(this), // <- Don't touch this variable. It's pure magic.
          countTo = $this.attr('data-count');
        ended = $this.attr('ended');

        if (ended != "true" && isScrolledIntoView($this)) {
          $({ countNum: $this.text() }).animate({
            countNum: countTo
          },
            {
              duration: 2000, 
              easing: 'swing',
              step: function () {
                $this.text(Math.floor(this.countNum));
              },
              complete: function () {
                $this.text(this.countNum);
              }
            });
          $this.attr('ended', 'true');
        }
      });
    }

    if (isScrolledIntoView(".benefits__num")) {
      countUp();
    }

    $(document).on("scroll", function () {
      if (isScrolledIntoView(".benefits__num")) {
        countUp();
      }
    });
}


// поставить / снять чекбокс в форме отправки сообщений и комментариях
  $(function () {
    var chekBox = $('.form-checkbox__input');
    var subBtn = $('.comment-form .submit');
    var body = $('.body');
    $(subBtn).attr('disabled', 'true');
    
    // отключаем блокировку кнопки для залогиненного юзера
   if ($(body).hasClass("logged-in")) {
     $(subBtn).removeAttr('disabled');
   }
   
    $(chekBox).on("click", function () {
      if ($(chekBox).is(':checked')) {
        $(subBtn).removeAttr('disabled');
      } else {
        $(subBtn).attr('disabled', 'true');
      }
    });
  });


  $(function () {
   // кнопка вверх
   $(".back2top").on("click", function () {
    $('html, body').animate({ scrollTop: 0 }, 'slow');
    return false;
  });
});


$(function () {
// прилепляем текстовую часть FAQ при скролле
  $(".faq-descr").theiaStickySidebar({
    additionalMarginTop:60,
    additionalMarginBottom: 60
  });
});

});
