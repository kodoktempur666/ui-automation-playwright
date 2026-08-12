# playwright-lapor-go

QA Automation E2E untuk **SP4N-LAPOR! versi 3.5** (`https://www.lapor.go.id/`) menggunakan Playwright JavaScript dan Page Object Model (POM).

## Cakupan

1. Navigasi beranda ke **Tentang LAPOR!** dan **Statistik**.
2. Login pengguna dengan akun LAPOR! versi 3.5.
3. Pencarian/filter laporan berdasarkan instansi dan verifikasi rekap Statistik.
4. Pengisian dan submit pengaduan jalan rusak setelah login.


## Struktur

```text
plawright-lapor-go/
├── pages/
│   ├── BasePage.js
│   ├── HomePage.js
│   ├── LoginPage.js
│   ├── ReportPage.js
│   └── SearchPage.js
├── tests/
│   └── lapor.spec.js
├── playwright.config.js
├── playwright-mcp.config.json
├── package.json
└── README.md
```

## Instalasi

```bash
npm install
npx playwright install chromium
```

Jika Linux melaporkan library sistem belum tersedia:

```bash
sudo npx playwright install-deps chromium
```

## Menjalankan test

```bash
npm test                 # headless, parallel
npm run test:headed      # browser terlihat
npm run test:ui          # Playwright UI Mode
npm run test:debug       # Playwright Inspector
npm run report           # buka HTML report terakhir
```

Menjalankan test tanpa submit laporan nyata:

```bash
npx playwright test tests/lapor.spec.js --project=chromium --grep-invert "pengaduan jalan rusak"
```

Menjalankan hanya flow submit pengaduan nyata:

```bash
npx playwright test tests/lapor.spec.js --project=chromium --grep "pengaduan jalan rusak" --reporter=list
```

Flow submit pengaduan mengisi data berikut:

- judul: `Jalan Umum Rusak dan Banyak Lubang`
- lokasi: `Purwokerto Kidul`
- instansi: `Kementerian Pekerjaan Umum`
- kategori: `Lainnya terkait Infrastruktur Jalan`
- anonim: aktif


Artefak kegagalan:

- screenshot: `test-results/`
- video: `test-results/`
- HTML report: `playwright-report/`
- trace: disimpan pada retry pertama (umumnya aktif di CI karena retries = 2)


