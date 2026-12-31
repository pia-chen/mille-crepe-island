// 預覽用；交接後由後端改成資料庫真實總人數
const visitCount = document.getElementById('visitCount');

if (visitCount) {
  let count = Number(localStorage.getItem('my_visit_count')) || 0;
  count = count + 1;
  localStorage.setItem('my_visit_count', count);
  visitCount.textContent = count;
}