// Глобальные переменные для видео
const videos = [
  document.getElementById("video1"),
  document.getElementById("video2"),
];

// Переменные для управления хедером
let lastScrollTop = 0;
let isMobileMenuOpen = false;

// Установка скорости воспроизведения
if (videos[0]) videos[0].playbackRate = 1.1;
if (videos[1]) videos[1].playbackRate = 0.7;

let currentVideoIndex = 0;

// Функция для обработки изменения размера окна
function handleResize() {
  const header = document.querySelector(".header");
  const windowWidth = window.innerWidth;

  if (windowWidth <= 900) {
    header.classList.add("mobile-mode");
  } else {
    header.classList.remove("mobile-mode");
    // Закрываем мобильное меню если открыто
    const burger = document.querySelector(".burger-menu");
    const mobileNav = document.querySelector(".mobile-nav");
    if (burger && mobileNav) {
      burger.classList.remove("active");
      mobileNav.classList.remove("active");
      document.body.classList.remove("no-scroll");
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
  }

  // Адаптация hero-секции
  adaptHeroSection();
}

// Функция для адаптации hero-секции
function adaptHeroSection() {
  const windowHeight = window.innerHeight;
  const windowWidth = window.innerWidth;
  const sliderBottom = document.querySelector(".slider-bottom");
  const slideContent = document.querySelector(".slide__content");

  if (windowWidth <= 768) {
    // Для мобильных устройств
    const contentHeight = slideContent ? slideContent.offsetHeight : 0;
    const bottomPosition = Math.max(30, windowHeight * 0.05);

    if (sliderBottom) {
      sliderBottom.style.bottom = `${bottomPosition}px`;
    }

    if (slideContent) {
      slideContent.style.paddingBottom = `${bottomPosition + 80}px`;
    }
  }
}

// Функция для обновления переменной --index
function updateIndexVariable() {
  const vh = window.innerHeight * 0.01;
  const vw = window.innerWidth * 0.01;
  document.documentElement.style.setProperty("--index", `${vh + vw}px`);
}

// Функция для улучшения плавности видео
function optimizeVideoPlayback() {
  const videos = document.querySelectorAll(".video-background");
  videos.forEach((video) => {
    video.playsInline = true;
    video.muted = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
  });
}

// Функция для плавной прокрутки к секции
function scrollToSection(sectionId) {
  try {
    const element = document.getElementById(sectionId);
    if (!element) {
      console.warn(`Элемент с id "${sectionId}" не найден`);
      return;
    }

    const header = document.querySelector(".header");
    const headerHeight = header ? header.offsetHeight : 0;

    const elementPosition =
      element.getBoundingClientRect().top + window.pageYOffset;
    const offsetPosition = elementPosition - headerHeight - 20;

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth",
    });
  } catch (error) {
    console.error("Ошибка при прокрутке:", error);
  }
}

// Функция для переключения видео
function switchVideo(videoIndex) {
  // Скрываем все видео
  videos.forEach((video) => {
    if (video) {
      video.style.display = "none";
      video.pause();
    }
  });

  // Показываем и воспроизводим нужное видео
  if (videos[videoIndex]) {
    videos[videoIndex].style.display = "block";
    playVideo(videos[videoIndex]);
  }

  currentVideoIndex = videoIndex;
}

// Функция для воспроизведения видео
function playVideo(video) {
  if (video && video.paused) {
    const promise = video.play();
    if (promise !== undefined) {
      promise.catch((error) => {
        console.log("Ошибка воспроизведения:", error);
      });
    }
  }
}

// Инициализация слайдера
function initSwiper() {
  if (typeof Swiper !== "undefined" && document.querySelector(".swiper")) {
    const swiperText = new Swiper(".swiper", {
      speed: 1600,
      slidesPerView: 1,
      loop: false,
      pagination: {
        el: ".swiper-pagination",
        clickable: true,
        dynamicBullets: false,
      },
      navigation: {
        prevEl: ".swiper-button-prev",
        nextEl: ".swiper-button-next",
      },
      on: {
        slideChange: function () {
          const slideIndex = this.activeIndex;
          const videoIndex = slideIndex % 2;
          switchVideo(videoIndex);
        },
        init: function () {
          // Скрываем лишние буллеты после инициализации
          const bullets = this.pagination.bullets;
          for (let i = 3; i < bullets.length; i++) {
            bullets[i].style.display = "none";
          }
        },
      },
    });
  }
}

// Запуск первого видео при загрузке
function initVideos() {
  optimizeVideoPlayback();
  if (videos.length > 0) {
    switchVideo(0);
  }
}

