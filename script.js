const STORAGE_KEY = "nomyn-urguu-data-v1";
const defaultData = {
  goal: 24,
  books: [
    {id:"sample-1",title:"Тунгалаг Тамир",author:"Чадраабалын Лодойдамба",category:"Монгол уран зохиол",pages:620,status:"finished",rating:5},
    {id:"sample-2",title:"Пиранези",author:"Сюзанна Кларк",category:"Уран сэтгэмж",pages:272,status:"reading",rating:0},
    {id:"sample-3",title:"Нууц түүх",author:"Донна Тартт",category:"Сэтгэл зүйн роман",pages:0,status:"want",rating:0}
  ],
  notes: []
};
let data;
try { data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(defaultData); }
catch { data = structuredClone(defaultData); }
let activeFilter = "all";

const $ = (id) => document.getElementById(id);
const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
const statusText = (status) => ({finished:"Уншиж дууссан",reading:"Уншиж буй",want:"Унших"}[status] || "Унших");

function render() {
  const query = $("searchInput").value.trim().toLowerCase();
  const filtered = data.books.filter(book => {
    const matchesFilter = activeFilter === "all" || book.status === activeFilter;
    const matchesQuery = `${book.title} ${book.author} ${book.category}`.toLowerCase().includes(query);
    return matchesFilter && matchesQuery;
  });
  $("bookGrid").innerHTML = filtered.map(book => `
    <article class="book-card">
      <div class="book-meta">${escapeHtml(book.category || "Ном")} · ${statusText(book.status)} · ${Number(book.pages)||0} хуудас</div>
      <h3>${escapeHtml(book.title)}</h3>
      <div class="book-author">${escapeHtml(book.author || "Зохиолч тодорхойгүй")}</div>
      <div class="book-bottom">
        <span class="stars">${book.rating ? "★".repeat(Number(book.rating)) + "☆".repeat(5-Number(book.rating)) : "Үнэлээгүй"}</span>
        <div class="book-actions">
          <button class="small-btn" data-action="edit" data-id="${book.id}">Засах</button>
          <button class="small-btn" data-action="delete" data-id="${book.id}">Устгах</button>
        </div>
      </div>
    </article>`).join("");
  $("emptyMessage").hidden = filtered.length > 0;
  $("journalBook").innerHTML = '<option value="">Ном сонгоно уу</option>' + data.books.map(b => `<option value="${b.id}">${escapeHtml(b.title)}</option>`).join("");
  renderNotes();
  renderStats();
}

function renderStats() {
  const finished = data.books.filter(b => b.status === "finished");
  const pages = finished.reduce((sum,b) => sum + (Number(b.pages)||0),0);
  const rated = data.books.filter(b => Number(b.rating)>0);
  const avg = rated.length ? (rated.reduce((s,b)=>s+Number(b.rating),0)/rated.length).toFixed(1) : "—";
  $("readCount").textContent = finished.length;
  $("goalSmall").textContent = data.goal;
  $("pageCount").textContent = pages.toLocaleString("en-US");
  $("averageRating").textContent = avg;
  $("noteCount").textContent = data.notes.length;
  const percent = Math.min(100, Math.round(finished.length / Math.max(1,data.goal) * 100));
  $("goalProgressText").textContent = `${finished.length} / ${data.goal} ном (${percent}%)`;
  $("bookProgress").style.width = `${percent}%`;
  $("pageProgressText").textContent = `${pages.toLocaleString("en-US")} хуудас`;
  $("goalHint").textContent = finished.length >= data.goal ? "Баяр хүргэе! Та жилийн зорилгодоо хүрлээ." : `Жилийн зорилгодоо хүрэхэд дахин ${Math.max(0,data.goal-finished.length)} ном үлдлээ.`;
}

