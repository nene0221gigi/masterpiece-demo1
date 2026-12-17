// Supabase холбох: доорх 2 утгыг өөрийн Project URL болон anon/public key-ээр солино.
const SUPABASE_URL = "YOUR_SUPABASE_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_") && SUPABASE_ANON_KEY.length > 20 && !SUPABASE_ANON_KEY.includes("YOUR_");
const db = configured ? window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY) : null;
const $=id=>document.getElementById(id);
let user=null,mode="login",sort="new",postId=null;
let books=JSON.parse(localStorage.getItem("nomyn-books")||"[]");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const date=s=>new Date(s).toLocaleDateString("mn-MN",{year:"numeric",month:"short",day:"numeric"});
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2600)}
function needDB(){if(!db){alert("Нийтийн пост, сэтгэгдэл ажиллуулахын тулд README.md дээрх Supabase тохиргоог хийнэ үү.");return false}return true}
function authUI(){$("authLabel").textContent=user?"Миний бүртгэл":"Нэвтрэх"}
async function initAuth(){if(!db)return;let {data:{session}}=await db.auth.getSession();user=session?.user||null;authUI();db.auth.onAuthStateChange((_e,s)=>{user=s?.user||null;authUI();loadPosts()})}
function authMode(m){mode=m;let up=m==="signup";$("authTitle").textContent=up?"Шинэ бүртгэл үүсгэх":"Тавтай морил!";$("authSubmit").textContent=up?"Бүртгүүлэх":"Нэвтрэх";$("nameField").hidden=!up;$("switchText").textContent=up?"Бүртгэлтэй юу?":"Шинэ хэрэглэгч үү?";$("switchAuth").textContent=up?"Нэвтрэх":"Бүртгүүлэх"}
$("openAuth").onclick=()=>{if(!needDB())return;if(user){if(confirm("Бүртгэлээс гарах уу?"))db.auth.signOut();return}$("authDialog").showModal()};
$("switchAuth").onclick=()=>authMode(mode==="login"?"signup":"login");
$("authForm").onsubmit=async e=>{e.preventDefault();if(!needDB())return;let email=$("authEmail").value.trim(),password=$("authPassword").value;try{let r=mode==="signup"?await db.auth.signUp({email,password,options:{data:{display_name:$("authName").value.trim()||email.split("@")[0]}}}):await db.auth.signInWithPassword({email,password});if(r.error)throw r.error;if(mode==="signup"&&!r.data.session){$("authMessage").textContent="Бүртгэл үүслээ. И-мэйлээ баталгаажуулаад нэвтэрнэ үү."}else{$("authDialog").close();toast("Тавтай морил!");user=r.data.user;authUI();loadPosts()}}catch(err){$("authMessage").textContent=err.message}};
function openPost(){if(!needDB())return;if(!user){$("authDialog").showModal();$("authMessage").textContent="Пост бичихийн тулд эхлээд нэвтэрнэ үү.";return}$("postForm").reset();$("postDialog").showModal()}
$("writePost").onclick=openPost;$("promptWrite").onclick=openPost;
$("postForm").onsubmit=async e=>{e.preventDefault();if(!user)return;let name=user.user_metadata?.display_name||user.email.split("@")[0];let {error}=await db.from("posts").insert({user_id:user.id,author_name:name,title:$("postTitle").value.trim(),book_title:$("postBook").value.trim(),rating:+$("postRating").value,content:$("postContent").value.trim(),image_url:$("postImage").value.trim()||null});if(error){$("postMessage").textContent=error.message;return}$("postDialog").close();toast("Пост нийтлэгдлээ!");loadPosts()};
async function loadPosts(){if(!db){$("postFeed").innerHTML='<div class="empty">Нийтийн пост, сэтгэгдлийг идэвхжүүлэхийн тулд README.md дээрх Supabase тохиргоог хийнэ үү.</div>';return}let {data,error}=await db.from("posts").select("id,user_id,author_name,title,book_title,rating,content,image_url,created_at,comments(count)").order("created_at",{ascending:false});if(error){$("postFeed").innerHTML=`<div class="empty">${esc(error.message)}</div>`;return}if(sort==="top")data.sort((a,b)=>b.rating-a.rating);$("postCount").textContent=data.length+" пост";$("postFeed").innerHTML=data.length?data.map(p=>`<article class="post"><div class="author"><div class="avatar">${esc((p.author_name||"Н")[0].toUpperCase())}</div><div><b>${esc(p.author_name)}</b><small>${date(p.created_at)}</small></div>${p.book_title?`<span class="tag">📖 ${esc(p.book_title)}</span>`:""}</div><h3>${esc(p.title)}</h3>${p.rating?`<div class="stars">${"★".repeat(p.rating)}${"☆".repeat(5-p.rating)}</div>`:""}<div class="post-content">${esc(p.content)}</div>${p.image_url?`<img src="${esc(p.image_url)}" alt="Постын зураг" onerror="this.hidden=true">`:""}<div class="post-actions"><button data-comments="${p.id}">♡ Сэтгэгдэл (${p.comments?.[0]?.count||0})</button>${user?.id===p.user_id?`<button data-delete="${p.id}">Устгах</button>`:""}</div></article>`).join():'<div class="empty">Одоогоор пост алга. Анхны постыг чи бичээрэй. ♡</div>'}
$("feedTabs").onclick=e=>{let b=e.target.closest("[data-sort]");if(!b)return;sort=b.dataset.sort;document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));loadPosts()};
$("postFeed").onclick=async e=>{let c=e.target.closest("[data-comments]"),d=e.target.closest("[data-delete]");if(c)openComments(c.dataset.comments);if(d&&confirm("Энэ постыг устгах уу?")){let {error}=await db.from("posts").delete().eq("id",d.dataset.delete);if(error)toast(error.message);else{toast("Пост устлаа");loadPosts()}}};
async function openComments(id){if(!needDB())return;postId=id;let {data:p,error}=await db.from("posts").select("title,content").eq("id",id).single();if(error){toast(error.message);return}$("commentsPost").innerHTML=`<b>${esc(p.title)}</b><br>${esc(p.content)}`;$("commentsDialog").showModal();loadComments()}
async function loadComments(){let {data,error}=await db.from("comments").select("author_name,content,created_at").eq("post_id",postId).order("created_at");$("commentsList").innerHTML=error?esc(error.message):data.length?data.map(c=>`<div class="comment"><b>${esc(c.author_name)}</b><p>${esc(c.content)}</p><small>${date(c.created_at)}</small></div>`).join():'<p class="soft">Одоогоор сэтгэгдэл алга. Эхнийхийг үлдээгээрэй.</p>'}
$("commentForm").onsubmit=async e=>{e.preventDefault();if(!user){$("commentMessage").textContent="Сэтгэгдэл бичихийн тулд нэвтэрнэ үү.";return}let name=user.user_metadata?.display_name||user.email.split("@")[0];let {error}=await db.from("comments").insert({post_id:postId,user_id:user.id,author_name:name,content:$("commentText").value.trim()});if(error){$("commentMessage").textContent=error.message;return}$("commentText").value="";loadComments();loadPosts()};

