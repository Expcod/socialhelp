# Ijtimoiy Yordam Tizimini kompyuterga o'rnatish va ishga tushirish

Bu yo'riqnoma dasturlashdan xabari bo'lmagan foydalanuvchi uchun yozilgan. Qadamlarni ketma-ket bajarsangiz, loyiha kompyuterda ishga tushadi.

## 1. Kerakli dasturlar

Avval kompyuterga quyidagi dasturlar o'rnatilgan bo'lishi kerak:

1. **Python 3.11 yoki 3.12**
   - Yuklab olish: https://www.python.org/downloads/
   - O'rnatishda **Add Python to PATH** degan joyni belgilab qo'ying.

2. **Node.js LTS**
   - Yuklab olish: https://nodejs.org/
   - LTS versiyasini tanlang.

3. **Visual Studio Code** yoki oddiy terminal
   - Yuklab olish: https://code.visualstudio.com/

Tekshirish uchun **PowerShell** ochib quyidagilarni yozing:

```powershell
python --version
node --version
npm --version
```

Agar versiyalar chiqsa, dasturlar to'g'ri o'rnatilgan.

## 2. Loyihani joylashtirish

Loyiha papkasini kompyuterda qulay joyga qo'ying. Masalan:

```text
C:\Users\Surface PC\Desktop\social helping system
```

Papka ichida quyidagilar bo'lishi kerak:

```text
backend
frontend
INSTALL_GUIDE_UZ.md
```

## 3. Backendni tayyorlash

Backend bu tizimning ma'lumotlar va API qismi.

PowerShell oching va loyiha ichidagi `backend` papkasiga kiring:

```powershell
cd "C:\Users\Surface PC\Desktop\social helping system\backend"
```

Kerakli Python paketlarini o'rnating:

```powershell
pip install -r requirements.txt
```

Ma'lumotlar bazasini tayyorlang:

```powershell
python manage.py migrate
```

Admin panel uchun superadmin yarating:

```powershell
python manage.py createsuperuser
```

Savollarga javob bering:

```text
Username: admin
Email address: admin@example.com
Password: kamida 8 belgili parol
Password again: shu parolni qayta kiriting
```

Eslatma: parol yozilayotganda ekranda ko'rinmaydi. Bu normal holat.

Jazzmin admin panel uchun static fayllarni yig'ing:

```powershell
python manage.py collectstatic --noinput
```

Backendni ishga tushiring:

```powershell
python manage.py runserver 127.0.0.1:8000
```

Backend ishlasa, terminalda taxminan shunday yozuv chiqadi:

```text
Watching for file changes with StatReloader
```

Bu oynani yopmang.

## 4. Frontendni tayyorlash

Frontend bu brauzerda ochiladigan sayt qismi.

Yangi PowerShell oynasini oching va `frontend` papkasiga kiring:

```powershell
cd "C:\Users\Surface PC\Desktop\social helping system\frontend"
```

Kerakli Node paketlarini o'rnating:

```powershell
npm install
```

Frontendni ishga tushiring:

```powershell
npm run dev
```

Terminalda quyidagiga o'xshash yozuv chiqadi:

```text
Local: http://localhost:3000
Ready
```

Bu oynani ham yopmang.

## 5. Saytni ochish

Brauzerda quyidagi manzilni oching:

```text
http://localhost:3000
```

Admin panel uchun:

```text
http://localhost:8000/admin/
```

API hujjatlari uchun:

```text
http://localhost:8000/api/docs/
```

## 6. Tizimga kirish

Oddiy saytga kirish:

```text
http://localhost:3000/login
```

Superadmin sifatida kirish uchun `createsuperuser` paytida yaratgan username va parolni kiriting.

Superadmin kirgandan keyin dashboard ichida **Admin panel** menyusi ko'rinadi. U yerda:

- foydalanuvchilarni ko'rish;
- yangi admin yaratish;
- arizalarni ko'rish;
- shikoyatlarni ko'rish;
- umumiy statistikani ko'rish mumkin.

## 7. Har safar ishga tushirish tartibi

Keyingi safar kompyuterni yoqganda ham 2 ta terminal kerak bo'ladi.

1-terminal, backend:

```powershell
cd "C:\Users\Surface PC\Desktop\social helping system\backend"
python manage.py runserver 127.0.0.1:8000
```

2-terminal, frontend:

```powershell
cd "C:\Users\Surface PC\Desktop\social helping system\frontend"
npm run dev
```

Keyin brauzerda oching:

```text
http://localhost:3000
```

## 8. Test ma'lumotlarini qo'shish

Agar tizimda namunaviy viloyat, tuman, mahalla, oila, ariza va shikoyatlar bo'lishini xohlasangiz, backend terminalida quyidagini bajaring:

```powershell
python manage.py seed_data
```

Bu majburiy emas, faqat demo uchun kerak.

## 9. Ko'p uchraydigan xatolar

### `python` tanilmayapti

Python PATHga qo'shilmagan bo'lishi mumkin. Pythonni qayta o'rnating va **Add Python to PATH** belgisini tanlang.

### `npm` yoki `node` tanilmayapti

Node.js o'rnatilmagan yoki terminal qayta ochilmagan. Node.js LTS o'rnating va PowerShellni qayta oching.

### `port 3000 is already in use`

Frontend allaqachon ishlayotgan bo'lishi mumkin. Eski terminalni yoping yoki kompyuterni qayta ishga tushiring. Keyin yana:

```powershell
npm run dev
```

### `port 8000 is already in use`

Backend allaqachon ishlayotgan bo'lishi mumkin. Eski backend terminalini yoping yoki kompyuterni qayta ishga tushiring. Keyin yana:

```powershell
python manage.py runserver 127.0.0.1:8000
```

### Frontend g'alati xato bersa

`frontend` papkasida quyidagilarni bajaring:

```powershell
Remove-Item ".next" -Recurse -Force
npm install
npm run dev
```

### Backend paket xatosi bersa

`backend` papkasida quyidagini qayta bajaring:

```powershell
pip install -r requirements.txt
python manage.py migrate
```

## 10. Muhim eslatmalar

- Backend terminali yopilsa, sayt ma'lumot ololmaydi.
- Frontend terminali yopilsa, sayt `localhost:3000`da ochilmaydi.
- Ma'lumotlar hozir `backend\db.sqlite3` faylida saqlanadi.
- `db.sqlite3` faylini o'chirsangiz, tizimdagi ma'lumotlar ham o'chadi.

## 11. Qisqa ishga tushirish

Agar hammasi oldin o'rnatilgan bo'lsa, faqat shu ikki buyruq yetarli.

Backend terminal:

```powershell
cd "C:\Users\Surface PC\Desktop\social helping system\backend"
python manage.py runserver 127.0.0.1:8000
```

Frontend terminal:

```powershell
cd "C:\Users\Surface PC\Desktop\social helping system\frontend"
npm run dev
```

Sayt:

```text
http://localhost:3000
```