function renderNotes() {
  $("notesList").innerHTML = data.notes.length ? data.notes.slice().reverse().map(note => `
    <article class="note-card">
      <div class="note-date">${escapeHtml(note.bookTitle)} · ${new Date(note.createdAt).toLocaleDateString("mn-MN")}</div>
      <h3>${escapeHtml(note.title || "Хувийн тэмдэглэл")}</h3>
      ${note.mood ? `<div class="book-author">${escapeHtml(note.mood)}</div>` : ""}
      <p>${escapeHtml(note.text)}</p>
      <button class="small-btn" data-note-delete="${note.id}">Устгах</button>
    </article>`).join("") : '<p class="empty-message">Одоогоор тэмдэглэл алга байна.</p>';
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));
}

function openBookDialog(book = null) {
  $("bookForm").reset();
  $("editBookId").value = book?.id || "";
  $("dialogTitle").textContent = book ? "Ном засах" : "Шинэ ном нэмэх";
  $("bookTitle").value = book?.title || "";
  $("bookAuthor").value = book?.author || "";
  $("bookCategory").value = book?.category || "";
  $("bookPages").value = book?.pages || "";
  $("bookStatus").value = book?.status || "want";
  $("bookRating").value = String(book?.rating || 0);
  $("bookDialog").showModal();
}

$("addBookTop").addEventListener("click", () => openBookDialog());
$("cancelBook").addEventListener("click", () => $("bookDialog").close());
$("bookForm").addEventListener("submit", event => {
  event.preventDefault();
  const id = $("editBookId").value || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
  const book = {
    id, title:$("bookTitle").value.trim(), author:$("bookAuthor").value.trim(),
    category:$("bookCategory").value.trim(), pages:Math.max(0,Number($("bookPages").value)||0),
    status:$("bookStatus").value, rating:Number($("bookRating").value)
  };
  const index = data.books.findIndex(b => b.id === id);
  if (index >= 0) data.books[index] = book; else data.books.push(book);
  save(); $("bookDialog").close(); render();
});

$("bookGrid").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const book = data.books.find(b => b.id === button.dataset.id);
  if (!book) return;
  if (button.dataset.action === "edit") openBookDialog(book);
  if (button.dataset.action === "delete" && confirm(`“${book.title}” номыг устгах уу?`)) {
    data.books = data.books.filter(b => b.id !== book.id);
    data.notes = data.notes.filter(n => n.bookId !== book.id);
    save(); render();
  }
});

$("filters").addEventListener("click", event => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  document.querySelectorAll(".filter").forEach(b => b.classList.toggle("active", b === button));
  render();
});
$("searchInput").addEventListener("input", render);

$("saveNote").addEventListener("click", () => {
  const bookId = $("journalBook").value;
  const text = $("journalText").value.trim();
  if (!bookId) return alert("Эхлээд номоо сонгоно уу.");
  if (!text) return alert("Тэмдэглэлийн хэсэгт бичвэр оруулна уу.");
  const book = data.books.find(b => b.id === bookId);
  data.notes.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    bookId, bookTitle:book.title, title:$("journalTitle").value.trim(),
    mood:$("journalMood").value.trim(), text, createdAt:new Date().toISOString()
  });
  $("journalTitle").value = ""; $("journalMood").value = ""; $("journalText").value = "";
  save(); render();
});
$("notesList").addEventListener("click", event => {
  const button = event.target.closest("[data-note-delete]");
  if (!button) return;
  if (confirm("Энэ тэмдэглэлийг устгах уу?")) {
    data.notes = data.notes.filter(n => n.id !== button.dataset.noteDelete);
    save(); render();
  }
});
$("editGoal").addEventListener("click", () => {
  const value = prompt("Жилийн унших номын зорилгоо оруулна уу:", data.goal);
  if (value === null) return;
  const goal = Number(value);
  if (!Number.isInteger(goal) || goal < 1 || goal > 500) return alert("1–500 хооронд бүхэл тоо оруулна уу.");
  data.goal = goal; save(); renderStats();
});

render();
