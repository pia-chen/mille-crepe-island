//純前端 DOM 操作
// 抓出留言表單、輸入框與顯示列表
const guestbookForm = document.getElementById('guestbookForm');
const guestName = document.getElementById('guestName');
const guestMessage = document.getElementById('guestMessage');
const guestbookList = document.getElementById('guestbookList');

if (guestbookForm && guestName && guestMessage && guestbookList) {
  guestbookForm.addEventListener('submit', function (event) {
    event.preventDefault(); // 阻止表單送出時整頁重新整理

    const name = guestName.value.trim();
    const message = guestMessage.value.trim();
    if (!name || !message) return;

    // 有留言時隱藏原本的空狀態提示
    const emptyHint = document.getElementById('emptyGuestbook');
    if (emptyHint) emptyHint.style.display = 'none';

    // 最新留言優先
    const item = document.createElement('div');
    item.className = 'guestbook-item';
    item.innerHTML = '<strong>' + name + '</strong><p>' + message + '</p>';

    guestbookList.prepend(item);
    guestbookForm.reset();
  });
}