function renderBooks(){
  localStorage.setItem("nomyn-books",JSON.stringify(books));
  $("shelfTotal").textContent=books.length;
  $("shelfRead").textContent=books.filter(b=>b.status==="read").length;
  $("shelfWant").textContent=books.filter(b=>b.status==="want").length;
  $("shelfGrid").innerHTML=books.length?books.map(b=>`<article class="shelf-book">
    ${b.cover?`<img class="cover" src="${b.cover}" alt="${esc(b.title)} номын зураг">`:`<div class="no-cover">♡ Ном</div>`}
    <div class="book-info"><small>${b.status==="read"?"УНШСАН":b.status==="reading"?"УНШИЖ БУЙ":"УНШИХ"}</small>
    <h3>${esc(b.title)}</h3><p>${esc(b.author||"Зохиолч тодорхойгүй")}</p>
    ${b.rating?`<div class="stars">${"★".repeat(b.rating)}${"☆".repeat(5-b.rating)}</div>`:""}
    ${b.review?`<p class="review">${esc(b.review)}</p>`:`<p class="review">Сэтгэгдэл хараахан бичээгүй байна.</p>`}</div>
    <div class="book-tools"><button data-edit="${b.id}">✎ Засах / сэтгэгдэл</button><button data-remove="${b.id}">Устгах ×</button></div>
  </article>`).join():'<p class="empty">Номын тавиураа анхны номоороо эхлүүлээрэй. ♡</p>';
}
function compressImage(file){
  return new Promise((resolve,reject)=>{
    if(!file){resolve("");return}
    if(!file.type.startsWith("image/")){reject(new Error("Зургийн файл сонгоно уу."));return}
    const reader=new FileReader();
    reader.onerror=()=>reject(new Error("Зургийг уншиж чадсангүй."));
    reader.onload=()=>{
      const img=new Image();
      img.onerror=()=>reject(new Error("Зургийг нээж чадсангүй."));
      img.onload=()=>{
        const max=700,scale=Math.min(1,max/Math.max(img.width,img.height));
        const canvas=document.createElement("canvas");
        canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
        canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
        resolve(canvas.toDataURL("image/jpeg",.78));
      };
      img.src=reader.result;
    };
    reader.readAsDataURL(file);
  });
}
let editingBookId=null;
function openBookEditor(book=null){
  editingBookId=book?.id??null;
  $("bookForm").reset();
  $("bookName").value=book?.title||"";
  $("bookWriter").value=book?.author||"";
  $("bookState").value=book?.status||"want";
  $("bookRating").value=String(book?.rating||0);
  $("bookReview").value=book?.review||"";
  $("bookDialog").querySelector("h2").textContent=book?"Номын тэмдэглэл засах":"Ном нэмэх";
  $("bookForm").querySelector("button.full").textContent=book?"Хадгалах":"Тавиурт нэмэх";
  $("bookDialog").showModal();
}
$("addBook").onclick=()=>openBookEditor();
$("bookForm").onsubmit=async e=>{
  e.preventDefault();
  const file=$("bookCover").files[0];
  let cover="";
  try{cover=file?await compressImage(file):(editingBookId?(books.find(b=>b.id===editingBookId)?.cover||""):"")}
  catch(err){toast(err.message);return}
  const data={title:$("bookName").value.trim(),author:$("bookWriter").value.trim(),status:$("bookState").value,rating:+$("bookRating").value,review:$("bookReview").value.trim()};
  if(editingBookId){
    books=books.map(b=>b.id===editingBookId?{...b,...data,cover}:b);
  }else{
    books.unshift({id:Date.now(),...data,cover});
  }
  $("bookDialog").close();e.target.reset();renderBooks();toast(editingBookId?"Тэмдэглэл шинэчлэгдлээ":"Ном нэмэгдлээ");editingBookId=null;
};
$("shelfGrid").onclick=e=>{
  let remove=e.target.closest("[data-remove]"),edit=e.target.closest("[data-edit]");
  if(remove){books=books.filter(x=>String(x.id)!==remove.dataset.remove);renderBooks();toast("Ном устлаа")}
  if(edit){let book=books.find(x=>String(x.id)===edit.dataset.edit);if(book)openBookEditor(book)}
};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$(b.dataset.close).close());
$("mobileMenu").onclick=()=>document.querySelector("nav").classList.toggle("open");document.querySelectorAll("nav a").forEach(a=>a.onclick=()=>document.querySelector("nav").classList.remove("open"));
authMode("login");renderBooks();initAuth().then(loadPosts);
