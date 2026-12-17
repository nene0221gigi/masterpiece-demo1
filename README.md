# Номын өргөө — Номын клуб

## Файлууд
- `index.html` — веб сайтын бүтэц
- `style.css` — ягаан, номын клубын дизайн
- `script.js` — нэвтрэх, пост, сэтгэгдэл, номын тавиур
- `supabase-setup.sql` — нийтийн пост, сэтгэгдлийн мэдээллийн сан

## A. Supabase холбох (олон хүн постлохын тулд заавал)
1. https://supabase.com дээр бүртгүүлээд **New project** үүсгэ.
2. Зүүн талын **SQL Editor** рүү ор.
3. `supabase-setup.sql` файлын бүх кодыг хуулж SQL Editor-т paste хийгээд **Run** дар.
4. **Project Settings → API** эсвэл **Connect** хэсгээс Project URL болон anon/public key-гээ хуул.
5. `script.js`-ийн эхний хоёр мөрөнд өөрийн мэдээллээ тавь:
   - `YOUR_SUPABASE_URL` → Project URL
   - `YOUR_SUPABASE_ANON_KEY` → anon/public key
6. `service_role` эсвэл secret key-г хэзээ ч веб кодод бүү хий.

## B. GitHub Pages дээр нийтлэх
1. https://github.com → **New repository** → нэр `nomyn-urguu-community` → **Public** → Create.
2. **Add file → Upload files** дээр энэ хавтасны 5 файлыг оруул.
3. **Commit changes** дар.
4. **Settings → Pages → Deploy from a branch** сонго.
5. Branch `main`, folder `/ (root)` сонгоод Save.
6. Pages дээр гарч ирэх холбоосоор сайтаа нээ.

## C. Нэвтрэлтийн тохиргоо
Supabase → Authentication → URL Configuration хэсэгт GitHub Pages сайтынхаа URL-ийг Site URL болон Redirect URLs-д нэм. И-мэйл баталгаажуулалт асаалттай бол шинэ хэрэглэгч и-мэйлээ баталгаажуулна.

## Анхаарах зүйл
- Нийтийн пост, сэтгэгдэл Supabase-д хадгалагдан бүх зочинд харагдана.
- Пост бичих, сэтгэгдэл үлдээхэд бүртгэлээр нэвтэрнэ.
- Номын тавиур одоогоор тухайн browser-д хадгалагдана.
- Зураг оруулахдаа зургийн URL ашиглана; файл upload хийх хэсэг энэ хувилбарт байхгүй.
- Нийтийн сайт тул зохисгүй пост, сэтгэгдлийг хянах, устгах журам хэрэгтэй.
