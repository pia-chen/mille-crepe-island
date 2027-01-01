// 網站圖片皆以 AI 製圖
// 商品詳情、規格、購物車、每款商品獨立評論
var CART_KEY = "mille_island_cart";
var REVIEW_KEY = "milleIslandReviews";

var params = new URLSearchParams(window.location.search);
var productId = params.get("id") || "vanilla";
var product = null;
// 整合更動：原本在 API 回傳前就從 PRODUCTS 找商品，因此首次載入時 product 會是 null：
// var hasProducts = typeof PRODUCTS !== "undefined" && PRODUCTS && PRODUCTS.length > 0;
// 接著依 productId 從 PRODUCTS 找商品的那段程式移到下方 initializeDetail 裡執行。

var detailRoot = document.getElementById("product-detail");
var selectedRating = 5;
var currentImage = "front";

// 詳情頁專用英文系列對照
var CATEGORY_EN = {
  classic: "CLASSIC SERIES",
  tea: "TEA SERIES",
  fruit: "FRUIT SERIES",
  "經典系列": "CLASSIC SERIES",
  "茶香系列": "TEA SERIES",
  "水果系列": "FRUIT SERIES"
};

// 備援甜度指標（主資料以 products.js 的 sweetness 為準）
var DEFAULT_SWEETNESS_BY_ID = {
  vanilla:    "♥♥♥♡♡（剛好的微甜，溫柔純粹）",
  chocolate:  "♥♡♡♡♡（濃郁微苦可可，不厚重）",
  matcha:     "♥♥♡♡♡（抹茶微苦，尾韻回甘）",
  hojicha:    "♥♥♥♡♡（焙火茶香，溫暖不膩）",
  fruit:      "♥♥♥♥♡（多汁果丁，清爽繽紛）",
  strawberry: "♥♥♥♡♡（酸甜清新，莓果香氣）"
};

var FALLBACK_IMAGE = "https://placehold.co/800x650/f0e5d8/80634e?text=MILLE+ISLAND";

function syncCartBadgeFromStorage() {
  var raw = localStorage.getItem(CART_KEY);
  var total = 0;

  if (raw && raw.charAt(0) === "[") {
    var list = JSON.parse(raw);
    for (var i = 0; i < list.length; i = i + 1) {
      var qty = 0;
      if (list[i] && list[i].qty) {
        qty = Number(list[i].qty);
      } else if (list[i] && list[i].quantity) {
        qty = Number(list[i].quantity);
      }
      if (qty > 0) {
        total = total + qty;
      }
    }
  }

  var badges = document.querySelectorAll(".count");
  for (var b = 0; b < badges.length; b = b + 1) {
    badges[b].textContent = total;
    if (total > 0) {
      badges[b].style.display = "flex";
    } else {
      badges[b].style.display = "none";
    }
  }
}

function getCategoryEn(item) {
  if (!item) return "MILLE-CRÊPE";
  return (
    item.categoryEn ||
    CATEGORY_EN[item.category] ||
    CATEGORY_EN[item.categoryName] ||
    item.categoryName ||
    "MILLE-CRÊPE"
  );
}

function getSweetness(item) {
  if (!item) return "♥♥♥♡♡（剛好的微甜，不膩口）";
  return (
    item.sweetness ||
    (item.nutrition ? item.nutrition.sweetness : "") ||
    DEFAULT_SWEETNESS_BY_ID[item.id] ||
    "♥♥♥♡♡（剛好的微甜，不膩口）"
  );
}

// 依商品資料取得各規格價格（優先使用 slicePrice / size6Price / size8Price）
function getSizePrices(item) {
  var base6Price = 0;
  if (item && item.size6Price !== undefined && item.size6Price !== null) {
    base6Price = Number(item.size6Price) || 0;
  } else if (item && item.price !== undefined && item.price !== null) {
    base6Price = Number(item.price) || 0;
  }

  var slicePrice = (item && item.slicePrice) ? Number(item.slicePrice) : Math.round(base6Price * 0.22);
  var size8Price = (item && item.size8Price) ? Number(item.size8Price) : base6Price + 300;

  return {
    "單片": slicePrice,
    "6吋": base6Price,
    "8吋": size8Price
  };
}

