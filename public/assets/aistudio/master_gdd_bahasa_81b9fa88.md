# MASTER GAME DESIGN DOCUMENT (GDD): "BAHASA"
*(Edisi Lengkap: Integrasi Akun, Cozy Pixel RPG, Karakter, Sistem Akademik, Ekonomi, & Visual)*

---

## 1. Konsep Dasar & Identitas Game
* **Judul Game:** Bahasa - The World Language Adventure
* **Genre:** Educational Open-World Cozy Pixel RPG / Language Learning Adventure
* **Gaya Visual:** Seni piksel 2D (*retro pixel art*) yang hangat dan hidup ala *Stardew Valley*, lengkap dengan transisi cuaca (hujan, salju) serta siklus siang dan malam.
* **Protagonis:** **Lino**, seorang penjelajah muda yang markas utamanya dapat dikustomisasi sepenuhnya.
* **Inti Permainan:** Pemain menjelajahi peta dunia interaktif, mengunjungi berbagai negara dengan budaya khas, membantu NPC bermisi khusus (`[ ! ]`), memecahkan teka-teki terjemahan, mengikuti ujian akademik, dan mengumpulkan koleksi budaya.

---

## 2. Sistem Pendaftaran & Autentikasi Akun
Sebelum memulai petualangan di layar utama yang dihiasi pemandangan desa global bersuasana *golden hour*, pemain dapat masuk dengan praktis melalui dua opsi integrasi utama:
* **Google Sign-In (Gmail):**
  * Autentikasi instan menggunakan akun Google.
  * Mengaktifkan fitur **Cloud Save** otomatis agar progres level, Koin Budaya, dan koleksi tetap aman di berbagai perangkat.
* **Discord Connect:**
  * Menghubungkan akun Discord pemain saat registrasi atau di menu pengaturan.
  * **Rich Presence:** Menampilkan status permainan secara langsung di profil Discord (contoh: *"Sedang belajar bahasa di Rusia bersama Stevan"*).
  * **Integrasi Sosial:** Mempermudah pengiriman undangan bermain untuk mode *Co-Op Online* dan memberikan akses cepat ke server komunitas resmi game "Bahasa".

---

## 3. Karakter Pendamping, Penguji, & Desain Sprite Visual
Seluruh karakter utama dirancang menggunakan format *pixel art* berukuran dasar **32x32 piksel** dengan animasi 4 arah dan ekspresi wajah yang hidup:

* **Lino (Protagonis / Pemain):**
  * *Visual:* Petualang muda dengan ransel kecil, kemeja santai, dan topi penjelajah. Dapat dikustomisasi menggunakan pakaian tradisional negara yang telah diselesaikan.
  * *Animasi:* Berjalan 4 arah, *idle* memegang buku catatan saku, dan animasi mengangkat pena bulu saat merawat tanaman atau menyelesaikan misi.
* **Rico (Pendamping Indonesia):**
  * *Visual:* Pemuda ceria berkulit sawo matang dengan rambut ikal pendek, mengenakan rompi santai beraksen tenun tradisional dan membawa buku catatan hijau daun.
  * *Peran:* Memandu sapaan kasual, kosakata harian, bahasa gaul (*slang*), dan simulasi pasar tradisional.
* **Stevan (Pendamping Rusia):**
  * *Visual:* Pemuda tenang berambut pirang yang mengenakan mantel musim dingin tebal biru tua dan topi **Ushanka** berbulu hangat, membawa map kulit aturan tata bahasa.
  * *Peran:* Mengawasi struktur kalimat (*syntax*), logika konjugasi kata kerja, dan tata bahasa tingkat lanjut.
* **Mark (Penguji Akademik):**
  * *Visual:* Instruktur senior yang disiplin dan berwibawa, mengenakan jas formal abu-abu gelap, kacamata berbingkai tipis, dan dasi kupu-kupu.
  * *Peran:* Mengawasi ujian kenaikan tingkat di Ruang Ujian Akademik.

---

## 4. Sistem Level, Evaluasi, & Ujian Akademik
* **Penjenjangan Level (Level E hingga AS5 / Level 1–100):**
  * **Level E (Level 1–20):** Tahap pemula (sapaan dasar, angka, kosakata harian, pasar tradisional).
  * **Level Menengah hingga Mahir (Level 21–80):** Tata bahasa kompleks, struktur kalimat majemuk, dan idiom lokal.
  * **Level AS1–AS5 (Level 81–100):** Tahap Master / Ahli (*Advanced Scholar*) untuk terjemahan profesional dan diplomatik.
* **Mekanisme Ujian Bersama Mark:**
  * Berlangsung di *The Academic Examination Hall* dengan batas waktu **2 jam** *real-time*.
  * Selama ujian, fitur *Buku Catatan Saku* dikunci sementara (`Locked`), dan pemain memiliki batas toleransi maksimal 3 kesalahan.
  * **Nilai 0 / Waktu Habis:** Ujian gagal dan pemain harus mengulang level.
  * **Nilai 10–20:** Lulus, naik ke level berikutnya, dan membuka akses ke wilayah peta dunia baru.

---

## 5. Peta Dunia, Navigasi, & Transisi Antar-Negara
* **Atlas Peta Dunia (*World Map*):**
  * Tampilan *top-down* menyerupai gulungan perkamen kuno dengan ikon landmark pixel miniatur (seperti Candi mini tropis untuk Indonesia dan kabin bersalju untuk Rusia).
  * Menampilkan indikator progres berupa bendera berkibar dan perolehan bintang wilayah (1–3 bintang).
