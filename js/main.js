document.addEventListener("DOMContentLoaded", function () {
  // 購物車數量同步
  var CART_KEY = "mille_island_cart";

  function getCartCount() {
    var raw = localStorage.getItem(CART_KEY);
    if (!raw) {
      return 0;
    }
    if (raw.charAt(0) !== "[") {
      return 0;
    }

    var list = JSON.parse(raw);
    if (!list || list.length === undefined) {
      return 0;
    }

    var total = 0;
    for (var i = 0; i < list.length; i = i + 1) {
      var item = list[i];
      if (!item) {
        continue;
      }

      var qty = 0;
      if (item.qty) {
        qty = Number(item.qty);
      } else if (item.quantity) {
        qty = Number(item.quantity);
      }

      if (qty > 0) {
        total = total + qty;
      }
    }

    return total;
  }

  function syncCartBadge() {
    var count = getCartCount();
    var badges = document.querySelectorAll(".count");

    for (var i = 0; i < badges.length; i = i + 1) {
      badges[i].textContent = count;
      if (count > 0) {
        badges[i].style.display = "flex";
      } else {
        badges[i].style.display = "none";
      }
    }
  }

  // 一進頁面先同步一次
  syncCartBadge();

  // 其他分頁修改購物車時同步
  window.addEventListener("storage", function (e) {
    if (e.key === CART_KEY) {
      syncCartBadge();
    }
  });

  // 同一個分頁內修改購物車時同步
  window.addEventListener("cart:updated", function () {
    syncCartBadge();
  });

  // 手機版選單
  var hamburgerBtn = document.getElementById("hamburgerBtn");
  var navLinks = document.getElementById("navLinks");

  if (hamburgerBtn && navLinks) {
    hamburgerBtn.addEventListener("click", function () {
      navLinks.classList.toggle("active");
    });
  }

  // 搜尋商品
  var searchForm = document.getElementById("searchForm");
  var searchInput = document.getElementById("searchInput");

  if (searchForm && searchInput) {
    searchForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var keyword = searchInput.value.trim();
      if (!keyword) {
        return;
      }

      var normalizedPath = window.location.pathname.replace(/\\/g, "/");
      var isInPages = normalizedPath.indexOf("/pages/") !== -1;
      var indexPage = isInPages ? "../index.html" : "index.html";
      window.location.href = indexPage + "?search=" + encodeURIComponent(keyword) + "#cakes";
    });
  }

  //Banner
  var track = document.getElementById("carouselTrack");
  var prevBtn = document.getElementById("carouselPrev");
  var nextBtn = document.getElementById("carouselNext");
  var dotsContainer = document.getElementById("carouselDots");
  var heroCarousel = document.getElementById("heroCarousel");

  if (!track) {
    return;
  }

  var slideNodeList = track.querySelectorAll(".carousel-slide");
  var slides = [];
  for (var s = 0; s < slideNodeList.length; s = s + 1) {
    slides.push(slideNodeList[s]);
  }

  var total = slides.length;
  if (total <= 1) {
    return;
  }

  var index = 0;
  var isAnimating = false;
  var timer = null;

  // 複製第一張放最後，接回起點時不往右倒退
  var cloneFirst = slides[0].cloneNode(true);
  cloneFirst.setAttribute("aria-hidden", "true");
  track.appendChild(cloneFirst);

  var dots = [];
  if (dotsContainer) {
    for (var d = 0; d < slides.length; d = d + 1) {
      (function (targetIndex) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "carousel-dot" + (targetIndex === 0 ? " active" : "");
        dot.setAttribute("aria-label", "切換到第 " + (targetIndex + 1) + " 張廣告");
        dot.addEventListener("click", function () {
          if (isAnimating || index === targetIndex) {
            return;
          }
          isAnimating = true;
          index = targetIndex;
          track.style.transition = "transform 0.5s ease";
          track.style.transform = "translateX(-" + (index * 100) + "%)";
          syncDots(targetIndex);
          restartTimer();
        });
        dotsContainer.appendChild(dot);
        dots.push(dot);
      })(d);
    }
  }

  function syncDots(active) {
    for (var i = 0; i < dots.length; i = i + 1) {
      if (i === active) {
        dots[i].classList.add("active");
      } else {
        dots[i].classList.remove("active");
      }
    }
  }

  function stepNext() {
    if (isAnimating) {
      return;
    }
    isAnimating = true;
    index = index + 1;
    track.style.transition = "transform 0.5s ease";
    track.style.transform = "translateX(-" + (index * 100) + "%)";
    syncDots(index % total);
  }

  function stepPrev() {
    if (isAnimating) {
      return;
    }
    isAnimating = true;

    if (index === 0) {
      track.style.transition = "none";
      index = total;
      track.style.transform = "translateX(-" + (index * 100) + "%)";
      track.getBoundingClientRect();
    }

    index = index - 1;
    track.style.transition = "transform 0.5s ease";
    track.style.transform = "translateX(-" + (index * 100) + "%)";
    syncDots(index);
  }

  track.addEventListener("transitionend", function (e) {
    if (e.target !== track) {
      return;
    }

    if (index === total) {
      track.style.transition = "none";
      index = 0;
      track.style.transform = "translateX(0%)";
      track.getBoundingClientRect();
    }
    isAnimating = false;
  });

  function startTimer() {
    clearInterval(timer);
    timer = setInterval(stepNext, 6000);
  }

  function restartTimer() {
    clearInterval(timer);
    startTimer();
  }

  if (nextBtn) {
    nextBtn.type = "button";
    nextBtn.addEventListener("click", function () {
      stepNext();
      restartTimer();
    });
  }

  if (prevBtn) {
    prevBtn.type = "button";
    prevBtn.addEventListener("click", function () {
      stepPrev();
      restartTimer();
    });
  }

  if (heroCarousel) {
    heroCarousel.addEventListener("mouseenter", function () {
      clearInterval(timer);
    });
    heroCarousel.addEventListener("mouseleave", startTimer);
  }

  startTimer();
});