function getSelectedPrice(sizeSelect) {
  var prices = getSizePrices(product);
  var size = (sizeSelect && sizeSelect.value) ? sizeSelect.value : "單片";
  if (prices[size] !== undefined) {
    return prices[size];
  }
  return Number(product && product.price) || 0;
}

function renderDetail() {
  if (!detailRoot || !product) {
    return;
  }

  var categoryEn = getCategoryEn(product);
  var safeName = escapeHTML(product.name);
  var prices = getSizePrices(product);
  var sweetness = getSweetness(product);
  var notes = product.layerNotes || [];
  var notesHtml = "";

  for (var n = 0; n < notes.length; n = n + 1) {
    notesHtml = notesHtml + "<li>" + escapeHTML(notes[n]) + "</li>";
  }

  detailRoot.innerHTML =
    '<div class="gallery">' +
      '<div class="gallery-main">' +
        '<img id="main-product-image" src="../' + escapeHTML(product.front || "") + '" alt="' + safeName + '正面圖">' +
      '</div>' +
      '<div class="gallery-tabs">' +
        '<button type="button" class="gallery-tab active" data-image="front">正面圖</button>' +
        '<button type="button" class="gallery-tab" data-image="layers">分層剖面圖</button>' +
      '</div>' +
    '</div>' +
    '<section class="detail-info">' +
      '<span class="detail-category">' + escapeHTML(categoryEn) + ' / MILLE-CRÊPE</span>' +
      '<h1>' + safeName + '</h1>' +
      '<div class="detail-price" id="detail-price">NT$ ' + prices["單片"] + '</div>' +
      '<p class="detail-description">' + escapeHTML(product.description || "") + '</p>' +
      '<p class="sweetness-tag">甜度：' + escapeHTML(sweetness) + '</p>' +
      '<h2 class="layer-title">層層堆疊的美味</h2>' +
      '<ol class="layer-list">' + notesHtml + '</ol>' +
      '<div class="purchase-controls">' +
        '<div>' +
          '<label for="cake-size">選擇規格</label>' +
          '<select id="cake-size">' +
            '<option value="單片" selected>單片切片（1 人獨享）</option>' +
            '<option value="6吋">6 吋（適合 4–6 人）</option>' +
            '<option value="8吋">8 吋（適合 6–8 人）</option>' +
          '</select>' +
        '</div>' +
        '<div>' +
          '<label for="cake-quantity">選擇數量</label>' +
          '<div class="quantity-price-row">' +
            '<div class="quantity-row">' +
              '<button type="button" id="minus-qty">−</button>' +
              '<input class="quantity-input" id="cake-quantity" type="number" min="1" max="20" value="1">' +
              '<button type="button" id="plus-qty">＋</button>' +
            '</div>' +
            '<div class="subtotal-price" id="subtotal-price">目前價格：NT$ ' + prices["單片"].toLocaleString() + '</div>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="add-cart" id="add-cart">加入購物車</button>' +
        '<p class="cart-message" id="cart-message" aria-live="polite"></p>' +
      '</div>' +
    '</section>';

  var image = document.getElementById("main-product-image");
  if (image) {
    image.addEventListener("error", function () {
      if (image.src !== FALLBACK_IMAGE) {
        image.src = FALLBACK_IMAGE;
      }
    });
  }

  var tabs = document.querySelectorAll(".gallery-tab");
  for (var t = 0; t < tabs.length; t = t + 1) {
    tabs[t].addEventListener("click", function () {
      currentImage = this.dataset.image;
      for (var k = 0; k < tabs.length; k = k + 1) {
        if (tabs[k] === this) {
          tabs[k].classList.add("active");
        } else {
          tabs[k].classList.remove("active");
        }
      }
      var targetPath = currentImage === "front" ? product.front : product.layers;
      if (image) {
        image.src = "../" + targetPath;
        image.alt = product.name + (currentImage === "front" ? "正面圖" : "分層剖面圖");
      }
    });
  }

  var sizeSelect = document.getElementById("cake-size");
  var priceEl = document.getElementById("detail-price");
  var subtotalEl = document.getElementById("subtotal-price");
  var quantity = document.getElementById("cake-quantity");

  function syncPrice() {
    var unitPrice = getSelectedPrice(sizeSelect);
    var rawQty = quantity ? Number(quantity.value) : 1;
    var qty = rawQty || 1;
    if (qty < 1) qty = 1;
    if (qty > 20) qty = 20;

    if (priceEl) {
      priceEl.textContent = "NT$ " + unitPrice;
    }
    if (subtotalEl) {
      subtotalEl.textContent = "目前價格：NT$ " + (unitPrice * qty).toLocaleString();
    }
  }

  if (sizeSelect) {
    sizeSelect.addEventListener("change", syncPrice);
  }
  if (quantity) {
    quantity.addEventListener("input", syncPrice);
  }

  var minusBtn = document.getElementById("minus-qty");
  var plusBtn = document.getElementById("plus-qty");
  if (minusBtn && quantity) {
    minusBtn.addEventListener("click", function () {
      var nextVal = (Number(quantity.value) || 1) - 1;
      quantity.value = nextVal < 1 ? 1 : nextVal;
      syncPrice();
    });
  }
  if (plusBtn && quantity) {
    plusBtn.addEventListener("click", function () {
      var nextVal = (Number(quantity.value) || 1) + 1;
      quantity.value = nextVal > 20 ? 20 : nextVal;
      syncPrice();
    });
  }

  syncPrice();

  var addCartBtn = document.getElementById("add-cart");
  if (addCartBtn) {
    addCartBtn.addEventListener("click", addToCart);
  }
}

