# Agrosalt

Oqmang‘itdagi (Nukus tumani) demo dala uchun tuproq sho‘rlanishi monitoringi, ishlov rejasi va ekin tavsiyalari. Interfeys o‘zbek tilida.

## Windows’da ishga tushirish

Node.js 22.12 yoki undan yangi versiyasini o‘rnating. ZIP faylni `D:\Agrosalt` hosil bo‘ladigan qilib `D:\` diskiga oching va PowerShell’da quyidagilarni bajaring.

```powershell
Set-Location D:\Agrosalt
npm.cmd ci
npm.cmd run dev
```

Brauzerda terminal ko‘rsatgan manzilni oching. Odatdagi manzil [localhost:5173](http://localhost:5173).

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

Tayyor statik fayllar `dist/` papkasida hosil bo‘ladi.

## IoT va tavsiyalar

- `public/data/iot-mock.json` — dala, qurilma, boshlang‘ich o‘lchov va yuborish intervali.
- `src/telemetry.js` — har 12 daqiqalik oraliq uchun deterministik mock paket, oxirgi va keyingi paket soati hamda taymer.
- `src/analysis.js` — ECe va SAR bo‘yicha sho‘rlanish, ishlov rejasi va ekin chegaralariga asoslangan tavsiyalar.
- `src/weather.js` — Open-Meteo orqali Oqmang‘itdagi joriy havo harorati.
- `src/dashboard.js` — bosh sahifa, tuproq tahlili va ekin natijalarini ko‘rsatish.

Sahifa ochiq turganda navbatdagi mock paketdan tahlil avtomatik yangilanadi. Tabga qaytilganda eng so‘nggi 12 daqiqalik paket olinadi. Qo‘lda yangilash joriy paketni qayta hisoblaydi. Paket soatlari Asia/Tashkent vaqtida ko‘rsatiladi. IoT paketi simulyatsiya qilinadi, tavsiya moduli agronomik qoidalarga asoslangan demo hisoblanadi. Ob-havo uchun internet kerak.

## GitHub’ga ilk marta yuborish

GitHub’da bo‘sh repozitoriy yarating. Quyidagi manzilda `USERNAME` o‘rniga GitHub nomingizni va kerak bo‘lsa `agrosalt` o‘rniga repozitoriy nomini yozing.

```powershell
git init -b main
git add .
git commit -m "Initial Agrosalt project"
git remote add origin https://github.com/USERNAME/agrosalt.git
git push -u origin main
```
