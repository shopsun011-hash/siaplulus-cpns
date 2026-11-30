/**
 * SiapLulus - Bank Soal Ujian Asli CPNS, Kedinasan, TNI & POLRI
 * Diterapkan langsung dari berkas asli:
 * 1. Soal_TIU_1050_Lengkap_HOTS.pdf (20 Bentuk Soal HOTS)
 * 2. Soal_Latihan_TWK_(1).pdf (104 Soal TWK + Kunci & Pembahasan)
 * 3. Soal_Latihan_TKP_(1).pdf (47 Soal TKP + Skala Skor 1-5)
 * 4. Langkah_Pengerjaan_TIU.md (Metode Pembahasan Step-by-Step)
 */

window.QUESTION_BANK = {
  // =========================================================================
  // 1. TIU (TES INTELIGENSIA UMUM) - DIAMBIL LANGSUNG DARI DOKUMEN PDF TIU 1050
  // =========================================================================
  tiu: [
    // BENTUK 1: DERET ANGKA DAN HURUF
    {
      id: 'tiu-1',
      category: 'tiu',
      subCategory: 'tiu_deret',
      subCategoryLabel: 'Bentuk 1: Deret Angka dan Huruf',
      difficulty: 'Sedang',
      text: 'Tentukan pasangan huruf selanjutnya dari deret berikut:\nEB, HE, KH, NK, ...',
      options: ['SN', 'SO', 'QN', 'PP', 'RO'],
      correct: 2, // C. QN
      points: 5,
      explanation: 'Huruf pertama naik 3 langkah (E->H->K->N->Q) dan huruf kedua naik 3 langkah (B->E->H->K->N). Suku berikutnya: QN.',
      steps: [
        'Langkah 1: Analisis huruf pertama: E(5) -> H(8) -> K(11) -> N(14). Selisih konstan +3.',
        'Langkah 2: Huruf pertama berikutnya: N + 3 = Q (urutan 17).',
        'Langkah 3: Analisis huruf kedua: B(2) -> E(5) -> H(8) -> K(11). Selisih konstan +3.',
        'Langkah 4: Huruf kedua berikutnya: K + 3 = N (urutan 14).',
        'Hasil gabungan: QN (Kunci C).'
      ]
    },
    {
      id: 'tiu-2',
      category: 'tiu',
      subCategory: 'tiu_deret',
      subCategoryLabel: 'Bentuk 1: Deret Angka dan Huruf',
      difficulty: 'Sulit',
      text: 'Tentukan angka selanjutnya dari deret berikut:\n4, 12, 28, 60, 124, ...',
      options: ['253', '392', '252', '140', '251'],
      correct: 2, // C. 252
      points: 5,
      explanation: 'Pola selisih: +8, +16, +32, +64, +128. Atau rumus: Suku = (Suku sebelumnya x 2) + 4. Suku berikutnya = 124 x 2 + 4 = 252.',
      steps: [
        'Langkah 1: Cek selisih suku berurutan: 12-4=8, 28-12=16, 60-28=32, 124-60=64.',
        'Langkah 2: Selisih selalu berlipat 2: 8, 16, 32, 64, maka selisih selanjutnya adalah 128.',
        'Langkah 3: 124 + 128 = 252 (Kunci C).'
      ]
    },
    {
      id: 'tiu-3',
      category: 'tiu',
      subCategory: 'tiu_deret',
      subCategoryLabel: 'Bentuk 1: Deret Angka dan Huruf',
      difficulty: 'HOTS',
      text: 'Tentukan angka selanjutnya dari deret berikut (HOTS):\n6, 7, 15, 42, 106, ...',
      options: ['231', '281', '176', '121', '256'],
      correct: 0, // A. 231
      points: 5,
      explanation: 'Selisih antarsuku adalah bilangan kubik berurutan: 1^3=1, 2^3=8, 3^3=27, 4^3=64. Selisih berikutnya 5^3=125. 106 + 125 = 231.',
      steps: [
        'Langkah 1: Hitung selisih: 7-6 = 1, 15-7 = 8, 42-15 = 27, 106-42 = 64.',
        'Langkah 2: Pola selisih adalah deret pangkat tiga: 1^3, 2^3, 3^3, 4^3.',
        'Langkah 3: Selisih berikutnya adalah 5^3 = 125.',
        'Langkah 4: 106 + 125 = 231 (Kunci A).'
      ]
    },

    // BENTUK 2: SUKU KE-N
    {
      id: 'tiu-4',
      category: 'tiu',
      subCategory: 'tiu_suku',
      subCategoryLabel: 'Bentuk 2: Suku ke-n',
      difficulty: 'Sedang',
      text: 'Pada barisan aritmetika, suku ke-2 adalah 14 dan suku ke-5 adalah 23. Suku ke-17 barisan tersebut adalah ...',
      options: ['59', '56', '62', '83', '65'],
      correct: 0, // A. 59
      points: 5,
      explanation: 'Beda b = (23 - 14) / (5 - 2) = 3. Suku pertama a = 11. U17 = 11 + (16 x 3) = 59.',
      steps: [
        'Langkah 1: Beda (b) = (U5 - U2) / 3 = (23 - 14) / 3 = 3.',
        'Langkah 2: U17 = U5 + (17 - 5) x b = 23 + 12 x 3 = 23 + 36 = 59 (Kunci A).'
      ]
    },
    {
      id: 'tiu-5',
      category: 'tiu',
      subCategory: 'tiu_suku',
      subCategoryLabel: 'Bentuk 2: Suku ke-n',
      difficulty: 'Sulit',
      text: 'Pada barisan geometri, suku ke-3 adalah 36 dan suku ke-6 adalah 972. Suku ke-8 barisan tersebut adalah ...',
      options: ['7776', '10692', '8748', '1908', '3888'],
      correct: 2, // C. 8748
      points: 5,
      explanation: 'Rasio r^3 = U6/U3 = 972/36 = 27 -> r = 3. U8 = U6 x r^2 = 972 x 9 = 8.748.',
      steps: [
        'Langkah 1: Rasio r^3 = 972 / 36 = 27 -> r = 3.',
        'Langkah 2: U8 = U6 x r^2 = 972 x 3^2 = 972 x 9 = 8.748 (Kunci C).'
      ]
    },

    // BENTUK 3: ANALOGI ANGKA KOTAK
    {
      id: 'tiu-6',
      category: 'tiu',
      subCategory: 'tiu_analogi_kotak',
      subCategoryLabel: 'Bentuk 3: Analogi Angka Kotak',
      difficulty: 'Sedang',
      text: `Perhatikan pola angka pada kotak berikut. Kelompok kotak memiliki aturan yang sama:<br>
<div style="display:inline-flex;gap:1.5rem;margin:0.75rem 0;flex-wrap:wrap">
  <div style="border:2px solid #2563EB;border-radius:8px;padding:0.6rem 1rem;background:#EFF6FF;text-align:center;min-width:80px">
    <div style="font-weight:800;font-size:1.1rem;color:#1D4ED8">11</div>
    <div style="font-size:0.75rem;color:#64748B;margin:2px 0">↓</div>
    <div style="font-weight:800;font-size:1.1rem;color:#1D4ED8">110</div>
  </div>
  <div style="border:2px dashed #DC2626;border-radius:8px;padding:0.6rem 1rem;background:#FFF1F2;text-align:center;min-width:80px">
    <div style="font-weight:800;font-size:1.1rem;color:#DC2626">4</div>
    <div style="font-size:0.75rem;color:#64748B;margin:2px 0">↓</div>
    <div style="font-weight:800;font-size:1.3rem;color:#DC2626">?</div>
  </div>
</div><br>Angka yang tepat menggantikan tanda tanya adalah ...`,
      options: [
        'Kelompok I: 110 | Kelompok II: 8',
        'Kelompok I: 110 | Kelompok II: 11',
        'Kelompok I: 110 | Kelompok II: 16',
        'Kelompok I: 110 | Kelompok II: 12',
        'Kelompok I: 110 | Kelompok II: 10'
      ],
      correct: 3, // D. Kelompok I: 110 | Kelompok II: 12
      points: 5,
      explanation: 'Aturan kelompok: angka terakhir = angka pertama x (angka pertama - 1). Kotak 1: 11 x 10 = 110. Kotak 2: 4 x (4 - 1) = 4 x 3 = 12.',
      steps: [
        'Langkah 1: Identifikasi hubungan kotak 1: 11 menjadi 110. Polanya 11 x (11 - 1) = 110.',
        'Langkah 2: Terapkan ke kotak kedua: 4 x (4 - 1) = 4 x 3 = 12 (Kunci D).'
      ]
    },

    // BENTUK 4: ANALOGI ANGKA
    {
      id: 'tiu-7',
      category: 'tiu',
      subCategory: 'tiu_analogi_angka',
      subCategoryLabel: 'Bentuk 4: Analogi Angka',
      difficulty: 'Sedang',
      text: '11 : 28 = 12 : ...',
      options: ['31', '46', '25', '139', '28'],
      correct: 0, // A. 31
      points: 5,
      explanation: 'Aturan: angka pertama dikali 3 lalu dikurangi 5. 11 x 3 - 5 = 28. Maka 12 x 3 - 5 = 31.',
      steps: [
        'Langkah 1: Pasangan 11 ke 28: (11 x 3) - 5 = 33 - 5 = 28.',
        'Langkah 2: Terapkan ke angka 12: (12 x 3) - 5 = 36 - 5 = 31 (Kunci A).'
      ]
    },

    // BENTUK 5: HITUNG CEPAT
    {
      id: 'tiu-8',
      category: 'tiu',
      subCategory: 'tiu_hitung_cepat',
      subCategoryLabel: 'Bentuk 5: Hitung Cepat',
      difficulty: 'Sedang',
      text: 'Nilai dari 95² = ...',
      options: ['9.025', '9.035', '10.027', '6.019', '9.015'],
      correct: 0, // A. 9.025
      points: 5,
      explanation: 'Trik kuadrat akhiran 5: angka puluhan dikali kakaknya (9 x 10 = 90) lalu ditempel 25 di belakangnya -> 9.025.',
      steps: [
        'Langkah 1: Ambil angka puluhan 9.',
        'Langkah 2: Kalikan 9 dengan (9 + 1) = 9 x 10 = 90.',
        'Langkah 3: Bubuhkan angka 25 di akhir: 9.025 (Kunci A).'
      ]
    },
    {
      id: 'tiu-9',
      category: 'tiu',
      subCategory: 'tiu_hitung_cepat',
      subCategoryLabel: 'Bentuk 5: Hitung Cepat',
      difficulty: 'Sulit',
      text: 'Nilai dari 99² − 14² = ...',
      options: ['9.615', '8.538', '9.605', '9.595', '5.337'],
      correct: 2, // C. 9.605
      points: 5,
      explanation: 'Gunakan identitas aljabar a² - b² = (a - b)(a + b) = (99 - 14)(99 + 14) = 85 x 113 = 9.605.',
      steps: [
        'Langkah 1: Faktorkan: (99 - 14) x (99 + 14) = 85 x 113.',
        'Langkah 2: 85 x 100 = 8500; 85 x 13 = 1105. 8500 + 1105 = 9.605 (Kunci C).'
      ]
    },

    // BENTUK 6: HITUNGAN NUMERIK
    {
      id: 'tiu-10',
      category: 'tiu',
      subCategory: 'tiu_numerik',
      subCategoryLabel: 'Bentuk 6: Hitungan Numerik',
      difficulty: 'Sedang',
      text: 'Jika 45% dari suatu bilangan adalah 225, maka 75% dari bilangan tersebut adalah ...',
      options: ['168', '580', '375', '211', '255'],
      correct: 2, // C. 375
      points: 5,
      explanation: 'Perbandingan senilai: (75/45) x 225 = (5/3) x 225 = 5 x 75 = 375.',
      steps: [
        'Langkah 1: Bilangan dasar = 225 / 0,45 = 500.',
        'Langkah 2: 75% dari 500 = 0,75 x 500 = 375 (Kunci C).'
      ]
    },

    // BENTUK 7: PECAHAN DAN DESIMAL
    {
      id: 'tiu-11',
      category: 'tiu',
      subCategory: 'tiu_pecahan',
      subCategoryLabel: 'Bentuk 7: Pecahan dan Desimal',
      difficulty: 'Sedang',
      text: '0,45 − 0,125 + 13/20 = ...',
      options: ['0,975', '1,225', '0,85', '0,985', '0,725'],
      correct: 0, // A. 0,975
      points: 5,
      explanation: '13/20 = 0,65. Maka 0,45 - 0,125 + 0,65 = 1,10 - 0,125 = 0,975.',
      steps: [
        'Langkah 1: Konversi 13/20 ke desimal: 13/20 = 65/100 = 0,65.',
        'Langkah 2: (0,45 + 0,65) - 0,125 = 1,100 - 0,125 = 0,975 (Kunci A).'
      ]
    },

    // BENTUK 8: SOAL CERITA MATEMATIKA
    {
      id: 'tiu-12',
      category: 'tiu',
      subCategory: 'tiu_cerita',
      subCategoryLabel: 'Bentuk 8: Soal Cerita Matematika',
      difficulty: 'HOTS',
      text: 'Kota P dan Q berjarak 340 km. Sebuah mobil berangkat dari P pukul 08.00 dengan kecepatan 40 km/jam menuju Q. Pukul 09.00 sebuah motor berangkat dari Q menuju P dengan kecepatan 60 km/jam. Keduanya akan bertemu pada pukul ...',
      options: ['12.00', '13.00', '10.00', '11.00', '14.00'],
      correct: 0, // A. 12.00
      points: 5,
      explanation: 'Pukul 09.00 mobil sudah menempuh 40 km, sisa jarak 300 km. Kecepatan gabungan = 40 + 60 = 100 km/jam. Waktu bertemu = 300/100 = 3 jam. 09.00 + 3 jam = 12.00.',
      steps: [
        'Langkah 1: Jarak mobil (08.00-09.00) = 1 jam x 40 = 40 km.',
        'Langkah 2: Sisa jarak papasan = 340 - 40 = 300 km.',
        'Langkah 3: Kecepatan relatif = 40 + 60 = 100 km/jam.',
        'Langkah 4: Waktu tempuh = 300 / 100 = 3 jam. 09.00 + 3 jam = 12.00 (Kunci A).'
      ]
    },

    // BENTUK 9: HUBUNGAN X DAN Y
    {
      id: 'tiu-13',
      category: 'tiu',
      subCategory: 'tiu_xy',
      subCategoryLabel: 'Bentuk 9: Hubungan X dan Y',
      difficulty: 'Sedang',
      text: `Hubungan antara nilai x dan y ditunjukkan oleh tabel berikut:<br>
<table style="border-collapse:collapse;margin:0.75rem 0;font-size:0.88rem;min-width:160px">
  <thead>
    <tr>
      <th style="border:1.5px solid #CBD5E1;padding:7px 18px;background:#F1F5F9;color:#1E293B;font-weight:800">x</th>
      <th style="border:1.5px solid #CBD5E1;padding:7px 18px;background:#F1F5F9;color:#1E293B;font-weight:800">y</th>
    </tr>
  </thead>
  <tbody>
    <tr><td style="border:1px solid #CBD5E1;padding:6px 18px;text-align:center">3</td><td style="border:1px solid #CBD5E1;padding:6px 18px;text-align:center">11</td></tr>
    <tr style="background:#F8FAFC"><td style="border:1px solid #CBD5E1;padding:6px 18px;text-align:center">5</td><td style="border:1px solid #CBD5E1;padding:6px 18px;text-align:center">19</td></tr>
    <tr><td style="border:1px solid #CBD5E1;padding:6px 18px;text-align:center">6</td><td style="border:1px solid #CBD5E1;padding:6px 18px;text-align:center">23</td></tr>
    <tr style="background:#EFF6FF"><td style="border:1.5px solid #2563EB;padding:6px 18px;text-align:center;font-weight:800;color:#2563EB">12</td><td style="border:1.5px solid #2563EB;padding:6px 18px;text-align:center;font-weight:800;color:#DC2626">?</td></tr>
  </tbody>
</table>
Nilai y untuk x = 12 adalah ...`,
      options: [
        'Nilai x = 12 | Nilai y = 42',
        'Nilai x = 12 | Nilai y = 47',
        'Nilai x = 12 | Nilai y = 30',
        'Nilai x = 12 | Nilai y = 28',
        'Nilai x = 12 | Nilai y = 72'
      ],
      correct: 1, // B. 47
      points: 5,
      explanation: 'Fungsi linear y = 4x - 1. Untuk x = 12, nilai y = 4(12) - 1 = 48 - 1 = 47.',
      steps: [
        'Langkah 1: Cari beda: saat x naik 2 (dari 3 ke 5), y naik 8. Gradien m = 8/2 = 4.',
        'Langkah 2: Fungsi y = 4x - 1. Cek: 4(6) - 1 = 23 (cocok).',
        'Langkah 3: Untuk x = 12: y = 4(12) - 1 = 47 (Kunci B).'
      ]
    },

    // BENTUK 10: PERBANDINGAN KUANTITATIF
    {
      id: 'tiu-14',
      category: 'tiu',
      subCategory: 'tiu_perbandingan',
      subCategoryLabel: 'Bentuk 10: Perbandingan Kuantitatif',
      difficulty: 'Sulit',
      text: `Perhatikan dua besaran berikut:<br>
<table style="border-collapse:collapse;margin:0.75rem 0;font-size:0.95rem;min-width:200px">
  <tbody>
    <tr>
      <td style="border:1.5px solid #CBD5E1;padding:8px 20px;background:#EFF6FF;font-weight:800;color:#2563EB">P</td>
      <td style="border:1.5px solid #CBD5E1;padding:8px 20px;text-align:center">= 4/6 + 1/9</td>
    </tr>
    <tr>
      <td style="border:1.5px solid #CBD5E1;padding:8px 20px;background:#F0FDF4;font-weight:800;color:#059669">Q</td>
      <td style="border:1.5px solid #CBD5E1;padding:8px 20px;text-align:center">= 1/4 + 3/6</td>
    </tr>
  </tbody>
</table>
Hubungan yang benar antara P dan Q adalah ...`,
      options: [
        'P > Q | P lebih besar dari Q',
        'P < Q | P lebih kecil dari Q',
        'P = Q | Nilai P sama dengan Q',
        'P ? Q | Hubungan tidak dapat ditentukan',
        'Tidak ada | Tidak ada pilihan yang benar'
      ],
      correct: 0, // A. P > Q
      points: 5,
      explanation: 'P = 2/3 + 1/9 = 7/9 = 0,7778. Q = 1/4 + 1/2 = 3/4 = 0,7500. Maka P > Q.',
      steps: [
        'Langkah 1: P = 6/9 + 1/9 = 7/9 ≈ 0,778.',
        'Langkah 2: Q = 1/4 + 2/4 = 3/4 = 0,750.',
        'Langkah 3: Karena 0,778 > 0,750, maka P > Q (Kunci A).'
      ]
    },

    // BENTUK 11: ANALISIS DATA TABEL
    {
      id: 'tiu-15',
      category: 'tiu',
      subCategory: 'tiu_tabel',
      subCategoryLabel: 'Bentuk 11: Analisis Data Tabel',
      difficulty: 'Sedang',
      text: `Perhatikan tabel produksi padi (dalam ton) berikut:<br>
<table style="border-collapse:collapse;margin:0.75rem 0;font-size:0.85rem;width:100%;max-width:480px">
  <thead>
    <tr>
      <th style="border:1.5px solid #CBD5E1;padding:7px 12px;background:#F1F5F9;color:#1E293B;font-weight:800;text-align:left">Kabupaten</th>
      <th style="border:1.5px solid #CBD5E1;padding:7px 10px;background:#F1F5F9;color:#1E293B;font-weight:800;text-align:center">2021</th>
      <th style="border:1.5px solid #CBD5E1;padding:7px 10px;background:#F1F5F9;color:#1E293B;font-weight:800;text-align:center">2022</th>
      <th style="border:1.5px solid #CBD5E1;padding:7px 10px;background:#F1F5F9;color:#1E293B;font-weight:800;text-align:center">2023</th>
      <th style="border:1.5px solid #CBD5E1;padding:7px 10px;background:#F1F5F9;color:#1E293B;font-weight:800;text-align:center">2024</th>
    </tr>
  </thead>
  <tbody>
    <tr><td style="border:1px solid #CBD5E1;padding:6px 12px">Kab. P</td><td style="border:1px solid #CBD5E1;padding:6px 10px;text-align:center">310</td><td style="border:1px solid #CBD5E1;padding:6px 10px;text-align:center">430</td><td style="border:1px solid #CBD5E1;padding:6px 10px;text-align:center">510</td><td style="border:1px solid #CBD5E1;padding:6px 10px;text-align:center">290</td></tr>
    <tr style="background:#EFF6FF"><td style="border:1.5px solid #2563EB;padding:6px 12px;font-weight:800;color:#2563EB">Kab. S</td><td style="border:1.5px solid #2563EB;padding:6px 10px;text-align:center;font-weight:700">200</td><td style="border:1.5px solid #2563EB;padding:6px 10px;text-align:center;font-weight:700">580</td><td style="border:1.5px solid #2563EB;padding:6px 10px;text-align:center;font-weight:700">660</td><td style="border:1.5px solid #2563EB;padding:6px 10px;text-align:center;font-weight:700">120</td></tr>
    <tr><td style="border:1px solid #CBD5E1;padding:6px 12px">Kab. T</td><td style="border:1px solid #CBD5E1;padding:6px 10px;text-align:center">480</td><td style="border:1px solid #CBD5E1;padding:6px 10px;text-align:center">360</td><td style="border:1px solid #CBD5E1;padding:6px 10px;text-align:center">290</td><td style="border:1px solid #CBD5E1;padding:6px 10px;text-align:center">410</td></tr>
  </tbody>
</table>
Total produksi padi Kabupaten S selama keempat periode tersebut adalah ...`,
      options: [
        'Kabupaten S | Total: 1.360 ton',
        'Kabupaten S | Total: 2.425 ton',
        'Kabupaten S | Total: 1.680 ton',
        'Kabupaten S | Total: 1.733 ton',
        'Kabupaten S | Total: 1.560 ton'
      ],
      correct: 4, // E. 1560
      points: 5,
      explanation: 'Jumlahkan baris Kabupaten S: 200 + 580 + 660 + 120 = 1.560 ton.',
      steps: [
        'Langkah 1: Identifikasi angka: 200 + 580 + 660 + 120.',
        'Langkah 2: (200 + 580) = 780; (660 + 120) = 780. Total = 780 + 780 = 1.560 (Kunci E).'
      ]
    },

    // BENTUK 12: DERET TABEL
    {
      id: 'tiu-16',
      category: 'tiu',
      subCategory: 'tiu_deret_tabel',
      subCategoryLabel: 'Bentuk 12: Deret Angka dalam Bentuk Tabel',
      difficulty: 'Sedang',
      text: `Setiap baris pada tabel membentuk suatu pola bilangan berurutan. Tentukan nilai kolom X dan Y:<br>
<table style="border-collapse:collapse;margin:0.75rem 0;font-size:0.88rem;width:100%;max-width:440px">
  <thead>
    <tr style="background:#F1F5F9">
      <th style="border:1.5px solid #CBD5E1;padding:6px 10px;text-align:center">Baris</th>
      <th style="border:1.5px solid #CBD5E1;padding:6px 10px;text-align:center">Kolom 1</th>
      <th style="border:1.5px solid #CBD5E1;padding:6px 10px;text-align:center">Kolom 2</th>
      <th style="border:1.5px solid #CBD5E1;padding:6px 10px;text-align:center">Kolom 3</th>
      <th style="border:1.5px solid #CBD5E1;padding:6px 10px;text-align:center">Kolom 4</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="border:1.5px solid #CBD5E1;padding:6px 10px;text-align:center;font-weight:700">Baris 1</td>
      <td style="border:1.5px solid #CBD5E1;padding:6px 10px;text-align:center">24</td>
      <td style="border:1.5px solid #CBD5E1;padding:6px 10px;text-align:center">28</td>
      <td style="border:1.5px solid #CBD5E1;padding:6px 10px;text-align:center">32</td>
      <td style="border:2px solid #DC2626;padding:6px 10px;text-align:center;font-weight:800;color:#DC2626;background:#FFF1F2">X</td>
    </tr>
    <tr style="background:#F8FAFC">
      <td style="border:1.5px solid #CBD5E1;padding:6px 10px;text-align:center;font-weight:700">Baris 2</td>
      <td style="border:1.5px solid #CBD5E1;padding:6px 10px;text-align:center">3</td>
      <td style="border:1.5px solid #CBD5E1;padding:6px 10px;text-align:center">6</td>
      <td style="border:1.5px solid #CBD5E1;padding:6px 10px;text-align:center">12</td>
      <td style="border:2px solid #2563EB;padding:6px 10px;text-align:center;font-weight:800;color:#2563EB;background:#EFF6FF">Y</td>
    </tr>
  </tbody>
</table>
Nilai yang tepat untuk menggantikan X dan Y adalah ...`,
      options: [
        'Nilai X = 40 | Nilai Y = 20',
        'Nilai X = 36 | Nilai Y = 18',
        'Nilai X = 36 | Nilai Y = 24',
        'Nilai X = 34 | Nilai Y = 24',
        'Nilai X = 38 | Nilai Y = 28'
      ],
      correct: 2, // C. X = 36 | Y = 24
      points: 5,
      explanation: 'Baris 1 deret aritmetika bertambah 4: 24, 28, 32, maka X = 32 + 4 = 36. Baris 2 deret geometri dikali 2: 3, 6, 12, maka Y = 12 x 2 = 24.',
      steps: [
        'Langkah 1: Analisis Baris 1: 28-24 = 4; 32-28 = 4. Maka X = 32 + 4 = 36.',
        'Langkah 2: Analisis Baris 2: 6/3 = 2; 12/6 = 2. Maka Y = 12 x 2 = 24.',
        'Langkah 3: Diperoleh pasangan kolom X = 36 dan Y = 24 (Kunci C).'
      ]
    },

    // BENTUK 13: KECUKUPAN DATA
    {
      id: 'tiu-17',
      category: 'tiu',
      subCategory: 'tiu_kecukupan',
      subCategoryLabel: 'Bentuk 13: Kecukupan Data',
      difficulty: 'Sulit',
      text: 'x dan y adalah bilangan bulat positif yang tidak lebih dari 15. Berapakah nilai x?\n(1) x² = 4\n(2) x + 4y = 62',
      options: [
        'Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup',
        'Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup',
        'DUA pernyataan BERSAMA-SAMA cukup, tetapi satu pernyataan SAJA tidak cukup',
        'Pernyataan (1) SAJA cukup dan pernyataan (2) SAJA juga cukup',
        'Pernyataan (1) dan (2) TIDAK CUKUP untuk menjawab pertanyaan'
      ],
      correct: 0, // A
      points: 5,
      explanation: 'Pernyataan (1) x² = 4 menghasilkan x = 2 karena x bulat positif (cukup). Pernyataan (2) menyisakan lebih dari 1 kemungkinan (tidak cukup).',
      steps: [
        'Langkah 1: Uji (1): x^2 = 4 -> x = 2 (karena x > 0). Nilai tunggal pasti didapat. CUKUP.',
        'Langkah 2: Uji (2): x + 4y = 62 -> bisa x=2 (y=15) atau x=6 (y=14). Tidak tunggal. TIDAK CUKUP.',
        'Kesimpulan: Pernyataan (1) SAJA cukup (Kunci A).'
      ]
    },

    // BENTUK 14: ARGUMEN
    {
      id: 'tiu-18',
      category: 'tiu',
      subCategory: 'tiu_argumen',
      subCategoryLabel: 'Bentuk 14: Argumen',
      difficulty: 'Sulit',
      text: 'Premis 1: Sebagian penulis adalah guru.\nPremis 2: Semua guru adalah ilmuwan.\nKesimpulan: Sebagian penulis adalah ilmuwan.\nPenilaian yang tepat terhadap kesimpulan tersebut adalah ...',
      options: [
        'Kesimpulan tersebut pasti salah',
        'Kedua premis saling bertentangan',
        'Kesimpulan tersebut mungkin benar dan mungkin salah (belum tentu)',
        'Kesimpulan tersebut pasti benar',
        'Argumen tersebut tidak dapat dinilai'
      ],
      correct: 3, // D. Pasti benar
      points: 5,
      explanation: 'Karena sebagian penulis adalah guru, dan semua guru ilmuwan, maka penulis yang menjadi guru pasti ilmuwan. Kesimpulan pasti benar.',
      steps: [
        'Langkah 1: Penulis beririsan dengan Guru.',
        'Langkah 2: Seluruh Guru berada dalam himpunan Ilmuwan.',
        'Langkah 3: Maka irisan Penulis dan Guru otomatis berada dalam himpunan Ilmuwan (Pasti Benar - Kunci D).'
      ]
    },

    // BENTUK 15: SILOGISME
    {
      id: 'tiu-19',
      category: 'tiu',
      subCategory: 'tiu_silogisme',
      subCategoryLabel: 'Bentuk 15: Silogisme',
      difficulty: 'Sulit',
      text: 'Tidak ada guru yang perenang.\nTidak ada perenang yang pengusaha.\nKesimpulan yang pasti benar adalah ...',
      options: [
        'Tidak ada kesimpulan yang pasti benar',
        'Sebagian guru adalah pengusaha',
        'Tidak ada guru yang pengusaha',
        'Sebagian pengusaha bukan guru',
        'Sebagian guru bukan pengusaha'
      ],
      correct: 0, // A. Tidak ada kesimpulan yang pasti benar
      points: 5,
      explanation: 'Dua premis negatif (Negative Premises Fallacy) tidak dapat ditarik simpulan sah. Hubungan antara guru dan pengusaha tidak dapat dipastikan.',
      steps: [
        'Langkah 1: Premis 1 berkuantor negatif (Tidak ada guru yang perenang).',
        'Langkah 2: Premis 2 berkuantor negatif (Tidak ada perenang yang pengusaha).',
        'Langkah 3: Dalam logika silogisme, dua premis negatif tidak menghasilkan kesimpulan pasti (Kunci A).'
      ]
    },

    // BENTUK 16: ANALISIS PERNYATAAN
    {
      id: 'tiu-20',
      category: 'tiu',
      subCategory: 'tiu_analisis',
      subCategoryLabel: 'Bentuk 16: Analisis Pernyataan',
      difficulty: 'Sulit',
      text: 'Jika kemacetan tidak terjadi, maka jadwal tidak ditunda.\nJika jadwal tidak ditunda, maka jalanan basah.\nHujan turun.\nKesimpulan yang pasti benar adalah ...',
      options: [
        'Jika jadwal tidak ditunda, maka hujan tidak turun',
        'Jadwal ditunda',
        'Kemacetan terjadi',
        'Jalanan basah',
        'Jika kemacetan tidak terjadi, maka jalanan basah'
      ],
      correct: 4, // E
      points: 5,
      explanation: 'Silogisme hipotetik: p -> q dan q -> r menghasilkan simpulan sah p -> r ("Jika kemacetan tidak terjadi, maka jalanan basah").',
      steps: [
        'Langkah 1: Misal p = kemacetan tidak terjadi, q = jadwal tidak ditunda, r = jalanan basah.',
        'Langkah 2: Implikasi: p -> q dan q -> r.',
        'Langkah 3: Simpulan sah berantai: p -> r (Jika kemacetan tidak terjadi, maka jalanan basah - Kunci E).'
      ]
    },

    // BENTUK 17: PENALARAN ANALITIS
    {
      id: 'tiu-21',
      category: 'tiu',
      subCategory: 'tiu_penalaran',
      subCategoryLabel: 'Bentuk 17: Penalaran Analitis',
      difficulty: 'Sulit',
      text: 'Lima orang, yaitu Budi, Citra, Eko, Fajar, dan Hasan, berdiri dalam satu barisan dari depan (posisi 1) ke belakang (posisi 5). Diketahui:\n1. Eko berdiri di antara Hasan dan Citra.\n2. Eko berdiri di belakang Budi.\n3. Budi berdiri tepat di depan Eko.\n4. Di antara Budi dan Fajar terdapat tepat satu orang.\n5. Fajar tidak berdiri di posisi paling depan maupun paling belakang.\n6. Citra berdiri di posisi ke-5.\nEko berdiri pada ...',
      options: ['Posisi 5', 'Posisi 2', 'Posisi 4', 'Posisi 3', 'Posisi 1'],
      correct: 3, // D. Posisi 3
      points: 5,
      explanation: 'Susunan lengkap dari posisi 1 ke 5: Hasan (1), Budi (2), Eko (3), Fajar (4), Citra (5). Jadi Eko berada pada posisi 3.',
      steps: [
        'Langkah 1: Citra di posisi 5.',
        'Langkah 2: Budi tepat di depan Eko, jadi urutannya [Budi, Eko].',
        'Langkah 3: Fajar di posisi 4 (berjarak 1 orang dari Budi).',
        'Langkah 4: Maka Budi di posisi 2, Eko di posisi 3, dan Hasan di posisi 1 (Kunci D).'
      ]
    },

    // BENTUK 18: OPTIMASI BIAYA DAN LABA
    {
      id: 'tiu-22',
      category: 'tiu',
      subCategory: 'tiu_optimasi',
      subCategoryLabel: 'Bentuk 18: Optimasi Biaya dan Laba',
      difficulty: 'Sulit',
      text: `Sebuah perusahaan ekspedisi harus mengangkut 92 paket logistik. Tersedia daftar armada kendaraan sewaan berikut:<br>
<table style="border-collapse:collapse;margin:0.75rem 0;font-size:0.85rem;width:100%;max-width:440px">
  <thead>
    <tr style="background:#F1F5F9">
      <th style="border:1.5px solid #CBD5E1;padding:6px 10px;text-align:left">Jenis Kendaraan</th>
      <th style="border:1.5px solid #CBD5E1;padding:6px 10px;text-align:center">Kapasitas Muat</th>
      <th style="border:1.5px solid #CBD5E1;padding:6px 10px;text-align:right">Biaya Sewa</th>
    </tr>
  </thead>
  <tbody>
    <tr><td style="border:1px solid #CBD5E1;padding:6px 10px">Pick-up</td><td style="border:1px solid #CBD5E1;padding:6px 10px;text-align:center">25 paket</td><td style="border:1px solid #CBD5E1;padding:6px 10px;text-align:right">Rp390.000</td></tr>
    <tr><td style="border:1px solid #CBD5E1;padding:6px 10px">Truk Sedang</td><td style="border:1px solid #CBD5E1;padding:6px 10px;text-align:center">40 paket</td><td style="border:1px solid #CBD5E1;padding:6px 10px;text-align:right">Rp560.000</td></tr>
    <tr style="background:#EFF6FF"><td style="border:1px solid #CBD5E1;padding:6px 10px;font-weight:700">Truk Besar</td><td style="border:1px solid #CBD5E1;padding:6px 10px;text-align:center;font-weight:700">50 paket</td><td style="border:1px solid #CBD5E1;padding:6px 10px;text-align:right;font-weight:700">Rp740.000</td></tr>
  </tbody>
</table>
Kombinasi armada dan biaya sewa minimum agar seluruh 92 paket terangkut adalah ...`,
      options: [
        'Kombinasi: 4 Pick-up | Total Biaya: Rp1.560.000',
        'Kombinasi: 1 Besar + 2 Pick-up | Total Biaya: Rp1.520.000',
        'Kombinasi: 1 Besar + 1 Sedang + 1 Pick-up | Total Biaya: Rp1.690.000',
        'Kombinasi: 3 Truk Sedang | Total Biaya: Rp1.680.000',
        'Kombinasi: 2 Truk Besar | Total Biaya: Rp1.480.000'
      ],
      correct: 4, // E. Rp1.480.000
      points: 5,
      explanation: 'Kombinasi terbaik: menyewa 2 truk besar (kapasitas 50 x 2 = 100 paket, muat 92 paket) dengan total biaya 2 x Rp740.000 = Rp1.480.000.',
      steps: [
        'Langkah 1: Uji opsi sewa: 2 Truk Besar (kapasitas 100 paket) = 2 x 740.000 = Rp1.480.000.',
        'Langkah 2: Uji 1 Besar + 1 Sedang + 1 Pick-up = 740k + 560k + 390k = Rp1.690.000.',
        'Langkah 3: Opsi termurah adalah 2 Truk Besar seharga Rp1.480.000 (Kunci E).'
      ]
    },

    // BENTUK 19: ANALOGI VERBAL
    {
      id: 'tiu-23',
      category: 'tiu',
      subCategory: 'tiu_analogi_verbal',
      subCategoryLabel: 'Bentuk 19: Analogi Verbal',
      difficulty: 'Sedang',
      text: 'Bulan : Satelit = Bumi : ...',
      options: ['Matahari', 'Galaksi', 'Langit', 'Bintang', 'Planet'],
      correct: 4, // E. Planet
      points: 5,
      explanation: 'Bulan adalah jenis satelit, sedangkan Bumi adalah jenis planet.',
      steps: [
        'Langkah 1: Hubungan kata adalah objek dengan klasifikasinya.',
        'Langkah 2: Bulan diklasifikasikan sebagai satelit. Maka Bumi diklasifikasikan sebagai Planet (Kunci E).'
      ]
    },
    {
      id: 'tiu-24',
      category: 'tiu',
      subCategory: 'tiu_analogi_verbal',
      subCategoryLabel: 'Bentuk 19: Analogi Verbal',
      difficulty: 'Sedang',
      text: 'Dokter : Rumah sakit = Guru : ...',
      options: ['Papan tulis', 'Buku', 'Ijazah', 'Murid', 'Sekolah'],
      correct: 4, // E. Sekolah
      points: 5,
      explanation: 'Hubungan profesi dan tempat kerja. Dokter bekerja di rumah sakit, guru bekerja di sekolah.',
      steps: [
        'Langkah 1: Dokter bekerja di Rumah Sakit.',
        'Langkah 2: Profesi Guru bekerja di Sekolah (Kunci E).'
      ]
    },

    // BENTUK 20: FIGURAL
    {
      id: 'tiu-25',
      category: 'tiu',
      subCategory: 'tiu_figural',
      subCategoryLabel: 'Bentuk 20: Figural',
      difficulty: 'Sedang',
      text: `Perhatikan pola gambar berikut. Titik hitam (●) berputar 90° searah jarum jam setiap langkah:<br>
<div style="display:inline-grid;grid-template-columns:repeat(4,1fr);gap:0.5rem;margin:0.75rem 0">
  <div style="border:2px solid #CBD5E1;border-radius:6px;width:60px;height:60px;display:flex;align-items:flex-start;justify-content:flex-start;padding:4px;background:#F8FAFC;position:relative">
    <span style="font-size:1.1rem">●</span>
    <span style="position:absolute;bottom:3px;right:5px;font-size:0.65rem;color:#94A3B8">1</span>
  </div>
  <div style="border:2px solid #CBD5E1;border-radius:6px;width:60px;height:60px;display:flex;align-items:flex-start;justify-content:flex-end;padding:4px;background:#F8FAFC;position:relative">
    <span style="font-size:1.1rem">●</span>
    <span style="position:absolute;bottom:3px;right:5px;font-size:0.65rem;color:#94A3B8">2</span>
  </div>
  <div style="border:2px solid #CBD5E1;border-radius:6px;width:60px;height:60px;display:flex;align-items:flex-end;justify-content:flex-end;padding:4px;background:#F8FAFC;position:relative">
    <span style="font-size:1.1rem">●</span>
    <span style="position:absolute;bottom:3px;right:5px;font-size:0.65rem;color:#94A3B8">3</span>
  </div>
  <div style="border:2px solid #CBD5E1;border-radius:6px;width:60px;height:60px;display:flex;align-items:flex-end;justify-content:flex-start;padding:4px;background:#F8FAFC;position:relative">
    <span style="font-size:1.1rem">●</span>
    <span style="position:absolute;bottom:3px;right:5px;font-size:0.65rem;color:#94A3B8">4</span>
  </div>
  <div style="border:2px dashed #DC2626;border-radius:6px;width:60px;height:60px;display:flex;align-items:center;justify-content:center;background:#FFF1F2;position:relative">
    <span style="font-size:1.3rem;color:#DC2626">?</span>
    <span style="position:absolute;bottom:3px;right:5px;font-size:0.65rem;color:#DC2626">5</span>
  </div>
</div><br>Pada Gambar ke-5, di manakah letak titik penanda (●)?`,
      options: ['Tepat di tengah', 'Pojok kiri bawah', 'Pojok kiri atas', 'Pojok kanan bawah', 'Pojok kanan atas'],
      correct: 2, // C. Pojok kiri atas
      points: 5,
      explanation: 'Penanda berputar 90° searah jarum jam setiap langkah. Gambar ke-5 kembali ke posisi sudut awal (kiri atas).',
      steps: [
        'Langkah 1: Posisi 1 (kiri atas) -> Posisi 2 (kanan atas) -> Posisi 3 (kanan bawah) -> Posisi 4 (kiri bawah).',
        'Langkah 2: Rotasi ke-4 mengembalikan titik ke posisi awal: Pojok Kiri Atas (Kunci C).'
      ]
    }
  ],

  // =========================================================================
  // 2. TWK (TES WAWASAN KEBANGSAAN) - DIAMBIL LANGSUNG DARI PDF TWK 104 SOAL
  // =========================================================================
  twk: [
    {
      id: 'twk-1',
      category: 'twk',
      subCategory: 'twk_pilar',
      subCategoryLabel: 'Pilar Negara - Pancasila',
      difficulty: 'Sedang',
      text: 'Pancasila ditetapkan sebagai dasar negara bersamaan dengan pengesahan UUD 1945 pada ...',
      options: ['1 Juni 1945', '28 Oktober 1928', '22 Juni 1945', '18 Agustus 1945', '17 Agustus 1945'],
      correct: 3, // D. 18 Agustus 1945
      points: 5,
      explanation: 'PPKI mengesahkan UUD 1945 pada 18 Agustus 1945, di mana rumusan Pancasila termaktub sah dalam Pembukaan UUD 1945 alinea keempat.'
    },
    {
      id: 'twk-2',
      category: 'twk',
      subCategory: 'twk_pilar',
      subCategoryLabel: 'Pilar Negara - Lambang',
      difficulty: 'Mudah',
      text: 'Lambang sila ke-4 Pancasila adalah ...',
      options: ['Rantai', 'Pohon beringin', 'Padi dan kapas', 'Kepala banteng', 'Bintang'],
      correct: 3, // D. Kepala banteng
      points: 5,
      explanation: 'Sila ke-4 dilambangkan kepala banteng.'
    },
    {
      id: 'twk-3',
      category: 'twk',
      subCategory: 'twk_uud',
      subCategoryLabel: 'UUD 1945',
      difficulty: 'Sedang',
      text: 'Menurut Pasal 1 ayat (1) UUD 1945, Indonesia adalah negara ...',
      options: [
        'federal yang berbentuk republik',
        'persemakmuran',
        'serikat yang berbentuk republik',
        'kesatuan yang berbentuk kerajaan',
        'kesatuan yang berbentuk republik'
      ],
      correct: 4, // E. kesatuan yang berbentuk republik
      points: 5,
      explanation: 'Bentuk negara kesatuan, bentuk pemerintahan republik (Pasal 1 ayat 1).'
    },
    {
      id: 'twk-4',
      category: 'twk',
      subCategory: 'twk_nasionalisme',
      subCategoryLabel: 'Nasionalisme',
      difficulty: 'Sedang',
      text: 'Nasionalisme berlebihan yang merendahkan bangsa lain disebut ...',
      options: ['kosmopolitanisme', 'patriotisme', 'chauvinisme', 'humanisme', 'internasionalisme'],
      correct: 2, // C. chauvinisme
      points: 5,
      explanation: 'Chauvinisme: fanatisme berlebihan terhadap bangsa sendiri disertai sikap merendahkan bangsa lain.'
    },
    {
      id: 'twk-5',
      category: 'twk',
      subCategory: 'twk_integritas',
      subCategoryLabel: 'Integritas & Anti Korupsi',
      difficulty: 'Sedang',
      text: 'Pemberian hadiah kepada pegawai negeri terkait jabatannya yang wajib dilaporkan ke KPK paling lambat 30 hari kerja disebut ...',
      options: ['gratifikasi', 'honorarium', 'pungutan liar', 'donasi', 'suap'],
      correct: 0, // A. gratifikasi
      points: 5,
      explanation: 'Gratifikasi adalah pemberian dalam arti luas terkait jabatan yang wajib dilaporkan dalam 30 hari kerja.'
    },
    {
      id: 'twk-6',
      category: 'twk',
      subCategory: 'twk_uud',
      subCategoryLabel: 'UUD 1945',
      difficulty: 'Sedang',
      text: 'Bumi, air, dan kekayaan alam dikuasai oleh negara untuk sebesar-besar kemakmuran rakyat. Ketentuan ini ada pada ...',
      options: ['Pasal 31 ayat (1)', 'Pasal 33 ayat (3)', 'Pasal 33 ayat (2)', 'Pasal 33 ayat (1)', 'Pasal 34 ayat (1)'],
      correct: 1, // B. Pasal 33 ayat (3)
      points: 5,
      explanation: 'Pasal 33 ayat (3) UUD 1945.'
    },
    {
      id: 'twk-7',
      category: 'twk',
      subCategory: 'twk_sejarah',
      subCategoryLabel: 'Sejarah Perjuangan',
      difficulty: 'Sedang',
      text: 'Deklarasi Djuanda pada 13 Desember 1957 menegaskan ...',
      options: [
        'Indonesia sebagai negara kepulauan dengan laut yang menyatukan pulau-pulau',
        'pembubaran Konstituante',
        'pengakuan kedaulatan oleh Belanda',
        'batas zona ekonomi eksklusif 200 mil',
        'pembentukan ASEAN'
      ],
      correct: 0, // A
      points: 5,
      explanation: 'Wilayah laut dipandang sebagai satu kesatuan yang menyatukan ribuan pulau Indonesia.'
    },
    {
      id: 'twk-8',
      category: 'twk',
      subCategory: 'twk_sejarah',
      subCategoryLabel: 'Sejarah Perjuangan',
      difficulty: 'Sedang',
      text: 'Konferensi Asia Afrika pertama tahun 1955 diselenggarakan di kota ...',
      options: ['Bogor', 'Jakarta', 'Bandung', 'Yogyakarta', 'Surabaya'],
      correct: 2, // C. Bandung
      points: 5,
      explanation: 'KAA I tahun 1955 diselenggarakan di Gedung Merdeka, Bandung.'
    },
    {
      id: 'twk-9',
      category: 'twk',
      subCategory: 'twk_bahasa',
      subCategoryLabel: 'Bahasa Indonesia',
      difficulty: 'Sedang',
      text: 'Manakah kalimat berikut yang merupakan kalimat efektif?',
      options: [
        'Daftar nama-nama peserta telah diumumkan.',
        'Para peserta-peserta wajib membawa kartu ujian.',
        'Hadirin sekalian para tamu undangan dipersilakan duduk.',
        'Banyak para pegawai hadir di aula.',
        'Para peserta wajib membawa kartu ujian.'
      ],
      correct: 4, // E
      points: 5,
      explanation: 'Opsi E efektif. Opsi lain mengandung pemborosan kata/pleonasme ("para peserta-peserta", "hadirin sekalian para tamu").'
    },
    {
      id: 'twk-10',
      category: 'twk',
      subCategory: 'twk_integritas',
      subCategoryLabel: 'Integritas ASN',
      difficulty: 'Sedang',
      text: 'Nilai dasar Core Values ASN BerAKHLAK berikut ini benar, KECUALI ...',
      options: ['Akuntabel', 'Harmonis', 'Adaptif', 'Inovatif', 'Loyal'],
      correct: 3, // D. Inovatif
      points: 5,
      explanation: 'BerAKHLAK adalah akronim dari Berorientasi Pelayanan, Akuntabel, Kompeten, Harmonis, Loyal, Adaptif, Kolaboratif. (Inovatif bukan singkatan resminya).'
    },
    {
      id: 'twk-11',
      category: 'twk',
      subCategory: 'twk_bela_negara',
      subCategoryLabel: 'Bela Negara',
      difficulty: 'Sedang',
      text: 'Gatra alamiah dalam Trigatra Ketahanan Nasional meliputi ...',
      options: [
        'geografi, demografi, dan sumber kekayaan alam',
        'demografi, ideologi, dan pertahanan',
        'sosial budaya dan pertahanan keamanan',
        'ideologi, politik, ekonomi',
        'geografi, politik, dan ekonomi'
      ],
      correct: 0, // A
      points: 5,
      explanation: 'Trigatra terdiri dari tiga gatra alamiah: Geografi, Demografi, dan Sumber Kekayaan Alam.'
    },
    {
      id: 'twk-12',
      category: 'twk',
      subCategory: 'twk_pilar',
      subCategoryLabel: 'Pilar Kebangsaan',
      difficulty: 'Mudah',
      text: 'UUD 1945 telah diamandemen sebanyak ... kali pada kurun waktu tahun 1999–2002.',
      options: ['enam', 'tiga', 'empat', 'dua', 'lima'],
      correct: 2, // C. empat
      points: 5,
      explanation: 'Amandemen I-IV dilakukan berturut-turut pada tahun 1999, 2000, 2001, dan 2002.'
    },
    {
      id: 'twk-13',
      category: 'twk',
      subCategory: 'twk_uud',
      subCategoryLabel: 'Lembaga Negara',
      difficulty: 'Sedang',
      text: 'Lembaga negara yang berwenang menguji undang-undang terhadap UUD 1945 (Judicial Review) adalah ...',
      options: ['Komisi Yudisial', 'Badan Pemeriksa Keuangan', 'Mahkamah Agung', 'Dewan Perwakilan Rakyat', 'Mahkamah Konstitusi'],
      correct: 4, // E. Mahkamah Konstitusi
      points: 5,
      explanation: 'Kewenangan menguji UU terhadap UUD 1945 diatur dalam Pasal 24C UUD 1945 dan dipegang oleh Mahkamah Konstitusi.'
    },
    {
      id: 'twk-14',
      category: 'twk',
      subCategory: 'twk_pilar',
      subCategoryLabel: 'Bhinneka Tunggal Ika',
      difficulty: 'Mudah',
      text: 'Semboyan Bhinneka Tunggal Ika dikutip dari kitab ...',
      options: ['Arjunawiwaha', 'Sutasoma karya Mpu Tantular', 'Pararaton', 'Negarakertagama karya Mpu Prapanca', 'Bharatayudha'],
      correct: 1, // B. Sutasoma
      points: 5,
      explanation: 'Bhinneka Tunggal Ika dipetik dari Kakawin Sutasoma gubahan Mpu Tantular era Kerajaan Majapahit.'
    },
    {
      id: 'twk-15',
      category: 'twk',
      subCategory: 'twk_bela_negara',
      subCategoryLabel: 'Bela Negara',
      difficulty: 'Sedang',
      text: 'Hak dan kewajiban setiap warga negara ikut serta dalam usaha pertahanan dan keamanan negara diatur dalam UUD 1945 pada ...',
      options: ['Pasal 30 ayat (1)', 'Pasal 27 ayat (1)', 'Pasal 31 ayat (1)', 'Pasal 29 ayat (1)', 'Pasal 33 ayat (1)'],
      correct: 0, // A. Pasal 30 ayat (1)
      points: 5,
      explanation: 'Pasal 30 ayat (1) mengatur usaha pertahanan dan keamanan negara (hankamneg).'
    }
  ],

  // =========================================================================
  // 3. TKP (TES KARAKTERISTIK PRIBADI) - DENGAN SKALA SKOR 1-5 DARI PDF RESMI
  // =========================================================================
  tkp: [
    // 1. PELAYANAN PUBLIK
    {
      id: 'tkp-1',
      category: 'tkp',
      subCategory: 'tkp_pelayanan',
      subCategoryLabel: 'Pelayanan Publik',
      difficulty: 'HOTS',
      text: 'Anda petugas loket. Antrean panjang dan seorang warga marah karena menunggu lama. Sikap Anda ...',
      options: [
        'Meminta rekan melayani warga tersebut agar Anda tidak terkena marah',
        'Meminta maaf atas ketidaknyamanan, menjelaskan alur layanan, lalu melayani secepat dan seramah mungkin',
        'Tetap melayani sesuai urutan tanpa menanggapi kemarahannya',
        'Menjelaskan bahwa antrean memang panjang dan meminta beliau bersabar sambil terus melayani sesuai urutan',
        'Membalas dengan nada tinggi agar warga tersebut diam'
      ],
      scores: [2, 5, 3, 4, 1],
      correct: 1, // B skor 5
      explanation: 'Opsi B bernilai 5: Menunjukkan empati, permohonan maaf, transparansi alur, dan kecepatan layanan.'
    },
    {
      id: 'tkp-2',
      category: 'tkp',
      subCategory: 'tkp_pelayanan',
      subCategoryLabel: 'Pelayanan Publik',
      difficulty: 'HOTS',
      text: 'Seorang pemohon membawa berkas yang kurang satu dokumen saat loket hampir tutup. Sikap Anda ...',
      options: [
        'Menjelaskan dokumen yang kurang dan meminta pemohon datang besok',
        'Menjelaskan dokumen yang kurang, menginformasikan cara melengkapinya, dan membantu menjadwalkan kedatangan kembali',
        'Meminta imbalan agar berkas diproses tanpa dokumen lengkap',
        'Menerima berkas apa adanya agar cepat selesai',
        'Mengembalikan berkas dengan catatan kekurangan'
      ],
      scores: [4, 5, 1, 2, 3],
      correct: 1, // B skor 5
      explanation: 'Opsi B bernilai 5: Memberikan edukasi yang jelas dan membantu jadwal kedatangan pemohon secara solutif.'
    },

    // 2. PROFESIONALISME
    {
      id: 'tkp-3',
      category: 'tkp',
      subCategory: 'tkp_profesional',
      subCategoryLabel: 'Profesionalisme',
      difficulty: 'HOTS',
      text: 'Anda menemukan kesalahan data pada laporan yang sudah dikirim ke atasan. Sikap Anda ...',
      options: [
        'Membiarkannya karena laporan sudah terkirim',
        'Menunggu apakah atasan menyadarinya',
        'Segera memperbaiki dan mengirim revisi tanpa menjelaskan',
        'Memperbaiki diam-diam hanya pada file sendiri',
        'Segera melapor, memperbaiki, mengirim revisi, dan menyusun langkah agar tidak terulang'
      ],
      scores: [1, 3, 4, 2, 5],
      correct: 4, // E skor 5
      explanation: 'Opsi E bernilai 5: Tanggung jawab penuh, transparansi, serta perbaikan berkelanjutan.'
    },
    {
      id: 'tkp-4',
      category: 'tkp',
      subCategory: 'tkp_profesional',
      subCategoryLabel: 'Profesionalisme',
      difficulty: 'HOTS',
      text: 'Target kerja Anda belum tercapai karena kendala teknis. Sikap Anda ...',
      options: [
        'Menyalahkan sistem yang bermasalah',
        'Berusaha sendiri tanpa melapor',
        'Melapor ke atasan disertai rencana percepatan dan meminta bantuan yang diperlukan',
        'Melapor kendala dan meminta arahan atasan',
        'Mengubah data agar target tampak tercapai'
      ],
      scores: [2, 3, 5, 4, 1],
      correct: 2, // C skor 5
      explanation: 'Opsi C bernilai 5: Proaktif mengajukan rencana percepatan dan berkoordinasi dengan atasan.'
    },

    // 3. JEJARING KERJA
    {
      id: 'tkp-5',
      category: 'tkp',
      subCategory: 'tkp_jejaring',
      subCategoryLabel: 'Jejaring Kerja',
      difficulty: 'HOTS',
      text: 'Dua rekan tim berselisih sehingga kerja tim terganggu. Sikap Anda ...',
      options: [
        'Melaporkan ke atasan agar menengahi',
        'Menyebarkan konflik tersebut ke rekan lain',
        'Memihak rekan yang lebih dekat dengan Anda',
        'Fokus pada pekerjaan sendiri',
        'Mengajak keduanya berbicara terbuka untuk mencari solusi tanpa memihak'
      ],
      scores: [4, 1, 2, 3, 5],
      correct: 4, // E skor 5
      explanation: 'Opsi E bernilai 5: Berperan sebagai mediator netral demi memulihkan keharmonisan tim.'
    },

    // 4. SOSIAL BUDAYA
    {
      id: 'tkp-6',
      category: 'tkp',
      subCategory: 'tkp_sosial',
      subCategoryLabel: 'Sosial Budaya',
      difficulty: 'HOTS',
      text: 'Rekan kerja merayakan hari besar agamanya dan tim mengadakan acara kecil. Sikap Anda ...',
      options: [
        'Mengeluh karena acara mengganggu pekerjaan',
        'Tidak ikut tetapi tidak mengganggu',
        'Mengucapkan selamat',
        'Mengejek perayaan tersebut',
        'Menghormati, membantu kelancaran acara, dan mengucapkan selamat'
      ],
      scores: [2, 3, 4, 1, 5],
      correct: 4, // E skor 5
      explanation: 'Opsi E bernilai 5: Menunjukkan toleransi aktif, saling menghargai, dan mendukung kerukunan.'
    },
    {
      id: 'tkp-7',
      category: 'tkp',
      subCategory: 'tkp_sosial',
      subCategoryLabel: 'Sosial Budaya',
      difficulty: 'HOTS',
      text: 'Dalam tugas lapangan Anda menemui aturan adat setempat yang berbeda dari kebiasaan Anda. Sikap Anda ...',
      options: [
        'Mengikuti aturan setempat selama bertugas',
        'Mengabaikan aturan itu',
        'Mempelajari aturan tersebut, menghormatinya, dan berkoordinasi dengan tokoh adat',
        'Mengikuti seperlunya saja',
        'Menganggap aturan itu menghambat pekerjaan'
      ],
      scores: [4, 1, 5, 3, 2],
      correct: 2, // C skor 5
      explanation: 'Opsi C bernilai 5: Terbuka mempelajari kearifan lokal dan menjalin koordinasi dengan tetua adat.'
    },

    // 5. ANTI RADIKALISME
    {
      id: 'tkp-8',
      category: 'tkp',
      subCategory: 'tkp_anti_radikalisme',
      subCategoryLabel: 'Anti Radikalisme',
      difficulty: 'HOTS',
      text: 'Rekan membagikan konten ujaran kebencian terhadap kelompok tertentu di grup WhatsApp kantor. Sikap Anda ...',
      options: [
        'Menegur secara pribadi, meluruskan fakta, mengingatkan etika bermedia sosial, dan melapor bila berulang',
        'Ikut meneruskan konten tersebut',
        'Menegur secara pribadi',
        'Keluar dari grup',
        'Mendiamkannya'
      ],
      scores: [5, 1, 4, 3, 2],
      correct: 0, // A skor 5
      explanation: 'Opsi A bernilai 5: Melakukan pendekatan persuasif santun, meluruskan informasi, dan menyiapkan langkah pelaporan.'
    },

    // 6. TEKNOLOGI INFORMASI & KOMUNIKASI (TIK)
    {
      id: 'tkp-9',
      category: 'tkp',
      subCategory: 'tkp_teknologi',
      subCategoryLabel: 'Teknologi Informasi & Komunikasi',
      difficulty: 'HOTS',
      text: 'Instansi memakai aplikasi pengarsipan digital baru dan rekan senior kesulitan. Sikap Anda ...',
      options: [
        'Mengirimkan panduan penggunaan',
        'Mengeluh aplikasi merepotkan',
        'Mengejek rekan yang lambat belajar',
        'Mendampingi rekan belajar dengan sabar',
        'Membiarkan rekan belajar sendiri'
      ],
      scores: [4, 2, 1, 5, 3],
      correct: 3, // D skor 5
      explanation: 'Opsi D bernilai 5: Menunjukkan empati dan kesediaan mentransfer pengetahuan digital kepada rekan kerja.'
    },

    // 7. INTEGRITAS
    {
      id: 'tkp-10',
      category: 'tkp',
      subCategory: 'tkp_profesional',
      subCategoryLabel: 'Integritas ASN',
      difficulty: 'HOTS',
      text: 'Seorang pemohon memberi bingkisan setelah layanannya selesai. Sikap Anda ...',
      options: [
        'Menerima karena tidak enak menolak',
        'Menolak dengan sopan',
        'Menerima lalu membagikannya ke rekan',
        'Meminta bingkisan yang lebih besar',
        'Menolak dengan sopan dan melaporkan sesuai ketentuan gratifikasi'
      ],
      scores: [2, 4, 3, 1, 5],
      correct: 4, // E skor 5
      explanation: 'Opsi E bernilai 5: Menolak secara santun dan mematuhi aturan pelaporan gratifikasi ke unit kepatuhan.'
    }
  ]
};