function addToCart() {
  if (!product) return;

  var sizeSelect = document.getElementById("cake-size");
  var qtyInput = document.getElementById("cake-quantity");
  var size = sizeSelect ? sizeSelect.value : "單片";
  var unitPrice = getSelectedPrice(sizeSelect);
  var rawQty = qtyInput ? Number(qtyInput.value) : 1;
  var quantity = rawQty || 1;
  if (quantity < 1) quantity = 1;
  if (quantity > 20) quantity = 20;

  var raw = localStorage.getItem(CART_KEY);
  var cart = [];
  if (raw && raw.charAt(0) === "[") {
    cart = JSON.parse(raw);
  }

  var existing = null;
  for (var i = 0; i < cart.length; i = i + 1) {
    if (cart[i].id === product.id && cart[i].size === size) {
      existing = cart[i];
      break;
    }
  }

  if (existing) {
    var oldQty = Number(existing.qty || existing.quantity || 0);
    existing.qty = oldQty + quantity;
    existing.quantity = existing.qty;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      spec: size,
      size: size,
      price: unitPrice,
      qty: quantity,
      quantity: quantity,
      img: "../" + (product.front || "")
    });
  }

  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  syncCartBadgeFromStorage();
  window.dispatchEvent(new Event("cart:updated"));

  var msgEl = document.getElementById("cart-message");
  if (msgEl) {
    msgEl.textContent = "已加入購物車！" + product.name + "（" + size + "）× " + quantity;
  }
}

function getReviews() {
  if (!product) return [];
  var raw = localStorage.getItem(REVIEW_KEY);
  if (!raw || raw.charAt(0) !== "{") return [];
  var all = JSON.parse(raw);
  return all[product.id] || [];
}

function saveReview(review) {
  if (!product) return;
  var raw = localStorage.getItem(REVIEW_KEY);
  var all = {};
  if (raw && raw.charAt(0) === "{") {
    all = JSON.parse(raw);
  }
  if (!all[product.id]) {
    all[product.id] = [];
  }
  all[product.id].unshift(review);
  localStorage.setItem(REVIEW_KEY, JSON.stringify(all));
}

