//所有js檔皆有請AI協助防呆
var CART_KEY = "mille_island_cart";

/*
// 2 筆預設測試假資料（只有第一次沒存過購物車時才用）
var defaultCart = [
  {
    id: "cake-1",
    name: "經典原味千層",
    spec: "切片 1 入・蛋奶素",
    price: 180,
    qty: 2,
    img: "../images/cakes/vanilla-front.png"
  },
  {
    id: "cake-2",
    name: "抹茶千層",
    spec: "切片 1 入・蛋奶素",
    price: 200,
    qty: 1,
    img: "../images/cakes/matcha-front.png"
  }
];


function loadCart() {
  var raw = localStorage.getItem(CART_KEY);
  if (!raw) {
    localStorage.setItem(CART_KEY, JSON.stringify(defaultCart));
    return defaultCart;
  }
  if (raw.charAt(0) !== "[") {
    return [];
  }
  var parsed = JSON.parse(raw);
  if (!parsed || parsed.length === undefined) {
    return [];
  }
  return parsed;
}
*/
function loadCart() {
  var raw = localStorage.getItem(CART_KEY);
  if (!raw) {
    return [];
  }
  if (raw.charAt(0) !== "[") {
    return [];
  }
  var parsed = JSON.parse(raw);
  if (!parsed || parsed.length === undefined) {
    return [];
  }
  return parsed;
}


var cart = loadCart();
var freeShipLimit = 1500; // 滿 1500 免運

var listBox = document.getElementById("cart-list");
var emptyText = document.getElementById("empty-msg");
var freeShipTip = document.getElementById("free-ship-tip");
var subTotalText = document.getElementById("subtotal");
var feeText = document.getElementById("shipping-fee");
var totalText = document.getElementById("total-price");
var shippingSelect = document.getElementById("shipping");

function saveAndSyncCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  syncCartBadge();
  window.dispatchEvent(new Event("cart:updated"));
}

function getCartTotalQty() {
  var total = 0;
  for (var i = 0; i < cart.length; i = i + 1) {
    var qty = Number(cart[i].qty);
    if (qty > 0) {
      total = total + qty;
    }
  }
  return total;
}

function syncCartBadge() {
  var count = getCartTotalQty();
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

function renderCart() {
  if (!listBox) {
    syncCartBadge();
    return;
  }

  listBox.innerHTML = "";

  if (cart.length === 0) {
    if (emptyText) {
      emptyText.style.display = "block";
    }
  } else {
    if (emptyText) {
      emptyText.style.display = "none";
    }

    for (var i = 0; i < cart.length; i = i + 1) {
      var item = cart[i];
      var price = Number(item.price) || 0;
      var qty = Number(item.qty) || 0;

      listBox.innerHTML +=
        '<div class="cart-item">' +
          '<img src="' + item.img + '" alt="' + item.name + '">' +
          '<div class="item-info">' +
            '<h3>' + item.name + '</h3>' +
            '<p class="item-spec">' + item.spec + '</p>' +
            '<p class="item-price">NT$ ' + price + '</p>' +
          '</div>' +
          '<div class="qty-box">' +
            '<button type="button" class="qty-btn" onclick="changeQty(' + i + ', -1)">-</button>' +
            '<span>' + qty + '</span>' +
            '<button type="button" class="qty-btn" onclick="changeQty(' + i + ', 1)">+</button>' +
          '</div>' +
          '<div class="item-total">$' + (price * qty) + '</div>' +
          '<button type="button" class="btn-del" onclick="removeItem(' + i + ')">刪除</button>' +
        '</div>';
    }
  }

  calcTotal();
  syncCartBadge();
}

// 數量加減（不能變負的）
function changeQty(index, num) {
  if (!cart[index]) {
    return;
  }
  cart[index].qty = Number(cart[index].qty) + num;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveAndSyncCart();
  renderCart();
}

function removeItem(index) {
  if (!cart[index]) {
    return;
  }
  cart.splice(index, 1);
  saveAndSyncCart();
  renderCart();
}

// 算總金額跟免運門檻
function calcTotal() {
  var subtotal = 0;
  for (var i = 0; i < cart.length; i = i + 1) {
    var price = Number(cart[i].price) || 0;
    var qty = Number(cart[i].qty) || 0;
    subtotal = subtotal + (price * qty);
  }

  // 免運提醒文字
  if (freeShipTip) {
    if (cart.length === 0) {
      freeShipTip.style.display = "none";
    } else {
      freeShipTip.style.display = "block";
      if (subtotal >= freeShipLimit) {
        freeShipTip.textContent = "已達免運門檻，黑貓低溫宅配享免運優惠！";
      } else {
        var diff = freeShipLimit - subtotal;
        freeShipTip.textContent = "再買 $" + diff + " 即可享黑貓低溫宅配免運！";
      }
    }
  }

  // 運費計算
  var fee = 0;
  var shippingMode = shippingSelect ? shippingSelect.value : "delivery";
  if (cart.length > 0) {
    if (shippingMode === "delivery") {
      if (subtotal >= freeShipLimit) {
        fee = 0;
      } else {
        fee = 160;
      }
    } else if (shippingMode === "express") {
      fee = 200;
    } else {
      fee = 0;
    }
  }

  if (subTotalText) {
    subTotalText.textContent = "$" + subtotal;
  }
  if (feeText) {
    feeText.textContent = "$" + fee;
  }
  if (totalText) {
    totalText.textContent = "$" + (subtotal + fee);
  }
}

// 加購按鈕
var addButtons = document.querySelectorAll(".btn-add");
for (var i = 0; i < addButtons.length; i = i + 1) {
  addButtons[i].addEventListener("click", function () {
    var id = this.dataset.id;
    var name = this.dataset.name;
    var price = Number(this.dataset.price) || 0;
    var spec = this.dataset.spec;
    var img = this.dataset.img;

    var found = null;
    for (var j = 0; j < cart.length; j = j + 1) {
      if (cart[j].id === id) {
        found = cart[j];
      }
    }

    if (found) {
      found.qty = Number(found.qty) + 1;
    } else {
      cart.push({ id: id, name: name, spec: spec, price: price, qty: 1, img: img });
    }

    saveAndSyncCart();
    renderCart();
  });
}

// 切物流重算運費
if (shippingSelect) {
  shippingSelect.addEventListener("change", calcTotal);
}

renderCart();