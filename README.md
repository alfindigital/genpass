# GenPass: Pembuat Password Acak

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Aplikasi web sederhana untuk membuat password acak dengan panjang dan jenis karakter yang bisa diatur, lalu menyalinnya dengan satu klik.

Demo online: saat ini belum ada alamat publik yang terverifikasi untuk repo ini. Jalankan sendiri dengan langkah di bawah.

## Yang bisa dilakukan

- Panjang password 8 sampai 128 karakter (geser slider, bawaan 16).
- Pilih huruf besar, huruf kecil, angka, dan simbol.
- Salin ke clipboard dengan satu klik.
- Riwayat 5 password terakhir, bisa dihapus.
- Mode terang dan gelap; pengaturanmu diingat di browser.

## Catatan keamanan

- Password dibuat di browser dengan `Math.random()`, bukan generator acak kriptografis (`crypto.getRandomValues`). Untuk akun yang penting, pakai password manager atau tunggu versi yang diperbaiki.
- Riwayat 5 password terakhir disimpan apa adanya di `localStorage` browser ini. Hapus riwayat bila memakai komputer bersama.
- Saat dijalankan dalam mode produksi, aplikasi memuat Vercel Analytics (statistik pengunjung).

## Jalankan di komputer sendiri

Repo ini memakai pnpm (`pnpm-lock.yaml`).

```bash
git clone https://github.com/alfindigital/genpass.git
cd genpass
pnpm install
pnpm dev
```

Perintah lain: `pnpm lint`, `pnpm build`, `pnpm start`.

## Teknologi

Next.js, React, TypeScript, Tailwind CSS, shadcn/ui.

## Kontribusi dan keamanan

Lihat [CONTRIBUTING.md](CONTRIBUTING.md) dan [SECURITY.md](SECURITY.md).

## Lisensi

[MIT](LICENSE)
