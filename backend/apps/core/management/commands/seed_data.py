"""
Seed data command - Ma'lumotlar bazasini test ma'lumotlari bilan to'ldirish
"""
import random
from datetime import date, timedelta
from decimal import Decimal
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.accounts.models import Region, District, Mahalla
from apps.families.models import Family, FamilyMember
from apps.applications.models import Application
from apps.assistance.models import AssistanceType, AssistanceRecord
from apps.complaints.models import Complaint

User = get_user_model()

# O'zbek ismlari
FIRST_NAMES_MALE = ['Abdulla', 'Akbar', 'Aziz', 'Baxtiyor', 'Dilshod', 'Eldor', 'Farhod', 'Jasur', 'Karim', 'Mansur', 'Nodir', 'Olim', 'Rustam', 'Sardor', 'Temur', 'Ulugbek', 'Xurshid', 'Yusuf', 'Zafar']
FIRST_NAMES_FEMALE = ['Aziza', 'Barno', 'Dilnoza', 'Feruza', 'Gulnora', 'Hilola', 'Iroda', 'Kamola', 'Lola', 'Madina', 'Nodira', 'Ozoda', 'Rano', 'Sabina', 'Umida', 'Vasila', 'Xurshida', 'Yulduz', 'Zarifa']
LAST_NAMES = ['Aliyev', 'Bekmurodov', 'Ergashev', 'Ismoilov', 'Karimov', 'Mirzayev', 'Nazarov', 'Qodirov', 'Rahimov', 'Salimov', 'Tursunov', 'Umarov', 'Xolmatov', 'Yusupov', 'Zokirov']

STREETS = ['Mustaqillik', 'Navoiy', 'Amir Temur', 'Bobur', 'Buyuk Turon', 'Shota Rustaveli', 'Oybek', 'Hamza', 'Furqat', 'Labzak', 'Chilanzar', 'Sergeli', 'Yunusobod', 'Mirzo Ulugbek']


