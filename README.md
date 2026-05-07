# Ijtimoiy Yordam Tizimi

Ijtimoiy yordamga muhtoj oilalarni ro'yxatga olish, holat baholash va yordam taqsimlash jarayonlarini boshqarish uchun yagona platforma.

## 🚀 Texnologiyalar

### Backend
- **Python 3.11** + **Django 5.0** + **Django REST Framework**
- **SQLite3** - Lokal ma'lumotlar bazasi
- **JWT Authentication** - Xavfsiz autentifikatsiya
- **drf-spectacular** - API hujjatlash

### Frontend
- **Next.js 14** + **React 18** + **TypeScript**
- **Tailwind CSS** - Zamonaviy styling
- **Zustand** - State boshqaruvi
- **React Hook Form** - Forma validatsiyasi

---

## 📁 Loyiha strukturasi

```
social-helping-system/
├── backend/                    # Django backend
│   ├── apps/
│   │   ├── accounts/          # Foydalanuvchilar, rollar
│   │   ├── families/          # Oilalar reyestri
│   │   ├── applications/      # Arizalar
│   │   ├── scoring/           # Scoring tizimi
│   │   ├── assistance/        # Yordam turlari
│   │   ├── complaints/        # Shikoyatlar
│   │   └── audit/             # Audit log
│   ├── config/                # Django settings
│   └── requirements.txt
├── frontend/                   # Next.js frontend
│   ├── src/
│   │   ├── app/               # App Router pages
│   │   ├── components/        # UI komponentlar
│   │   ├── lib/               # API, Auth
│   │   └── types/             # TypeScript types
│   └── package.json
```

---

## 🛠️ O'rnatish va ishga tushirish

#### Backend
```bash
cd backend

# Virtual environment yaratish
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Kutubxonalarni o'rnatish
pip install -r requirements.txt

# .env faylini yaratish (ixtiyoriy)
cp .env.example .env

# Migratsiyalarni bajarish
python manage.py migrate

# Superuser yaratish
python manage.py createsuperuser

# Serverni ishga tushirish
python manage.py runserver
```

#### Frontend
```bash
cd frontend

# Paketlarni o'rnatish
npm install

# Dev serverni ishga tushirish
npm run dev
```

---

## 🔐 Foydalanuvchi rollari

| Rol | Vakolatlar |
|-----|------------|
| **Administrator** | Barcha tizim sozlamalari, foydalanuvchilar boshqaruvi |
| **Tuman xodimi** | Tuman bo'yicha statistika, arizalarni tasdiqlash |
| **Mahalla xodimi** | Oilalar reyestri, arizalar yaratish, scoring |
| **Fuqaro** | Ariza yuborish, shikoyat yuborish |

---

## 📚 API Endpoints

### Autentifikatsiya
- `POST /api/token/` - JWT token olish
- `POST /api/token/refresh/` - Token yangilash
- `POST /api/accounts/register/` - Ro'yxatdan o'tish

### Oilalar
- `GET/POST /api/families/` - Oilalar ro'yxati
- `GET/PUT/DELETE /api/families/{id}/` - Oila tafsilotlari
- `POST /api/families/{id}/verify/` - Oilani tasdiqlash
- `GET /api/families/statistics/` - Statistika

### Arizalar
- `GET/POST /api/applications/` - Arizalar
- `POST /api/applications/{id}/change_status/` - Status o'zgartirish
- `GET /api/applications/statistics/` - Statistika

### Scoring
- `POST /api/scoring/results/calculate/` - Ball hisoblash
- `POST /api/scoring/results/{id}/approve/` - Tasdiqlash

### Yordam
- `GET/POST /api/assistance/types/` - Yordam turlari
- `GET/POST /api/assistance/records/` - Yordam yozuvlari
- `POST /api/assistance/records/{id}/confirm_delivery/` - Yetkazishni tasdiqlash

### Shikoyatlar
- `GET/POST /api/complaints/` - Shikoyatlar
- `POST /api/complaints/{id}/respond/` - Javob berish
- `POST /api/complaints/{id}/resolve/` - Hal qilish

### Audit
- `GET /api/audit/logs/` - Audit loglar (faqat admin)
- `GET /api/audit/logs/statistics/` - Statistika

---

## 📖 API Hujjatlari

Swagger UI: [http://localhost:8000/api/docs/](http://localhost:8000/api/docs/)

---

## 🧪 Testlar

```bash
# Backend testlar
cd backend
python manage.py test

# Frontend testlar
cd frontend
npm test
```

---

## 📄 Litsenziya

MIT License