// LAYANAN PERAKITAN SOAL & ATURAN PAKET
window.QuestionService = {
  // Ambil soal autentik dari kumpulan data
  getByCategory: function(category) {
    return window.QUESTION_BANK[category.toLowerCase()] || [];
  },

  // PAKET TRY OUT GRATIS: TEPAT 30 SOAL (10 TIU, 10 TWK, 10 TKP)
  getFreeTryout30: function() {
    const tiuPool = window.QUESTION_BANK.tiu;
    const twkPool = window.QUESTION_BANK.twk;
    const tkpPool = window.QUESTION_BANK.tkp;

    // Ambil 10 TIU, 10 TWK, 10 TKP dari file resmi
    const list = [
      ...tiuPool.slice(0, 10),
      ...twkPool.slice(0, 10),
      ...tkpPool.slice(0, 10)
    ];

    return list.map((q, idx) => ({
      id: idx + 1,
      text: q.text,
      category: q.category,
      subCategory: q.subCategory,
      subCategoryLabel: q.subCategoryLabel,
      options: q.options,
      correct: q.correct,
      scores: q.scores || null,
      points: q.points || 5,
      steps: q.steps || [q.explanation || 'Pembahasan standar BKN.'],
      explanation: q.explanation || ''
    }));
  },

  // SIMULASI CAT PENUH (KHUSUS PENGGUNA PRO & PREMIUM - TEPAT 100 SOAL SESUAI FORMULA BKN)
  getFullCatSimulation: function() {
    const tiuPool = window.QUESTION_BANK.tiu;
    const twkPool = window.QUESTION_BANK.twk;
    const tkpPool = window.QUESTION_BANK.tkp;

    // Susun paket simulasi lengkap formasi CAT BKN: 35 TIU + 30 TWK + 35 TKP = 100 Soal
    const buildSection = (pool, targetCount) => {
      const result = [];
      let i = 0;
      while (result.length < targetCount) {
        const item = pool[i % pool.length];
        result.push({
          ...item,
          id: result.length + 1
        });
        i++;
      }
      return result;
    };

    const tiuSection = buildSection(tiuPool, 35);
    const twkSection = buildSection(twkPool, 30);
    const tkpSection = buildSection(tkpPool, 35);

    const list = [
      ...tiuSection,
      ...twkSection,
      ...tkpSection
    ];

    return list.map((q, idx) => ({
      id: idx + 1,
      text: q.text,
      category: q.category,
      subCategory: q.subCategory,
      subCategoryLabel: q.subCategoryLabel,
      options: q.options,
      correct: q.correct,
      scores: q.scores || null,
      points: q.points || 5,
      steps: q.steps || [q.explanation || 'Pembahasan resmi SKD.'],
      explanation: q.explanation || ''
    }));
  },

  // Passing grade standar MenPAN-RB
  passingGrades: {
    tiu: 80,
    twk: 65,
    tkp: 166,
    free_total: 70 // Batas kelulusan untuk paket gratis 30 soal (skala 100)
  }
};