// Резервное воспроизведение по клику
document.addEventListener("click", function () {
  if (videos[currentVideoIndex] && videos[currentVideoIndex].paused) {
    playVideo(videos[currentVideoIndex]);
  }
});

// Функция проверки видимости элемента
function isElementInViewport(el) {
  if (!el) return false;

  const rect = el.getBoundingClientRect();
  return (
    rect.top <=
      (window.innerHeight || document.documentElement.clientHeight) * 0.8 &&
    rect.bottom >= 0
  );
}

// Header scroll effect
function initHeaderScroll() {
  const header = document.querySelector(".header");
  if (header) {
    let ticking = false;

    window.addEventListener("scroll", function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          handleHeaderScroll(header);
          ticking = false;
        });
        ticking = true;
      }

      if (window.scrollY > 50) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    });
  }
}

// Обработка скролла для мобильной версии
function handleHeaderScroll(header) {
  if (window.innerWidth <= 768) {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

    if (scrollTop > lastScrollTop && scrollTop > 100) {
      // Скролл вниз - скрываем хедер
      header.classList.add("hidden");
    } else {
      // Скролл вверх - показываем хедер
      header.classList.remove("hidden");
    }

    lastScrollTop = scrollTop;
  }
}

// Инициализация бургер-меню
function initBurgerMenu() {
  const burgerBtn = document.querySelector(".burger-menu");
  const mobileNav = document.querySelector(".mobile-nav");
  const body = document.body;

  if (burgerBtn && mobileNav) {
    burgerBtn.addEventListener("click", function () {
      this.classList.toggle("active");
      mobileNav.classList.toggle("active");
      body.classList.toggle("no-scroll");
      isMobileMenuOpen = !isMobileMenuOpen;

      // Блокировка скролла при открытом меню
      if (isMobileMenuOpen) {
        document.documentElement.style.overflow = "hidden";
        document.body.style.overflow = "hidden";
      } else {
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
      }
    });

    // Закрытие меню по клику на ссылку
    const mobileLinks = document.querySelectorAll(".mobile-nav-panel a");
    mobileLinks.forEach((link) => {
      link.addEventListener("click", function () {
        burgerBtn.classList.remove("active");
        mobileNav.classList.remove("active");
        body.classList.remove("no-scroll");
        isMobileMenuOpen = false;
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
      });
    });
  }
}

// Инициализация переключателя темы
function initThemeSwitcher() {
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.querySelector(".theme-toggle-icon");
  const prefersDarkScheme = window.matchMedia("(prefers-color-scheme: dark)");

  // Проверяем сохранённую тему или предпочтения системы
  const currentTheme = localStorage.getItem("theme");

  // Устанавливаем начальную тему
  if (
    currentTheme === "light" ||
    (!currentTheme && !prefersDarkScheme.matches)
  ) {
    document.documentElement.setAttribute("data-theme", "light");
    themeToggle.classList.add("light");
    themeIcon.classList.replace("fa-moon", "fa-sun");
  }

  // Обработчик клика по переключателю
  themeToggle.addEventListener("click", function () {
    let theme = document.documentElement.getAttribute("data-theme");

    if (theme === "light") {
      // Переключаем на тёмную
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("theme", "dark");
      themeToggle.classList.remove("light");
      themeIcon.classList.replace("fa-sun", "fa-moon");
    } else {
      // Переключаем на светлую
      document.documentElement.setAttribute("data-theme", "light");
      localStorage.setItem("theme", "light");
      themeToggle.classList.add("light");
      themeIcon.classList.replace("fa-moon", "fa-sun");
    }
  });

  // Слушаем изменения системных предпочтений (опционально)
  prefersDarkScheme.addEventListener("change", (e) => {
    if (!localStorage.getItem("theme")) {
      document.documentElement.setAttribute(
        "data-theme",
        e.matches ? "dark" : "light"
      );
    }
  });
}

// Дорожная карта
function animateRoadMap() {
  const steps = document.querySelectorAll(".road-step");
  if (steps.length > 0) {
    const isInViewport = isElementInViewport(steps[0]);
    if (isInViewport) {
      steps.forEach((step) => {
        step.classList.add("visible");
      });
    }
  }
}

