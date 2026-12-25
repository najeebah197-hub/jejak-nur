# Panduan memasang المعرفة نور untuk kelas

Nama folder dan projek kekal `jejak-nur` kerana alamat web tidak sesuai menggunakan huruf Arab. Pelajar hanya nampak tajuk المعرفة نور.

Dua bahagian: **A. Google Sheets** (menyimpan jawapan, sijil, rakan dan sembang) dan **B. GitHub Pages** (alamat web untuk pelajar). Semuanya percuma. Buat sekali sahaja, di komputer.

## A. Google Sheets

1. Buka https://script.google.com dan log masuk. Gunakan akaun Gmail biasa, kerana akaun sekolah kadang-kadang menyekat langkah 7.
2. Klik **New project**. Namakan projek itu `Jejak Nur`.
3. Padam semua kod yang ada dalam `Code.gs`. Buka fail `Kode.gs` yang diberi, salin semuanya, dan tampal di situ. Tekan **Ctrl+S**.
4. Di atas, pilih fungsi **setupAppEnvironment**, kemudian klik **Run**.
5. Google akan meminta kebenaran. Klik **Review permissions** dan pilih akaun awak. Jika keluar amaran "Google hasn't verified this app", klik **Advanced**, kemudian **Go to Jejak Nur**, dan **Allow**. Amaran ini biasa kerana skrip ini berjalan dalam akaun awak sendiri. Kebenaran Google Drive diperlukan untuk menyimpan gambar sijil pelajar.
6. Lihat **Execution log** di bawah. Salin dan simpan di tempat selamat:
   - **KATA LALUAN GURU** (untuk awak sahaja)
   - **KOD KELAS** (untuk diberi kepada pelajar)
7. Klik **Deploy**, kemudian **New deployment**. Klik ikon gear dan pilih **Web app**. Tetapkan:
   - Execute as: **Me**
   - Who has access: **Anyone**
8. Klik **Deploy**, kemudian salin **Web app URL** yang berakhir dengan `/exec`.

## B. Alamat web untuk pelajar

1. Ekstrak `jejak-nur.zip`. Dalam folder `jejak-nur` awak patut nampak `index.html`, `css` dan `js`.
2. Buka `js/config.js` dengan Notepad. Gantikan `GANTI_DENGAN_URL_EXEC` dengan URL dari langkah A8. Kekalkan tanda petikan. Simpan.
3. Buat akaun di https://github.com, kemudian pasang **GitHub Desktop** dari https://desktop.github.com dan log masuk.
4. Dalam GitHub Desktop: **File**, **Add local repository**, pilih folder `jejak-nur` (folder yang mengandungi `index.html`). Klik pautan **create a repository**, kemudian **Create repository**.
5. Klik **Publish repository**. **Buang tanda** pada "Keep this code private", kemudian klik **Publish repository**. Kata laluan awak tidak ada dalam fail ini.
6. Di github.com, buka repositori itu: **Settings**, **Pages**. Di bawah Branch pilih **main** dan **/ (root)**, kemudian **Save**.
7. Tunggu 1 hingga 2 minit dan muat semula halaman itu. Alamat game akan muncul, contohnya `https://nama-awak.github.io/jejak-nur/`. Inilah yang diberi kepada pelajar.

## C. Cuba dahulu sebelum kelas

1. Buka alamat game, taip nama dan kod kelas, dan jawab satu soalan.
2. Buka alamat yang sama pada telefon dengan nama lain. Dalam kira-kira 10 saat, kedua-dua watak patut saling nampak.
3. Di skrin mula, klik **Ruang guru** dan masukkan kata laluan. Jawapan tadi patut ada di **Jawapan pelajar**.
4. Selepas seorang pelajar bergraduat dan menekan **Simpan sijil dan hantar kepada guru**, sijilnya patut ada di **Sijil**.
5. Di **Tetapan**, tukar kata laluan guru dan tetapkan kod kelas awak sendiri, contohnya `KELAS7A, KELAS7B`.

## D. Kegunaan harian

| Mahu | Di mana |
|---|---|
| Menyemak soalan dan jawapan | Ruang guru, Jawapan pelajar, atau Google Sheet "Jejak Nur: Jawapan Pelajar" |
| Melihat sijil pelajar | Ruang guru, Sijil, atau folder Google Drive "Jejak Nur: Sijil Pelajar" |
| Menukar soalan, cerita atau ringkasan sekolah (BM, BI dan BA) | Ruang guru, Soalan, kemudian Simpan |
| Membaca sembang atau menghentikan seorang pelajar | Ruang guru, Sembang |
| Menutup sembang semasa kelas | Ruang guru, Tetapan |

Jika satu komputer dikongsi, tekan **Pelajar lain** di skrin mula sebelum pelajar seterusnya bermain. Ini memadam kemajuan pada komputer itu, tetapi jawapan yang sudah dihantar kekal dalam Google Sheet.

Pelajar memilih bahasa sebelum memilih watak. Selepas menekan **Mula kembara**, bahasa dikunci hingga sijil dijana. Jika tersalah pilih, tekan **Pelajar lain** untuk bermula semula.

## E. Jika ada masalah

| Masalah | Penyelesaian |
|---|---|
| Halaman 404 | `index.html` tidak berada di paras paling atas repositori. Ulang B4 dengan folder yang betul. |
| Masih tertulis "Mod cubaan" | `js/config.js` belum diisi. Betulkan, kemudian dalam GitHub Desktop klik **Commit to main** dan **Push origin**. |
| Game terasa berat | Tekan ikon gear, **Mutu paparan**, pilih **Ringan**. |
| Sijil tidak sampai kepada guru | Buka semula game pada peranti yang sama dengan internet. Sijil yang tertangguh dihantar sendiri. |
| "Luar talian" | Semak langkah A7: Who has access mesti **Anyone**. |
| Kata laluan guru hilang | Di script.google.com, jalankan fungsi **resetKataLaluanGuru** dan lihat log. |
| Mengubah kod `Kode.gs` | **Deploy**, **Manage deployments**, ikon pensel, Version: **New version**, **Deploy**. URL kekal sama. |

Google Sheet dan folder sijil mengandungi nama dan jawapan pelajar. Kongsi hanya dengan orang yang perlu melihatnya.
