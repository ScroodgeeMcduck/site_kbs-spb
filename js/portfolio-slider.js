class PortfolioSlider {
  constructor() {
    this.currentFilter = "all";
    this.init();
  }

  init() {
    this.initSwiper();
    this.bindEvents();
    this.initVideoControls();
    this.animatePortfolio();
  }

  initSwiper() {
    this.swiper = new Swiper(".portfolio-slider", {
      slidesPerView: 1,
      spaceBetween: 30,
      navigation: {
        nextEl: ".portfolio-next",
        prevEl: ".portfolio-prev",
      },
      pagination: {
        el: ".portfolio-pagination",
        clickable: true,
        renderBullet: function (index, className) {
          return '<span class="' + className + '"></span>';
        },
      },
      breakpoints: {
        640: {
          slidesPerView: 1,
          spaceBetween: 20,
          pagination: {
            enabled: false,
          },
        },
        768: {
          slidesPerView: 2,
          spaceBetween: 30,
          pagination: {
            enabled: true,
          },
        },
        1024: {
          slidesPerView: 3,
          spaceBetween: 40,
          pagination: {
            enabled: true,
          },
        },
      },
      on: {
        init: () => {
          this.filterPortfolio("all");
          this.updatePaginationVisibility();
        },
        resize: () => {
          this.updatePaginationVisibility();
        },
      },
    });
  }

  bindEvents() {
    // Filter buttons
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const filter = e.target.dataset.filter;
        this.filterPortfolio(filter);

        // Update active state
        document.querySelectorAll(".filter-btn").forEach((b) => {
          b.classList.remove("active");
        });
        e.target.classList.add("active");
      });
    });

    // Lightbox functionality
    document.addEventListener("click", (e) => {
      if (e.target.closest(".portfolio-view-btn")) {
        e.preventDefault();
        this.pauseAllVideos();
        this.openLightbox(e.target.closest(".portfolio-slide"));
      }
    });
  }

  initVideoControls() {
    // Обработчик кнопки play/pause
    document.addEventListener("click", (e) => {
      if (e.target.closest(".portfolio-play-btn")) {
        this.toggleVideoPlayback(e.target.closest(".portfolio-play-btn"));
      }
    });

    // Автопауза при скрытии слайда
    this.swiper.on("slideChange", () => {
      this.pauseAllVideos();
    });

    // Пауза при открытии лайтбокса
    document.addEventListener("click", (e) => {
      if (e.target.closest(".portfolio-view-btn")) {
        this.pauseAllVideos();
      }
    });

    // Пауза при смене фильтра
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.pauseAllVideos();
      });
    });
  }

  toggleVideoPlayback(playButton) {
    const video = playButton
      .closest(".portfolio-image")
      .querySelector(".portfolio-video");
    if (!video) return;

    if (video.paused) {
      video.play().catch((error) => {
        console.log("Ошибка воспроизведения видео:", error);
      });
      playButton.classList.add("playing");
      playButton.innerHTML = '<i class="fas fa-pause"></i>';
    } else {
      video.pause();
      playButton.classList.remove("playing");
      playButton.innerHTML = '<i class="fas fa-play"></i>';
    }
  }

  pauseAllVideos() {
    document.querySelectorAll(".portfolio-video").forEach((video) => {
      if (!video.paused) {
        video.pause();
      }
    });

    document.querySelectorAll(".portfolio-play-btn").forEach((btn) => {
      btn.classList.remove("playing");
      btn.innerHTML = '<i class="fas fa-play"></i>';
    });
  }

  filterPortfolio(filter) {
    this.currentFilter = filter;
    const slides = document.querySelectorAll(".portfolio-slide");
    let visibleCount = 0;

    slides.forEach((slide) => {
      const slideCategory = slide.dataset.category;

      if (filter === "all" || slideCategory === filter) {
        slide.style.display = "block";
        slide.style.opacity = "0";
        setTimeout(() => {
          slide.style.opacity = "1";
        }, 50);
        visibleCount++;
      } else {
        slide.style.display = "none";
      }
    });

    // Update swiper and show/hide navigation based on visible slides
    setTimeout(() => {
      this.swiper.update();
      this.updateNavigationVisibility(visibleCount);
    }, 300);
  }

  updateNavigationVisibility(visibleCount) {
    const navContainer = document.querySelector(".portfolio-navigation");
    if (navContainer) {
      if (visibleCount <= 1) {
        navContainer.style.opacity = "0.3";
        navContainer.style.pointerEvents = "none";
      } else {
        navContainer.style.opacity = "1";
        navContainer.style.pointerEvents = "auto";
      }
    }
  }

  updatePaginationVisibility() {
    const pagination = document.querySelector(".portfolio-pagination");
    if (!pagination) return;

    if (window.innerWidth <= 768) {
      pagination.style.display = "none";
    } else {
      pagination.style.display = "flex";
    }
  }

  openLightbox(slide) {
    const video = slide.querySelector(".portfolio-video");
    const img = slide.querySelector("img:not(.portfolio-video + img)");
    const category = slide.dataset.category;
    const description = slide.querySelector(
      ".portfolio-description"
    ).textContent;

    let mediaContent = "";
    let mediaType = "image";

    if (video) {
      mediaContent = `
        <video controls autoplay muted loop style="max-width: 100%; max-height: 70vh; border-radius: 10px; background: #000;">
          <source src="${video.querySelector("source").src}" type="video/mp4">
          Your browser does not support the video tag.
        </video>
      `;
      mediaType = "video";
    } else if (img) {
      mediaContent = `<img src="${img.src}" alt="${description}" style="max-width: 100%; max-height: 70vh; border-radius: 10px;">`;
      mediaType = "image";
    }

    // Create lightbox
    const lightbox = document.createElement("div");
    lightbox.className = "portfolio-lightbox";
    lightbox.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(8, 42, 44, 0.98);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      opacity: 0;
      transition: opacity 0.3s ease;
    `;

    lightbox.innerHTML = `
      <div class="lightbox-content" style="max-width: 95%; max-height: 95%; position: relative; text-align: center;">
        ${mediaContent}
        <div style="color: white; text-align: center; margin-top: 20px; padding: 0 10px;">
          <div style="color: #C9A86B; font-size: 18px; margin-bottom: 10px; text-transform: uppercase;">${category}</div>
          <div style="font-size: 16px; max-width: 600px; margin: 0 auto;">${description}</div>
        </div>
        <button class="lightbox-close" style="position: absolute; top: 15px; right: 15px; 
            background: #C9A86B; border: none; color: #082A2C; width: 40px; height: 40px; 
            border-radius: 50%; cursor: pointer; font-size: 24px; display: flex; 
            align-items: center; justify-content: center; z-index: 10001;">×</button>
      </div>
    `;

    document.body.appendChild(lightbox);

    // Animate in
    setTimeout(() => {
      lightbox.style.opacity = "1";
    }, 10);

    // Close lightbox
    const closeBtn = lightbox.querySelector(".lightbox-close");
    closeBtn.addEventListener("click", () => {
      lightbox.style.opacity = "0";
      setTimeout(() => {
        lightbox.remove();
      }, 300);
    });

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) {
        lightbox.style.opacity = "0";
        setTimeout(() => {
          lightbox.remove();
        }, 300);
      }
    });

    // Close on ESC key
    const closeOnEsc = (e) => {
      if (e.key === "Escape") {
        lightbox.style.opacity = "0";
        setTimeout(() => {
          lightbox.remove();
        }, 300);
        document.removeEventListener("keydown", closeOnEsc);
      }
    };
    document.addEventListener("keydown", closeOnEsc);

    // Пауза видео при закрытии лайтбокса
    const lightboxVideo = lightbox.querySelector("video");
    if (lightboxVideo) {
      lightboxVideo.addEventListener("pause", () => {
        const playButton = slide.querySelector(".portfolio-play-btn");
        if (playButton) {
          playButton.classList.remove("playing");
          playButton.innerHTML = '<i class="fas fa-play"></i>';
        }
      });
    }
  }

  animatePortfolio() {
    const portfolioTitle = document.querySelector(".portfolio-title");
    const portfolioItems = document.querySelectorAll(".portfolio-slide");

    if (this.isElementInViewport(portfolioTitle)) {
      portfolioTitle.classList.add("visible");

      // Animate portfolio items with delay
      portfolioItems.forEach((item, index) => {
        setTimeout(() => {
          item.classList.add("visible");
        }, 300 + index * 100);
      });
    }
  }

  isElementInViewport(el) {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return (
      rect.top <=
      (window.innerHeight || document.documentElement.clientHeight) * 0.8
    );
  }
}

// Initialize portfolio slider when DOM is loaded
document.addEventListener("DOMContentLoaded", function () {
  const portfolioInstance = new PortfolioSlider();
  // Сохраняем экземпляр для глобального доступа если нужно
  document.querySelector("portfolio-sector")._portfolioInstance =
    portfolioInstance;
});

// Add scroll event listener for portfolio animation
window.addEventListener("scroll", function () {
  const portfolioSector = document.querySelector("portfolio-sector");
  if (portfolioSector && portfolioSector._portfolioInstance) {
    portfolioSector._portfolioInstance.animatePortfolio();
  }
});

// Run on load in case section is already in viewport
window.addEventListener("load", function () {
  const portfolioSector = document.querySelector("portfolio-sector");
  if (portfolioSector && portfolioSector._portfolioInstance) {
    portfolioSector._portfolioInstance.animatePortfolio();
  }
});

// Обработчик изменения размера окна
window.addEventListener("resize", function () {
  const portfolioSector = document.querySelector("portfolio-sector");
  if (portfolioSector && portfolioSector._portfolioInstance) {
    portfolioSector._portfolioInstance.updatePaginationVisibility();
  }
});