// О компании
function animateAboutSection() {
  const aboutTitle = document.querySelector(".about-title");
  const aboutTexts = document.querySelectorAll(".about-text p");
  const highlightItems = document.querySelectorAll(".highlight-item");
  const aboutImage = document.querySelector(".about-image");

  if (aboutTitle && isElementInViewport(aboutTitle)) {
    aboutTitle.classList.add("visible");

    aboutTexts.forEach((text, index) => {
      setTimeout(() => {
        text.classList.add("visible");
      }, 300 + index * 200);
    });

    highlightItems.forEach((item, index) => {
      setTimeout(() => {
        item.classList.add("visible");
      }, 800 + index * 200);
    });

    setTimeout(() => {
      if (aboutImage) aboutImage.classList.add("visible");
    }, 1000);
  }
}

// FAQ
function initFAQAccordion() {
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const question = item.querySelector(".faq-question");
    if (question) {
      question.addEventListener("click", () => {
        faqItems.forEach((otherItem) => {
          if (otherItem !== item && otherItem.classList.contains("active")) {
            otherItem.classList.remove("active");
          }
        });
        item.classList.toggle("active");
      });
    }
  });
}

function animateFAQSection() {
  const faqTitle = document.querySelector(".faq-title");
  const faqItems = document.querySelectorAll(".faq-item");

  if (faqTitle && isElementInViewport(faqTitle)) {
    faqTitle.classList.add("visible");
    faqItems.forEach((item, index) => {
      setTimeout(() => {
        item.classList.add("visible");
      }, 300 + index * 150);
    });
  }
}

// Контакты
function animateContactsSection() {
  const contactsTitle = document.querySelector(".contacts-title");
  const contactItems = document.querySelectorAll(".contact-item");

  if (contactsTitle && isElementInViewport(contactsTitle)) {
    contactsTitle.classList.add("visible");
    contactItems.forEach((item, index) => {
      setTimeout(() => {
        item.classList.add("visible");
      }, 300 + index * 200);
    });
  }
}

// Функция для якорных ссылок
function initButtonAnchors() {
  // Находим все кнопки "Заказать" в герое
  const orderButtons = document.querySelectorAll(
    ".slide__content button, .order-btn"
  );

  orderButtons.forEach((button) => {
    button.addEventListener("click", function (e) {
      e.preventDefault();
      scrollToSection("calculator");
    });
  });

  // Также добавляем обработчики для якорных ссылок в навигации
  const navLinks = document.querySelectorAll('a[href^="#"]');
  navLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = this.getAttribute("href").substring(1);
      scrollToSection(targetId);
    });
  });
}

// Portfolio Section Animation
function animatePortfolioSection() {
  const portfolioTitle = document.querySelector(".portfolio-title");
  const portfolioItems = document.querySelectorAll(".portfolio-slide");

  if (isElementInViewport(portfolioTitle)) {
    portfolioTitle.classList.add("visible");

    // Animate portfolio items with delay
    portfolioItems.forEach((item, index) => {
      setTimeout(() => {
        item.classList.add("visible");
      }, 300 + index * 100);
    });
  }
}

// Основная функция инициализации
function initAll() {
  initHeaderScroll();
  initSwiper();
  initVideos();
  initFAQAccordion();
  initButtonAnchors();
  initThemeSwitcher();
  initBurgerMenu();

  // Инициализация обработчиков ресайза
  updateIndexVariable();
  handleResize();

  // Запуск анимаций сразу после загрузки
  setTimeout(() => {
    animateRoadMap();
    animateAboutSection();
    animateFAQSection();
    animateContactsSection();
    animatePortfolioSection();
  }, 100);

  // Обработчики скролла
  window.addEventListener("scroll", function () {
    animateRoadMap();
    animateAboutSection();
    animateFAQSection();
    animateContactsSection();
    animatePortfolioSection();
  });

  // Обработчики ресайза
  window.addEventListener("resize", function () {
    updateIndexVariable();
    handleResize();
    animatePortfolioSection();
  });

  // Обработчик изменения ориентации
  window.addEventListener("orientationchange", function () {
    setTimeout(() => {
      updateIndexVariable();
      handleResize();
      animatePortfolioSection();
    }, 300);
  });
}

// Добавьте обработчик для touch-событий (для мобильных устройств)
document.addEventListener(
  "touchstart",
  function () {
    // Перезапуск видео при касании (для iOS)
    if (videos[currentVideoIndex] && videos[currentVideoIndex].paused) {
      playVideo(videos[currentVideoIndex]);
    }
  },
  { passive: true }
);

// Вызов optimizeVideoPlayback при загрузке DOM
document.addEventListener("DOMContentLoaded", function () {
  optimizeVideoPlayback();
});

// Запуск при полной загрузке DOM
document.addEventListener("DOMContentLoaded", initAll);

// Run on load in case section is already in viewport
window.addEventListener("load", function () {
  animatePortfolioSection();
});
