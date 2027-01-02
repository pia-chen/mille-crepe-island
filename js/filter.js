// 首頁商品網格容器與分類篩選按鈕
var productGrid = document.getElementById("product-grid");
var filterButtons = document.querySelectorAll(".filter-btn");

// 圖片載入失敗時的備用圖
var FALLBACK_IMG = "https://placehold.co/700x500/f0e5d8/80634e?text=MILLE+ISLAND";

// 口味關鍵字與對應的 CSS class
var FLAVORS = [
  { word: "宇治抹茶", className: "flavor-matcha" },
  { word: "經典巧克力", className: "flavor-chocolate" },
  { word: "經典原味香草", className: "flavor-vanilla" },
  { word: "濃郁焙茶", className: "flavor-hojicha" },
  { word: "繽紛綜合水果", className: "flavor-fruit" },
  { word: "戀戀草莓", className: "flavor-strawberry" }
];

// 把商品名稱裡的口味字包進 span，方便放大與變色
function highlightFlavor(name) {
  var text = name || "";
  var i = 0;

  while (i < FLAVORS.length) {
    var word = FLAVORS[i].word;
    var className = FLAVORS[i].className;

    if (text.indexOf(word) !== -1) {
      return text.replace(word, '<span class="flavor-highlight ' + className + '">' + word + "</span>");
    }
    i = i + 1;
  }

  return text;
}

// 渲染首頁商品卡片
function renderProducts(category) {
  if (!productGrid || typeof PRODUCTS === "undefined" || !Array.isArray(PRODUCTS)) {
    return;
  }

  if (!category) {
    category = "all";
  }

  // 篩選商品
  var list = [];
  if (category === "all") {
    list = PRODUCTS;
  } else {
    for (var i = 0; i < PRODUCTS.length; i = i + 1) {
      if (PRODUCTS[i].category === category) {
        list.push(PRODUCTS[i]);
      }
    }
  }

  // 沒找到商品時的提示
  if (list.length === 0) {
    productGrid.innerHTML = "<p>目前沒有符合此分類的商品。</p>";
    return;
  }

  // 拼出卡片 HTML
  var html = "";
  for (var j = 0; j < list.length; j = j + 1) {
    var item = list[j];
    var titleHtml = highlightFlavor(item.name);
    var desc = item.short ? item.short : (item.description ? item.description : "");
    var categoryText = item.categoryName ? item.categoryName : item.category;
    var imgSrc = item.front ? item.front : FALLBACK_IMG;

    // 整合更動：依 stock 顯示剩餘份數或已售完
    var stock = (typeof item.stock === "number") ? item.stock : 10;
    var stockText = stock > 0 ? ("剩餘庫存：" + stock + " 份") : "已售完";

    // 整合更動：庫存為 0 時停用連結，避免點進售完商品
    var linkHtml = stock > 0
      ? '<a class="detail-link" href="pages/product-detail.html?id=' + item.id + '">查看商品 →</a>'
      : '<span class="detail-link disabled" aria-disabled="true">已售完</span>';

    html = html +
      '<article class="product-card">' +
        '<a href="pages/product-detail.html?id=' + item.id + '" class="product-img-wrap">' +
          '<img src="' + imgSrc + '" alt="' + item.name + '" loading="lazy" ' +
            'onerror="this.onerror=null;this.src=\'' + FALLBACK_IMG + '\'">' +
        '</a>' +
        '<div class="product-card-body">' +
          '<span class="product-category">' + categoryText + '</span>' +
          '<h3>' + titleHtml + '</h3>' +
          '<p>' + desc + '</p>' +
          '<p class="product-stock">' + stockText + '</p>' +
          '<div class="product-card-bottom">' +
            '<span class="price">NT$ ' + item.price + '</span>' +
            linkHtml +
          '</div>' +
        '</div>' +
      '</article>';
  }

  productGrid.innerHTML = html;
}

// 分類按鈕點擊事件
for (var k = 0; k < filterButtons.length; k = k + 1) {
  filterButtons[k].addEventListener("click", function () {
    for (var m = 0; m < filterButtons.length; m = m + 1) {
      filterButtons[m].classList.remove("active");
    }
    this.classList.add("active");

    // 整合更動：切分類時清空搜尋欄並隱藏無結果提示，避免跟 search.js 狀態打架
    var searchInputEl = document.getElementById("searchInput");
    var noResultEl = document.getElementById("noResult");
    if (searchInputEl) searchInputEl.value = "";
    if (noResultEl) noResultEl.style.display = "none";

    renderProducts(this.dataset.category);
  });
}

// 整合更動：配合後端非同步載入，依目前選取分類渲染或顯示載入／失敗狀態
function renderActiveCategory() {
  var activeButton = document.querySelector(".filter-btn.active");
  renderProducts(activeButton ? activeButton.dataset.category : "all");
}

if (typeof PRODUCTS !== "undefined" && Array.isArray(PRODUCTS) && PRODUCTS.length > 0) {
  renderActiveCategory();
} else {
  if (productGrid) productGrid.innerHTML = "<p>商品載入中⋯⋯</p>";
  window.addEventListener("productsLoaded", renderActiveCategory, { once: true });
  window.addEventListener("productsLoadError", function () {
    if (productGrid) {
      productGrid.innerHTML = "<p>商品資料載入失敗，請重新整理頁面。</p>";
    }
  }, { once: true });
}