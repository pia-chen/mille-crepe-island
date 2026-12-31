// 1. 抓出搜尋表單、輸入框、無結果提示
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const noResult = document.getElementById('noResult');

// 2. 搜尋功能：比對商品卡片裡的文字
function doSearch() {
  if (!searchInput) return;
  const keyword = searchInput.value.trim().toLowerCase();
  const cards = document.querySelectorAll('.product-card');
  let count = 0;

  cards.forEach(function (card) {
    const text = card.textContent.toLowerCase();
    if (keyword === '' || text.includes(keyword)) {
      card.style.display = '';
      count = count + 1;
    } else {
      card.style.display = 'none';
    }
  });

  if (noResult) {
    noResult.style.display = count === 0 ? 'block' : 'none';
  }
}

// 3. 監聽表單送出（按放大鏡按鈕或 Enter 鍵），並阻止整頁重整
if (searchForm) {
  searchForm.addEventListener('submit', function (event) {
    event.preventDefault();
    doSearch();
  });
}

// 4. 打字時即時篩選（清空輸入框就會自動顯示全部）
if (searchInput) {
  searchInput.addEventListener('input', doSearch);
}