class Command(BaseCommand):
    help = "Ma'lumotlar bazasini test ma'lumotlari bilan to'ldirish"

    def handle(self, *args, **options):
        self.stdout.write('Seed data yaratilmoqda...\n')

        # 1. Viloyat, Tuman, Mahalla
        self.create_locations()

        # 2. Foydalanuvchilar
        self.create_users()

        # 3. Oilalar
        self.create_families()

        # 4. Arizalar
        self.create_applications()

        # 5. Yordam turlari
        self.create_assistance_types()

        # 6. Yordam yozuvlari
        self.create_assistance_records()

        # 7. Shikoyatlar
        self.create_complaints()

        self.stdout.write(self.style.SUCCESS('\n✅ Seed data muvaffaqiyatli yaratildi!'))

    def create_locations(self):
        self.stdout.write('🏛️  Viloyatlar va tumanlar yaratilmoqda...')

        regions_data = [
            ('Toshkent shahri', 'TSH', [
                ('Chilanzar tumani', 'TSH01'),
                ('Sergeli tumani', 'TSH02'),
                ('Yunusobod tumani', 'TSH03'),
                ('Mirzo Ulugbek tumani', 'TSH04'),
            ]),
            ('Toshkent viloyati', 'TV', [
                ('Chirchiq shahri', 'TV01'),
                ('Olmaliq shahri', 'TV02'),
                ('Angren shahri', 'TV03'),
            ]),
            ('Samarqand viloyati', 'SV', [
                ('Samarqand shahri', 'SV01'),
                ('Urgut tumani', 'SV02'),
                ('Kattaqo\'rg\'on tumani', 'SV03'),
            ]),
            ('Buxoro viloyati', 'BV', [
                ('Buxoro shahri', 'BV01'),
                ('Kogon tumani', 'BV02'),
            ]),
        ]

        mahalla_names = [
            'Baxt', 'Do\'stlik', 'Tinchlik', 'Navruz', 'Bobur', 'Navro\'z',
            'Mustaqillik', 'Ezgulik', 'Mehr', 'Mehnat', 'Qadriyat', 'Farovonlik'
        ]

        mahalla_counter = 1
        for region_name, region_code, districts in regions_data:
            region, _ = Region.objects.get_or_create(
                code=region_code,
                defaults={'name': region_name}
            )

            for district_name, district_code in districts:
                district, _ = District.objects.get_or_create(
                    code=district_code,
                    defaults={'name': district_name, 'region': region}
                )

                # 3 ta mahalla har bir tuman uchun
                for i in range(3):
                    mahalla_name = random.choice(mahalla_names)
                    Mahalla.objects.get_or_create(
                        code=f'M{mahalla_counter:04d}',
                        defaults={
                            'name': f'{mahalla_name} MFY',
                            'district': district,
                            'address': f'{district_name}, {mahalla_name} ko\'chasi'
                        }
                    )
                    mahalla_counter += 1

        self.stdout.write(f'  ✓ {Region.objects.count()} viloyat, {District.objects.count()} tuman, {Mahalla.objects.count()} mahalla')

    def create_users(self):
        self.stdout.write('👤 Foydalanuvchilar yaratilmoqda...')

        mahallas = list(Mahalla.objects.all())
        if not mahallas:
            return

        users_data = [
            ('mahalla_user1', 'mahalla', 'Akmal', 'Aliyev'),
            ('mahalla_user2', 'mahalla', 'Bobur', 'Karimov'),
            ('mahalla_user3', 'mahalla', 'Diyora', 'Rahimova'),
            ('tuman_user1', 'tuman', 'Eldor', 'Nazarov'),
            ('tuman_user2', 'tuman', 'Farrux', 'Ergashev'),
        ]

        for username, role, first_name, last_name in users_data:
            mahalla = random.choice(mahallas)
            if not User.objects.filter(username=username).exists():
                User.objects.create_user(
                    username=username,
                    password='user123',
                    first_name=first_name,
                    last_name=last_name,
                    role=role,
                    region=mahalla.district.region,
                    district=mahalla.district,
                    mahalla=mahalla,
                    phone=f'+998{random.randint(90, 99)}{random.randint(1000000, 9999999)}',
                    position=f'{role.title()} xodimi'
                )

        self.stdout.write(f'  ✓ {User.objects.count()} foydalanuvchi')

    def create_families(self):
        self.stdout.write('👨‍👩‍👧‍👦 Oilalar yaratilmoqda...')

        mahallas = list(Mahalla.objects.all())
        users = list(User.objects.filter(role='mahalla'))
        if not mahallas:
            return

        housing_types = ['own', 'rent', 'relative', 'dormitory', 'homeless']
        income_levels = ['none', 'very_low', 'low', 'medium', 'above_medium']

        for i in range(25):
            mahalla = random.choice(mahallas)
            last_name = random.choice(LAST_NAMES)
            first_name = random.choice(FIRST_NAMES_MALE)
            full_name = f'{last_name} {first_name} {random.choice(FIRST_NAMES_MALE)}ovich'

            housing = random.choice(housing_types)
            income = random.choice(income_levels)
            
            income_amounts = {
                'none': 0, 'very_low': 350000, 'low': 750000, 
                'medium': 1500000, 'above_medium': 2500000
            }

            family = Family.objects.create(
                head_full_name=full_name,
                head_passport_series=random.choice(['AA', 'AB', 'AC', 'AD']),
                head_passport_number=str(random.randint(1000000, 9999999)),
                head_pinfl=str(random.randint(10000000000000, 99999999999999)),
                head_phone=f'+998{random.randint(90, 99)}{random.randint(1000000, 9999999)}',
                region=mahalla.district.region,
                district=mahalla.district,
                mahalla=mahalla,
                address=f'{random.choice(STREETS)} ko\'chasi, {random.randint(1, 150)}-uy',
                housing_type=housing,
                housing_condition=random.randint(2, 9),
                total_area=Decimal(str(random.randint(30, 150))),
                members_count=random.randint(2, 8),
                children_count=random.randint(0, 5),
                elderly_count=random.randint(0, 2),
                disabled_count=random.randint(0, 2),
                income_level=income,
                monthly_income=Decimal(str(income_amounts[income] + random.randint(-100000, 100000))),
                has_debt=random.choice([True, False]),
                is_single_parent=random.choice([True, False, False, False]),
                has_chronic_illness=random.choice([True, False, False]),
                is_verified=random.choice([True, True, False]),
                created_by=random.choice(users) if users else None,
            )

            # Oila a'zolarini qo'shish
            members_to_create = min(family.members_count - 1, 4)
            relationships = ['spouse', 'child', 'child', 'parent', 'grandparent']

            for j in range(members_to_create):
                is_female = random.choice([True, False])
                member_first = random.choice(FIRST_NAMES_FEMALE if is_female else FIRST_NAMES_MALE)
                
                FamilyMember.objects.create(
                    family=family,
                    full_name=f'{last_name} {member_first}',
                    birth_date=date.today() - timedelta(days=random.randint(365, 25000)),
                    relationship=relationships[j % len(relationships)],
                    is_employed=random.choice([True, False]),
                    is_student=random.choice([True, False, False]),
                    disability_type=random.choice(['none', 'none', 'none', 'group2', 'group3']),
                )

        self.stdout.write(f'  ✓ {Family.objects.count()} oila, {FamilyMember.objects.count()} a\'zo')

    def create_applications(self):
        self.stdout.write('📝 Arizalar yaratilmoqda...')

        families = list(Family.objects.all())
        users = list(User.objects.filter(role__in=['mahalla', 'tuman']))
        if not families:
            return

        app_types = ['material', 'food', 'financial', 'medical', 'housing', 'education']
        statuses = ['new', 'new', 'checking', 'checking', 'approving', 'assigned', 'delivered', 'closed', 'rejected']

        for i in range(30):
            family = random.choice(families)
            app_type = random.choice(app_types)
            status = random.choice(statuses)

            descriptions = {
                'material': 'Kiyim-kechak va uy-ro\'zg\'or buyumlari kerak',
                'food': 'Oziq-ovqat mahsulotlari bilan yordam so\'rayman',
                'financial': 'Moliyaviy qiyinchilik tufayli yordam so\'rayman',
                'medical': 'Davolanish uchun yordam kerak',
                'housing': 'Uy ta\'miriga yordam so\'rayman',
                'education': 'Bolalarni ta\'lim uchun yordam kerak',
            }

            Application.objects.create(
                family=family,
                applicant_name=family.head_full_name,
                applicant_phone=family.head_phone,
                application_type=app_type,
                status=status,
                description=descriptions.get(app_type, 'Yordam so\'rayman'),
                requested_amount=Decimal(str(random.randint(500000, 5000000))) if app_type == 'financial' else None,
                is_urgent=random.choice([True, False, False, False]),
                priority_level=random.randint(1, 10),
                created_by=random.choice(users) if users else None,
            )

        self.stdout.write(f'  ✓ {Application.objects.count()} ariza')

    def create_assistance_types(self):
        self.stdout.write('🎁 Yordam turlari yaratilmoqda...')

        types_data = [
            ('Kiyim-kechak', 'material', 500000),
            ('Uy jihozlari', 'material', 2000000),
            ('Oziq-ovqat to\'plami', 'food', 300000),
            ('Bayram sovg\'asi', 'food', 200000),
            ('Bir martalik nafaqa', 'financial', 1000000),
            ('Oylik nafaqa', 'financial', 500000),
            ('Dori-darmon', 'medical', 1000000),
            ('Davolanish xarajatlari', 'medical', 5000000),
            ('Uy ta\'miri', 'housing', 10000000),
            ('Maktab jihozlari', 'education', 300000),
            ('Talaba stipendiyasi', 'education', 500000),
        ]

        for name, category, amount in types_data:
            AssistanceType.objects.get_or_create(
                name=name,
                defaults={
                    'category': category,
                    'description': f'{name} - {category} toifasidagi yordam',
                    'fixed_amount': Decimal(str(amount)),
                    'min_scoring_percentage': random.randint(30, 70),
                    'is_active': True,
                }
            )

        self.stdout.write(f'  ✓ {AssistanceType.objects.count()} yordam turi')

    def create_assistance_records(self):
        self.stdout.write('📦 Yordam yozuvlari yaratilmoqda...')

        applications = list(Application.objects.filter(status__in=['assigned', 'delivered', 'closed']))
        assistance_types = list(AssistanceType.objects.all())
        users = list(User.objects.filter(role__in=['mahalla', 'tuman']))

        if not applications or not assistance_types:
            return

        statuses = ['planned', 'in_progress', 'delivered', 'delivered', 'delivered']

        for app in applications[:15]:
            assistance_type = random.choice(assistance_types)
            status = random.choice(statuses)

            AssistanceRecord.objects.create(
                application=app,
                family=app.family,
                assistance_type=assistance_type,
                status=status,
                amount=assistance_type.fixed_amount,
                planned_date=date.today() - timedelta(days=random.randint(1, 30)),
                delivered_date=date.today() - timedelta(days=random.randint(0, 15)) if status == 'delivered' else None,
                recipient_name=app.family.head_full_name if status == 'delivered' else '',
                assigned_by=random.choice(users) if users else None,
                delivered_by=random.choice(users) if status == 'delivered' and users else None,
            )

        self.stdout.write(f'  ✓ {AssistanceRecord.objects.count()} yordam yozuvi')

    def create_complaints(self):
        self.stdout.write('📢 Shikoyatlar yaratilmoqda...')

        users = list(User.objects.all())
        mahallas = list(Mahalla.objects.all())

        categories = ['service', 'delay', 'rejection', 'staff', 'other']
        statuses = ['new', 'new', 'in_review', 'in_review', 'responded', 'resolved']

        complaints_data = [
            ('Xizmat ko\'rsatish sifati past', 'Mahalla xodimi qo\'pol muomala qildi'),
            ('Ariza ko\'rib chiqilmayapti', 'Arizamni 2 hafta oldin berdim, javob yo\'q'),
            ('Yordam o\'z vaqtida yetkazilmadi', 'Rejalashtirilgan sanada yordam kelmadi'),
            ('Noto\'g\'ri rad etish', 'Arizamni sabab ko\'rsatmasdan rad qilishdi'),
            ('Hujjatlar yo\'qoldi', 'Topshirgan hujjatlarim yo\'qolib qoldi'),
            ('Kechikish', 'Juda uzoq vaqt kutdik'),
        ]

        for i in range(12):
            subject, description = random.choice(complaints_data)
            mahalla = random.choice(mahallas) if mahallas else None
            
            first_name = random.choice(FIRST_NAMES_MALE + FIRST_NAMES_FEMALE)
            last_name = random.choice(LAST_NAMES)

            Complaint.objects.create(
                complainant=random.choice(users) if users and random.choice([True, False]) else None,
                complainant_name=f'{last_name} {first_name}',
                complainant_phone=f'+998{random.randint(90, 99)}{random.randint(1000000, 9999999)}',
                category=random.choice(categories),
                subject=subject,
                description=description,
                status=random.choice(statuses),
                region=mahalla.district.region if mahalla else None,
                district=mahalla.district if mahalla else None,
                mahalla=mahalla,
                assigned_to=random.choice(users) if users else None,
            )

        self.stdout.write(f'  ✓ {Complaint.objects.count()} shikoyat')