function renderReviews() {
  var reviews = getReviews();
  var summary = document.getElementById("review-summary");
  var list = document.getElementById("review-list");
  if (!summary || !list) return;

  if (reviews.length > 0) {
    var sum = 0;
    var itemsHtml = "";
    for (var i = 0; i < reviews.length; i = i + 1) {
      var r = reviews[i];
      var rating = Number(r.rating) || 5;
      sum = sum + rating;
      var starsFilled = "";
      var starsEmpty = "";
      for (var f = 0; f < rating; f = f + 1) starsFilled = starsFilled + "★";
      for (var e = rating; e < 5; e = e + 1) starsEmpty = starsEmpty + "☆";

      itemsHtml = itemsHtml +
        '<article class="review-item">' +
          '<div class="review-top">' +
            '<span class="review-name">' + escapeHTML(r.name) + '</span>' +
            '<span class="review-date">' + escapeHTML(r.date) + '</span>' +
          '</div>' +
          '<div class="stars">' + starsFilled + starsEmpty + '</div>' +
          '<p>' + escapeHTML(r.content) + '</p>' +
        '</article>';
    }

    var average = sum / reviews.length;
    summary.innerHTML =
      '<div class="average-rating">' + average.toFixed(1) + ' <span class="stars">★★★★★</span></div>' +
      '<div class="review-count">' + reviews.length + ' 則顧客評論</div>';
    list.innerHTML = itemsHtml;
  } else {
    summary.innerHTML =
      '<div class="average-rating">— <span class="stars">☆☆☆☆☆</span></div>' +
      '<div class="review-count">目前還沒有評論，成為第一位分享心得的人吧！</div>';
    list.innerHTML = '<p class="no-reviews">尚無顧客評論</p>';
  }
}

function escapeHTML(value) {
  var str = String(value === undefined || value === null ? "" : value);
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function setupReviewForm() {
  var starButtons = document.querySelectorAll("#star-picker button");
  var reviewForm = document.getElementById("review-form");

  function updateStars() {
    for (var i = 0; i < starButtons.length; i = i + 1) {
      var ratingVal = Number(starButtons[i].dataset.rating);
      if (ratingVal <= selectedRating) {
        starButtons[i].classList.add("selected");
      } else {
        starButtons[i].classList.remove("selected");
      }
    }
  }

  for (var i = 0; i < starButtons.length; i = i + 1) {
    starButtons[i].addEventListener("click", function () {
      selectedRating = Number(this.dataset.rating) || 5;
      updateStars();
    });
  }
  updateStars();

  if (!reviewForm) return;

  reviewForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var nameInput = document.getElementById("review-name");
    var contentInput = document.getElementById("review-content");
    var message = document.getElementById("review-message");

    var name = nameInput ? nameInput.value.trim() : "";
    var content = contentInput ? contentInput.value.trim() : "";

    if (!name || !content) {
      if (message) {
        message.textContent = "請填寫暱稱與評論內容。";
      }
      return;
    }

    saveReview({
      name: name,
      content: content,
      rating: selectedRating,
      date: new Date().toLocaleDateString("zh-TW")
    });

    reviewForm.reset();
    selectedRating = 5;
    updateStars();
    if (message) {
      message.textContent = "評論已新增，謝謝您的分享！";
    }
    renderReviews();
  });
}

// 整合更動：原本在底部直接呼叫 renderDetail 等函式，資料尚未回來時 product 是 null。
// 現在同時處理「資料已經載入」和「稍後才載入」兩種情況。
var detailInitialized = false;

function initializeDetail(items) {
  if (detailInitialized) return;
  detailInitialized = true;

  var list = Array.isArray(items) ? items : [];

  for (var p = 0; p < list.length; p = p + 1) {
    if (String(list[p].id) === productId) {
      product = list[p];
      break;
    }
  }
  if (!product && list.length > 0) {
    product = list[0];
  }

  if (!product) {
    if (detailRoot) detailRoot.innerHTML = "<p>目前沒有可顯示的商品。</p>";
    return;
  }

  renderDetail();
  renderReviews();
  setupReviewForm();
  syncCartBadgeFromStorage();
}

var hasProductsNow = typeof PRODUCTS !== "undefined" && Array.isArray(PRODUCTS) && PRODUCTS.length > 0;

if (hasProductsNow) {
  initializeDetail(PRODUCTS);
} else {
  syncCartBadgeFromStorage();
  window.addEventListener("productsLoaded", function (event) {
    var detailData = event && event.detail;
    initializeDetail(detailData || (typeof PRODUCTS !== "undefined" ? PRODUCTS : []));
  }, { once: true });
  window.addEventListener("productsLoadError", function () {
    if (detailRoot) {
      detailRoot.innerHTML = "<p>商品資料載入失敗，請確認 API 連線後重新整理。</p>";
    }
  }, { once: true });
}