* **Transisi Antar-Negara (*Smooth Pixel Scroll*):**
  * Perpindahan negara ditampilkan melalui animasi layar bergeser secara horizontal dari pelabuhan atau stasiun asal menuju perbatasan negara tujuan.
  * Diiringi perubahan efek cuaca secara bertahap dan pergantian musik latar (*BGM*) menggunakan instrumen tradisional autentik negara tujuan (seperti Angklung di Indonesia dan Balalaika di Rusia).

---

## 6. Sistem Ekonomi & Toko Suvenir Dunia
Sistem ekonomi game sepenuhnya berbasis pencapaian edukasi (*non-pay-to-win*) menggunakan mata uang **Koin Budaya (*Culture Coins*)**:
* **Sumber Pendapatan Koin Budaya:**
  * Penyelesaian Misi Harian (`Daily Quests`): +50 Koin.
  * Ujian Akademik Mark (Nilai Sempurna 20/20): +200 Koin.
  * Memanen Tanaman Botani di *Basecamp*: +20 Koin per tanaman.
  * Mini-Game Pasar Tradisional: +30 hingga +75 Koin.
  * Event Lomba Bahasa Internasional: +500 Koin beserta piala kejuaraan.
* **Toko Suvenir Dunia (*Global Souvenir Shop*):**
  * Tempat menukarkan Koin Budaya untuk membeli:
    1. **Kostum Tradisional & Aksesori** (Batik modern, mantel salju, jubah linguis, dll.).
    2. **Dekorasi Interior Basecamp** (Lampion tradisional, karpet wol, meja teh kayu).
    3. **Bibit Tanaman Botani Langka** dari berbagai belahan dunia.
    4. **Piringan Hitam Musik (*Soundtrack Vinyl*)** untuk diputar di pemutar musik markas.

---

## 7. Fitur Gameplay, Aktivitas Santai, & Mode Veteran
* **Basecamp Lino (*Farmhouse & Cozy Hub*):**
  * Menyeduh teh bersama Rico dan Stevan untuk mendapatkan *buff* bonus XP harian.
  * Merawat kebun tanaman botani dunia (*Global Botanical Garden*).
  * Memajang Lencana Budaya, piala kejuaraan, dan koleksi kostum di *Achievement Hall*.
* **Buku Catatan Saku (`🎒`):** Kamus digital pribadi yang mencatat setiap kosakata dan aturan tata bahasa yang telah dipelajari.
* **Kalender Global & Event Internasional (`📅`):** Jadwal kompetisi bahasa berbasis kalender nyata yang berlangsung hingga keesokan harinya dengan sistem notifikasi otomatis (`H-3`, `H-1 jam`, dan saat dimulai).
* **Mode Co-Op Online (`👥`):** Bermain bersama teman menggunakan *Room Code* untuk menyelesaikan misi terjemahan estafet dengan pembagian peran (*Speaker* dan *Grammar Analyst*).
* **Kurikulum Tingkat Mahir & *The Syntax Arena*:**
  * Modul pembelajaran idiom budaya, tingkat kesopanan formal (*honorifics*), dan simulasi penerjemahan darurat.
  * Mode tantangan kecepatan menyusun kalimat acak (*Broken Sentence Tree*) dalam waktu 30 detik untuk memperebutkan peringkat papan skor global.

---

## 8. Sistem Pencapaian Prestasi (*Achievement System*)
Terbagi menjadi empat pilar utama untuk memotivasi penyelesaian seluruh negara:
1. **Pilar Petualangan (*Explorer*):** *"Langkah Pertama"*, *"Penjelajah Antar-Benua"*, dan *"Keliling Dunia dalam Bahasa"*.
2. **Pilar Linguistik (*Linguist Master*):** *"Ahli Kata Saku"*, *"Murid Teladan Mark"*, dan *"Polyglot Sejati (Level AS5)"*.
3. **Pilar Kolektor (*Collector*):** *"Fashionista Budaya"*, *"Kolektor Piala Internasional"*, dan *"Rumah Impian Dunia"*.
4. **Pilar Sosial & Santai (*Social & Cozy*):** *"Mitra Sehati"*, *"Penjelajah Musiman"*, dan *"Pecinta Teh & Ketenangan"*.

---

## 9. Babak Akhir Cerita (*Ending, Epilogue, & Free Roam*)
* **Puncak Cerita (*Simfoni Dunia dalam Satu Suara*):**
  * Bertempat di **The Tower of Babel’s Echo**, Lino menghadapi ujian pidato global terakhir di hadapan Mark dan seluruh perwakilan NPC dari berbagai negara.
  * Keberhasilan Lino dirayakan dengan pertunjukan kembang api pixel dan orkestra gabungan instrumen tradisional seluruh dunia.
* **Epilog di Basecamp:**
  * Perayaan senja yang hangat di markas Lino bersama Rico, Stevan, dan Mark, dikelilingi oleh deretan trofi, lencana emas, dan tanaman botani yang mekar sempurna.
* **Free Roam Mode (*Endgame*):**
  * Membuka kebebasan penuh setelah *credits* selesai agar pemain dapat kembali mengunjungi negara mana saja, membantu warga, merawat kebun, atau bermain *Co-Op* tanpa batas waktu.