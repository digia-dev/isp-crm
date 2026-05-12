# PRD — Sistem CRM ISP Berbasis Web
## Product Requirements Document (PRD)

**Nama Produk:** ISP-CRM  
**Versi Dokumen:** 1.0.0  
**Tanggal:** 2025-07-11  
**Status:** Draft — Siap Review  
**Penulis:** Tim Product & Architecture  
**Klasifikasi:** Internal — Confidential  

---

## Daftar Isi

1. [Executive Summary](#1-executive-summary)
2. [Business Goals & Objectives](#2-business-goals--objectives)
3. [Problem Statement](#3-problem-statement)
4. [Asumsi Bisnis & Constraint Sistem](#4-asumsi-bisnis--constraint-sistem)
5. [Target Pengguna & User Roles](#5-target-pengguna--user-roles)
6. [Permission Matrix](#6-permission-matrix)
7. [Workflow Bisnis End-to-End](#7-workflow-bisnis-end-to-end)
8. [Functional Requirements — Detail Per Modul](#8-functional-requirements--detail-per-modul)
   - 8.1 Dashboard
   - 8.2 CRM Pelanggan
   - 8.3 Pipeline Penjualan
   - 8.4 Presales Management
   - 8.5 Marketing Campaign
   - 8.6 NOC & Partner Management
   - 8.7 Manajemen Dokumen
   - 8.8 Workflow Approval
   - 8.9 Survey Management
   - 8.10 Work Order Management
   - 8.11 Instalasi & Deployment Tracking
   - 8.12 Berita Acara Serah Terima (BAST)
   - 8.13 Aktivasi Layanan
   - 8.14 Helpdesk & Ticketing
   - 8.15 SLA Monitoring
   - 8.16 Notifikasi
   - 8.17 Audit Log
   - 8.18 User Role & Permission Management
   - 8.19 Reporting & Analytics
9. [Non-Functional Requirements](#9-non-functional-requirements)
10. [Struktur Data Utama (Database Entities)](#10-struktur-data-utama-database-entities)
11. [API & Module Architecture Overview](#11-api--module-architecture-overview)
12. [UI Pages / Modules](#12-ui-pages--modules)
13. [Contoh Alur Lengkap](#13-contoh-alur-lengkap)
14. [KPI & Success Metrics](#14-kpi--success-metrics)
15. [Risk & Mitigation](#15-risk--mitigation)
16. [Rekomendasi Stack Teknologi](#16-rekomendasi-stack-teknologi)
17. [Future Roadmap](#17-future-roadmap)
18. [Glosarium](#18-glosarium)

---

## 1. Executive Summary

ISP-CRM adalah aplikasi manajemen hubungan pelanggan (Customer Relationship Management) berbasis web yang dirancang khusus untuk perusahaan Internet Service Provider (ISP). Sistem ini mengintegrasikan seluruh proses operasional layanan pelanggan — mulai dari manajemen prospek, penawaran, konfirmasi penjualan, survei lapangan, instalasi, hingga dukungan purna jual — dalam satu platform terpadu.

Aplikasi ini menggantikan proses manual dan terfragmentasi yang saat ini menggunakan kombinasi spreadsheet, email, WhatsApp, dan dokumen fisik. Dengan ISP-CRM, setiap tahapan proses dilacak secara digital, setiap dokumen tersimpan secara terpusat, dan setiap pemangku kepentingan mendapatkan visibilitas real-time atas status pelanggan dan pekerjaan lapangan.

**Ringkasan Nilai Bisnis:**

- Memperpendek siklus penjualan dari prospek ke aktivasi layanan
- Meningkatkan akurasi dan kelengkapan data pelanggan
- Memastikan SLA terpenuhi melalui monitoring otomatis
- Memperkuat akuntabilitas tim lapangan melalui work order digital
- Meningkatkan kepuasan pelanggan melalui layanan helpdesk yang terstruktur
- Menyediakan data analitik untuk pengambilan keputusan manajemen

---

## 2. Business Goals & Objectives

### 2.1 Tujuan Strategis

| # | Tujuan | Target |
|---|--------|--------|
| 1 | Digitalisasi penuh proses operasional pelanggan ISP | 100% proses terekam dalam sistem |
| 2 | Mempercepat waktu onboarding pelanggan baru | Dari rata-rata 14 hari menjadi ≤ 7 hari kerja |
| 3 | Meningkatkan tingkat konversi leads ke pelanggan aktif | Target konversi ≥ 35% |
| 4 | Mengurangi tiket support yang berulang | Penurunan 40% tiket berulang dalam 6 bulan |
| 5 | Meningkatkan kepuasan pelanggan (CSAT) | Skor CSAT ≥ 4.2 / 5.0 |
| 6 | Memberikan visibilitas manajemen atas pipeline dan kinerja | Dashboard real-time tersedia 24/7 |

### 2.2 Tujuan Operasional

- Mengelola seluruh siklus hidup pelanggan (customer lifecycle) dari prospek hingga churn
- Mengotomatiskan notifikasi internal dan eksternal pada setiap perubahan status
- Mengintegrasikan manajemen NOC dan mitra kerja dalam ekosistem yang sama
- Menghasilkan laporan bisnis secara otomatis tanpa rekap manual
- Menyediakan audit trail lengkap untuk kebutuhan compliance dan review internal

---

## 3. Problem Statement

### 3.1 Masalah yang Dihadapi Saat Ini

Perusahaan ISP pada umumnya menghadapi tantangan operasional berikut:

**a. Fragmentasi Data**
- Data pelanggan tersebar di spreadsheet berbeda yang dikelola per divisi
- Tidak ada satu sumber kebenaran (single source of truth) untuk data pelanggan
- Duplikasi data antara tim presales, sales, dan operasional

**b. Keterlambatan Proses**
- Penawaran dan konfirmasi dilakukan via email tanpa tracking deadline
- Tidak ada eskalasi otomatis ketika dokumen terlambat disetujui
- Form survei lapangan masih manual dan rentan hilang atau tidak lengkap

**c. Visibilitas Rendah**
- Manajemen tidak dapat memonitor status instalasi secara real-time
- Tidak ada laporan terintegrasi antara pipeline penjualan dan kapasitas instalasi
- SLA helpdesk tidak termonitor, sehingga banyak tiket terlambat diselesaikan

**d. Manajemen NOC Tidak Terstruktur**
- Penugasan NOC/teknisi tidak tercatat secara formal
- Tidak ada evaluasi performa NOC berbasis data historis
- Dokumen kontrak NOC tersebar di berbagai lokasi

**e. Dokumentasi Tidak Standar**
- BAST (Berita Acara Serah Terima) dibuat secara manual tanpa template standar
- Tidak ada repository dokumen terpusat per pelanggan
- Revisi dokumen tidak terlacak versinya

### 3.2 Dampak Bisnis dari Permasalahan

- Kehilangan prospek karena tidak ada follow-up terstruktur
- Penundaan aktivasi layanan yang berdampak pada pendapatan dan reputasi
- Kesulitan audit internal karena data tidak lengkap
- Ketidakpuasan pelanggan akibat penanganan tiket yang lambat

---

## 4. Asumsi Bisnis & Constraint Sistem

### 4.1 Asumsi Bisnis

- Perusahaan ISP memiliki layanan B2B (bisnis ke bisnis) dan/atau B2C (bisnis ke konsumen)
- Terdapat tim internal yang terdiri dari: presales, sales, surveyor, teknisi instalasi, helpdesk, dan manajemen
- Perusahaan menggunakan mitra NOC eksternal untuk instalasi di sebagian wilayah
- Paket layanan memiliki variasi harga, bandwidth, SLA, dan ketentuan kontrak
- Proses BAST memerlukan tanda tangan digital atau konfirmasi dari pihak pelanggan
- Notifikasi menggunakan email dan/atau WhatsApp sebagai kanal utama
- Perusahaan memiliki kebijakan approval berjenjang untuk dokumen tertentu

### 4.2 Constraint Sistem

- Aplikasi berbasis web (browser-based), bukan aplikasi mobile native
- Tidak terintegrasi dengan sistem billing atau ERP di fase awal (dapat dikembangkan di roadmap berikutnya)
- Sistem tidak mengelola pembayaran atau invoicing pelanggan
- Tidak ada fitur VoIP atau call center terintegrasi di fase ini
- Data historis pelanggan yang ada harus diimpor secara manual atau via file CSV/Excel
- Kapasitas penyimpanan dokumen dibatasi sesuai kapasitas server yang dikonfigurasi
- Sistem hanya mendukung Bahasa Indonesia pada antarmuka pengguna di versi awal

---

## 5. Target Pengguna & User Roles

### 5.1 Target Pengguna

ISP-CRM dirancang untuk digunakan oleh seluruh divisi operasional perusahaan ISP yang berhubungan dengan siklus layanan pelanggan.

### 5.2 Definisi User Roles

| Role | Nama Peran | Deskripsi |
|------|-----------|-----------|
| `SUPER_ADMIN` | Super Administrator | Administrator sistem dengan akses penuh ke seluruh fitur dan konfigurasi |
| `ADMIN` | Administrator | Administrator operasional, mengelola pengguna dan konfigurasi bisnis |
| `MANAGER_SALES` | Manajer Sales | Memimpin tim sales, menyetujui penawaran, memonitor pipeline |
| `SALES` | Sales Executive | Mengelola prospek, membuat penawaran, konfirmasi penjualan |
| `PRESALES` | Presales Engineer | Menyiapkan materi teknis penawaran, feasibility check |
| `MARKETING` | Marketing Staff | Mengelola kampanye pemasaran dan manajemen leads |
| `SURVEYOR` | Surveyor Lapangan | Melakukan survei lokasi dan mengisi form survei digital |
| `MANAGER_OPERASIONAL` | Manajer Operasional | Mengawasi work order, instalasi, dan activation |
| `NOC` | NOC Staff | Eskalasi Aktivasi Layanan dan managerial data client |
| `TEKNISI` | Teknisi Internal | Menerima dan mengeksekusi work order dari perusahaan |
| `HELPDESK` | Helpdesk Agent | Menangani tiket support pelanggan |
| `MANAGER_HELPDESK` | Manajer Helpdesk | Mengawasi SLA dan eskalasi tiket support |
| `FINANCE` | Staf Keuangan | Melihat data kontrak dan dokumen untuk keperluan billing |
| `VIEWER` | Viewer / Read-Only | Akses baca saja untuk pihak tertentu (misal: direktur) |

---

## 6. Permission Matrix

### 6.1 Matriks Izin per Modul

Keterangan: **C** = Create, **R** = Read, **U** = Update, **D** = Delete, **A** = Approve, **—** = Tidak ada akses

| Modul | SUPER_ADMIN | ADMIN | MANAGER_SALES | SALES | PRESALES | MARKETING | SURVEYOR | MANAGER_OPERASIONAL | NOC | TEKNISI | HELPDESK | MANAGER_HELPDESK | FINANCE | VIEWER |
|-------|:-----------:|:-----:|:---------:|:-----:|:--------:|:---------:|:--------:|:-------:|:-------:|:------:|:--------:|:-------:|:-------:|:------:|
| Dashboard | CRUD | CRUD | R | R | R | R | R | R | R | R | R | R | R | R |
| CRM Pelanggan | CRUD | CRUD | CRUD | CRU | R | CR | R | R | R | R | R | R | R | R |
| Pipeline Penjualan | CRUD | CR | CRUD | CRU | R | R | — | R | — | — | — | — | R | R |
| Presales | CRUD | CR | CRU | R | CRUD | R | — | R | — | — | — | — | — | R |
| Marketing Campaign | CRUD | CRUD | R | R | — | CRUD | — | — | — | — | — | — | — | R |
| Technician | CRUD | CRUD | R | — | R | — | — | CRUD | — | R | — | — | — | R |
| Manajemen Dokumen | CRUD | CRUD | CRUD | CRU | CRU | CR | R | CRU | R | R | R | R | R | R |
| Workflow Approval | CRUD | CR | A | — | — | — | — | A | — | — | — | — | — | R |
| Survey Management | CRUD | CR | R | R | R | — | CRUD | CRU | R | — | — | — | — | R |
| Work Order | CRUD | CR | R | R | — | — | R | CRUD | CRU | CRU | R | — | — | R |
| Instalasi Tracking | CRUD | CR | R | R | — | — | R | CRUD | CRUD | CRU | R | — | — | R |
| BAST | CRUD | CR | R | R | — | — | — | CRUD | CRU | CRU | R | — | — | R |
| Aktivasi Layanan | CRUD | CRUD | R | R | — | — | — | CRUD | — | — | R | — | R | R |
| Helpdesk & Tiket | CRUD | CRUD | R | R | — | — | — | R | — | — | CRUD | CRUD | — | R |
| SLA Monitoring | CRUD | CR | R | — | — | — | — | R | — | — | R | CRUD | — | R |
| Notifikasi | CRUD | CRUD | R | R | R | R | R | R | R | R | R | R | R | R |
| Audit Log | CRUD | R | R | — | — | — | — | — | — | — | — | — | — | R |
| User Management | CRUD | CRUD | — | — | — | — | — | — | — | — | — | — | — | — |
| Reporting | CRUD | CR | CR | R | R | R | R | CR | R | R | R | CR | R | R |

---

## 7. Workflow Bisnis End-to-End

### 7.1 Diagram Alur Utama

```
[Lead / Prospek Masuk]
         │
         ▼
[Kualifikasi Leads]──(Tidak Qualify)──► [Arsip / Disqualified]
         │ (Qualify)
         ▼
[Presales: Feasibility & Penawaran Teknis]
         │
         ▼
[Surat Penawaran (Quotation)] ──► [Approval Manajer Sales]
         │                                    │
         │◄──────────────(Revisi)─────────────┘
         │ (Disetujui)
         ▼
[Pengiriman Penawaran ke Pelanggan]
         │
         ▼
[Sales Confirmation] ──(Ditolak)──► [Negosiasi / Arsip]
         │ (Diterima)
         ▼
[Form Berlangganan / Kontrak Pelanggan]
         │
         ▼
[Form Survey Lapangan] ──► [Penugasan Surveyor]
         │                          │
         │◄──────────────[Hasil Survei]
         │ (Survey OK)
         ▼
[Pembuatan Work Order]
         │
         ▼
[Penugasan NOC / Teknisi Internal]
         │
         ▼
[Proses Instalasi] ──(Masalah)──► [Eskalasi / Rescheduling]
         │ (Selesai)
         ▼
[Berita Acara Serah Terima (BAST)]
         │
         ▼
[Aktivasi Layanan]
         │
         ▼
[Pelanggan Aktif]
         │
         ▼
[Support & Helpdesk Ticketing]
```

### 7.2 Status Flow Per Entitas

#### Status Flow: Lead / Prospek

| Status | Deskripsi | Transisi Berikutnya |
|--------|-----------|---------------------|
| `NEW` | Lead baru masuk | → `QUALIFYING` |
| `QUALIFYING` | Sedang dikualifikasi | → `QUALIFIED`, `DISQUALIFIED` |
| `QUALIFIED` | Lolos kualifikasi | → `PRESALES` |
| `DISQUALIFIED` | Tidak lolos kualifikasi | → `ARCHIVED` |
| `PRESALES` | Dalam tahap presales | → `QUOTED` |
| `QUOTED` | Penawaran dikirim | → `CONFIRMED`, `LOST` |
| `CONFIRMED` | Sales dikonfirmasi | → `SUBSCRIBED` |
| `LOST` | Gagal konversi | → `ARCHIVED` |
| `SUBSCRIBED` | Berlangganan aktif | (Status akhir pre-sales) |
| `ARCHIVED` | Diarsipkan | — |

#### Status Flow: Work Order

| Status | Deskripsi | Transisi Berikutnya |
|--------|-----------|---------------------|
| `DRAFT` | Dibuat, belum dikirim | → `ASSIGNED` |
| `ASSIGNED` | Ditugaskan ke teknisi/NOC | → `IN_PROGRESS`, `RESCHEDULED` |
| `IN_PROGRESS` | Sedang dikerjakan | → `DONE`, `BLOCKED` |
| `BLOCKED` | Terhenti karena kendala | → `IN_PROGRESS`, `CANCELLED` |
| `RESCHEDULED` | Dijadwal ulang | → `ASSIGNED` |
| `DONE` | Selesai dikerjakan | → (Trigger BAST) |
| `CANCELLED` | Dibatalkan | — |

#### Status Flow: Tiket Support

| Status | Deskripsi | Transisi Berikutnya |
|--------|-----------|---------------------|
| `OPEN` | Tiket baru dibuat | → `IN_PROGRESS` |
| `IN_PROGRESS` | Sedang ditangani agent | → `PENDING_CUSTOMER`, `ESCALATED`, `RESOLVED` |
| `PENDING_CUSTOMER` | Menunggu respons pelanggan | → `IN_PROGRESS`, `CLOSED` |
| `ESCALATED` | Diteruskan ke level lebih tinggi | → `IN_PROGRESS` |
| `RESOLVED` | Masalah selesai | → `CLOSED`, `REOPENED` |
| `CLOSED` | Tiket ditutup | → `REOPENED` |
| `REOPENED` | Dibuka kembali | → `IN_PROGRESS` |

#### Status Flow: BAST

| Status | Deskripsi | Transisi Berikutnya |
|--------|-----------|---------------------|
| `DRAFT` | Dibuat oleh teknisi | → `PENDING_REVIEW` |
| `PENDING_REVIEW` | Menunggu review manajer | → `APPROVED`, `REVISION` |
| `REVISION` | Perlu perbaikan | → `DRAFT` |
| `APPROVED` | Disetujui internal | → `SIGNED` |
| `SIGNED` | Ditandatangani pelanggan | → `COMPLETED` |
| `COMPLETED` | Selesai, layanan diaktifkan | — |

---

## 8. Functional Requirements — Detail Per Modul

---

### 8.1 Modul: Dashboard

#### 8.1.1 Objective
Menyediakan tampilan ringkasan eksekutif dan operasional yang memberikan gambaran real-time atas kondisi bisnis ISP, termasuk pipeline penjualan, status instalasi, performa helpdesk, dan kinerja tim.

#### 8.1.2 Features

**Widget Dashboard (dapat dikustomisasi per role):**

- **Pipeline Summary:** Jumlah leads per status, nilai potensi pendapatan, tingkat konversi
- **Work Order Status Board:** Ringkasan WO berdasarkan status (assigned, in-progress, done, blocked)
- **Tiket Support Aktif:** Jumlah tiket open, SLA breach alert, tiket eskalasi
- **Jadwal Instalasi Hari Ini:** Daftar instalasi yang dijadwalkan hari ini beserta status
- **KPI Ringkas:** Target vs aktual penjualan bulan berjalan
- **Aktivitas Terbaru:** Feed aktivitas sistem (approval, status update, tiket baru)
- **Alert & Notifikasi:** Notifikasi pending action untuk user yang sedang login
- **Grafik Tren:** Grafik mingguan/bulanan untuk leads, konversi, dan tiket

#### 8.1.3 User Actions

- Melihat seluruh widget sesuai role masing-masing
- Klik widget untuk navigasi ke modul terkait
- Filter data dashboard berdasarkan periode waktu
- Export data ringkasan dalam format PDF/Excel
- Mengatur tampilan widget (show/hide, reorder)

#### 8.1.4 Validasi & Aturan

- Widget tampil sesuai permission role pengguna
- Data diperbarui secara real-time (interval maksimal 30 detik)
- Nilai KPI dihitung berdasarkan data aktual di database

#### 8.1.5 Integrasi Antar Modul

- Terintegrasi dengan seluruh modul sebagai entry point navigasi
- Data diambil dari modul: CRM, Pipeline, Work Order, Helpdesk, Instalasi

---

### 8.2 Modul: CRM Pelanggan

#### 8.2.1 Objective
Mengelola seluruh data pelanggan — baik prospek maupun pelanggan aktif — sebagai master data terpusat yang menjadi acuan semua modul lain dalam sistem.

#### 8.2.2 Features

**A. Manajemen Pelanggan (Customer)**
- Daftar pelanggan dengan fitur pencarian, filter, dan sort
- Profil pelanggan lengkap (data umum, kontak, lokasi, layanan aktif, histori transaksi)
- Kategorisasi pelanggan: Prospek, Aktif, Suspended, Churn
- Riwayat interaksi pelanggan (call log, email, kunjungan)
- Lampiran dokumen per pelanggan (KTP, NPWP, kontrak, dll.)
- Timeline aktivitas pelanggan dari awal hingga saat ini

**B. Manajemen Kontak (Contact Person)**
- Satu pelanggan dapat memiliki multiple contact person
- Data contact person: nama, jabatan, email, telepon, WhatsApp, preferensi komunikasi
- Tandai contact person utama (primary contact)
- Riwayat interaksi per contact person

**C. Manajemen Paket Layanan**
- Paket layanan yang dipesan pelanggan
- Tanggal mulai, tanggal berakhir kontrak
- Status layanan (aktif, suspended, terminated)

#### 8.2.3 User Actions

- Membuat pelanggan baru (manual atau import dari leads)
- Mengedit data pelanggan
- Menambah/mengedit contact person
- Mencatat log interaksi (catatan panggilan, kunjungan, email)
- Upload dokumen pelanggan
- Melihat history lengkap pelanggan
- Merge data pelanggan duplikat (khusus Admin)
- Export data pelanggan ke CSV/Excel

#### 8.2.4 Validasi

- Email pelanggan harus unik di sistem
- Nomor telepon tidak boleh duplikat
- Alamat wajib diisi minimal hingga level kelurahan
- Upload dokumen maksimum 10 MB per file, format: PDF, JPG, PNG
- Minimal satu contact person per pelanggan

#### 8.2.5 Integrasi Antar Modul

- Pipeline Penjualan: prospek terhubung ke record pelanggan
- Survey: form survei terhubung ke data lokasi pelanggan
- Work Order: WO terhubung ke pelanggan
- Helpdesk: tiket wajib terhubung ke record pelanggan
- Dokumen: semua dokumen terhubung ke profil pelanggan

---

### 8.3 Modul: Pipeline Penjualan

#### 8.3.1 Objective
Melacak dan mengelola seluruh tahapan siklus penjualan dari leads masuk hingga pelanggan aktif, memberikan visibilitas penuh atas peluang bisnis dan performa tim sales.

#### 8.3.2 Features

**A. Kanban Pipeline View**
- Tampilan board Kanban dengan kolom per stage: New Lead → Qualifying → Presales → Quoted → Confirmed → Subscribed
- Drag-and-drop kartu antar kolom (dengan validasi permission)
- Informasi ringkas per kartu: nama pelanggan, nilai deal, sales PIC, tanggal terakhir update

**B. List Pipeline View**
- Tampilan tabel dengan kolom yang dapat diatur
- Filter berdasarkan: sales PIC, stage, nilai deal, sumber lead, tanggal
- Sort berdasarkan: nilai deal, tanggal, prioritas

**C. Manajemen Peluang (Opportunity)**
- Detail peluang: nama, nilai estimasi, probabilitas, tanggal close target, sumber lead
- Catatan dan aktivitas per peluang
- Produk/paket yang ditawarkan
- Histori perubahan stage

**D. Sumber Lead (Lead Source)**
- Tracking sumber: website, referral, cold call, marketing campaign, walk-in, partner
- Laporan konversi per sumber lead

#### 8.3.3 User Actions

- Membuat lead/opportunity baru
- Memindahkan lead antar stage pipeline
- Mengisi catatan aktivitas (call, meeting, email follow-up)
- Menetapkan PIC sales
- Menambahkan paket layanan yang ditawarkan
- Menandai lead sebagai won/lost
- Mengisi alasan loss (jika lead hilang)

#### 8.3.4 Validasi

- Perpindahan stage tertentu memerlukan data pendukung (contoh: pindah ke Quoted memerlukan dokumen penawaran)
- Lead tidak dapat ditutup (won/lost) tanpa catatan alasan
- Nilai deal wajib diisi sebelum stage Quoted
- Tidak dapat maju ke stage berikutnya tanpa approval yang diperlukan

#### 8.3.5 Status Flow Pipeline

| Stage | Trigger Masuk | Aksi Berikutnya |
|-------|--------------|-----------------|
| New Lead | Form input manual / import / web form | Kualifikasi |
| Qualifying | Sales mulai proses kualifikasi | Qualified / Disqualified |
| Presales | Lolos kualifikasi, butuh kajian teknis | Pengajuan penawaran |
| Quoted | Penawaran selesai dan terkirim | Tunggu konfirmasi pelanggan |
| Confirmed | Pelanggan konfirmasi | Proses berlangganan |
| Subscribed | Kontrak ditandatangani | Proses ke survey & instalasi |
| Lost | Pelanggan menolak | Arsip |

#### 8.3.6 Integrasi Antar Modul

- Presales: stage Presales memicu pembuatan dokumen teknis di modul Presales
- Dokumen: stage Quoted memerlukan dokumen Surat Penawaran
- Survey: stage Confirmed memicu pembuatan Form Survey
- CRM: setiap opportunity terhubung ke record pelanggan

---

### 8.4 Modul: Presales Management

#### 8.4.1 Objective
Mendukung tim presales dalam menyiapkan kajian teknis, feasibility check lokasi, dan dokumen penawaran yang akurat sebelum disampaikan kepada calon pelanggan.

#### 8.4.2 Features

**A. Feasibility Assessment**
- Form feasibility check berdasarkan lokasi pelanggan
- Input jarak dari node/POP terdekat
- Cek ketersediaan infrastruktur (fiber, wireless, dll.)
- Status kelayakan: Feasible / Not Feasible / Conditional
- Catatan teknis dan rekomendasi

**B. Surat Penawaran (Quotation)**
- Template penawaran yang dapat dikustomisasi
- Generator otomatis berdasarkan paket layanan terpilih
- Komponen harga: setup fee, monthly fee, perangkat, instalasi
- Masa berlaku penawaran (expiry date)
- Status penawaran: Draft → Review → Approved → Sent → Accepted / Rejected

**C. Revisi Penawaran**
- Sistem versi untuk setiap revisi penawaran
- Perbandingan antar versi
- Catatan perubahan per revisi

**D. Presentasi & Proposal**
- Upload file presentasi / proposal teknis
- Link ke dokumen yang dapat dibagikan ke pelanggan

#### 8.4.3 User Actions

- Mengisi form feasibility assessment
- Membuat draft surat penawaran dari template
- Mengajukan penawaran ke manajer untuk review
- Merevisi penawaran berdasarkan feedback
- Mengirim penawaran (via email/unduh PDF)
- Mencatat respons pelanggan terhadap penawaran

#### 8.4.4 Validasi

- Penawaran wajib melalui approval Manajer Sales sebelum dikirim ke pelanggan
- Setiap penawaran wajib mencantumkan masa berlaku
- Penawaran expired tidak dapat dimodifikasi, harus dibuat revisi baru
- Harga dalam penawaran harus sesuai price list yang berlaku (dapat dikonfigurasikan)

#### 8.4.5 Integrasi Antar Modul

- Pipeline: status Presales di pipeline terhubung ke modul ini
- Approval: penawaran melewati workflow approval
- Dokumen: penawaran tersimpan di repositori dokumen pelanggan
- Notifikasi: notifikasi otomatis ke pelanggan saat penawaran dikirim

---

### 8.5 Modul: Marketing Campaign

#### 8.5.1 Objective
Mengelola kampanye pemasaran untuk menghasilkan leads baru dan mendukung upaya retensi pelanggan yang ada.

#### 8.5.2 Features

**A. Manajemen Kampanye**
- Membuat kampanye dengan detail: nama, tujuan, target audiens, periode, anggaran, kanal
- Kanal kampanye: email blast, WhatsApp broadcast, media sosial, event, referral
- Status kampanye: Draft → Active → Paused → Completed

**B. Target Audiens**
- Segmentasi berdasarkan: wilayah, jenis pelanggan, paket, status
- Import daftar kontak dari CSV
- Integrasi dengan data pelanggan existing

**C. Tracking & Hasil**
- Jumlah leads yang dihasilkan per kampanye
- Tingkat konversi per kampanye
- ROI kampanye (jika data biaya diisi)

**D. Template Konten**
- Library template email dan pesan WhatsApp
- Editor konten sederhana dengan variabel dinamis (nama pelanggan, dll.)

#### 8.5.3 User Actions

- Membuat kampanye baru
- Mendefinisikan target audiens
- Upload atau buat konten kampanye
- Meluncurkan kampanye
- Memantau progress dan hasil kampanye
- Menandai leads yang berasal dari kampanye tertentu

#### 8.5.4 Validasi

- Kampanye tidak dapat diaktifkan tanpa konten dan target audiens
- Kampanye yang sudah completed tidak dapat diubah
- Anggaran kampanye hanya bersifat informasional (tidak terintegrasi dengan sistem keuangan)

#### 8.5.5 Integrasi Antar Modul

- Pipeline: leads dari kampanye masuk ke pipeline penjualan dengan atribut sumber campaign
- Notifikasi: pengiriman pesan kampanye menggunakan modul notifikasi
- Reporting: laporan efektivitas kampanye tersedia di modul analytics

---

### 8.6 Modul: NOC & Partner Management

#### 8.6.1 Objective
Mengelola data mitra NOC instalasi

#### 8.6.2 Features

**A. Database Vendor**
- Profil Vendor: nama perusahaan, PIC, kontak, alamat, NPWP, nomor rekening
- Bidang kerja: instalasi fiber, wireless, perangkat, cabling, dll.
- Area cakupan wilayah per vendor
- Status vendor: Active / Inactive / Blacklisted
- Dokumen kontrak dan perjanjian dengan vendor

**B. Manajemen Kontrak vendor**
- Upload dan penyimpanan kontrak vendor
- Notifikasi jatuh tempo kontrak (H-30, H-7)
- Status kontrak: Active / Expiring Soon / Expired

#### 8.6.3 User Actions

- Mendaftarkan vendor baru
- Upload dokumen kontrak
- Menonaktifkan atau memblacklist vendor

#### 8.6.4 Validasi

- Vendor harus memiliki minimal 1 PIC dan 1 kontak aktif
- Dokumen kontrak wajib ada sebelum vendor dapat menerima work order

#### 8.6.5 Integrasi Antar Modul

- Work Order: WO dapat ditugaskan ke NOC/teknisi terdaftar
- Notifikasi: NOC/teknisi mendapat notifikasi saat menerima WO baru
- Dokumen: kontrak tersimpan di sistem dokumen

---

### 8.7 Modul: Manajemen Dokumen

#### 8.7.1 Objective
Menyediakan repositori terpusat untuk semua dokumen bisnis yang terhubung ke entitas tertentu (pelanggan, WO, dll.) dengan dukungan versioning dan akses terkontrol.

#### 8.7.2 Features

**A. Repositori Dokumen**
- Penyimpanan dokumen per entitas: Pelanggan, Work Order, Kampanye
- Kategori dokumen: Penawaran, Kontrak, BAST, Survei, Sales Confirmation, Identitas, Dokumen Teknis Lain-lain
- Metadata dokumen: nama file, tanggal upload, uploader, versi, status
- Pencarian dokumen berdasarkan nama, kategori, pelanggan, tanggal

**B. Versioning**
- Setiap upload baru pada dokumen yang sama membuat versi baru
- Riwayat versi dapat diakses dan dibandingkan
- Versi lama tetap tersimpan dan dapat diunduh

**C. Kontrol Akses Dokumen**
- Akses dokumen mengikuti permission role pengguna
- Dokumen sensitif dapat dibatasi ke role tertentu saja

**D. Template Dokumen**
- Library template: Surat Penawaran, BAST, Work Order, Form Berlangganan
- Template dapat dikustomisasi oleh Admin
- Generate dokumen otomatis dari template + data sistem

#### 8.7.3 User Actions

- Upload dokumen ke entitas terkait
- Download dokumen
- Preview dokumen (PDF, gambar)
- Membuat versi baru dari dokumen
- Generate dokumen dari template
- Menghapus dokumen (khusus Admin atau uploader)

#### 8.7.4 Validasi

- Ukuran file maksimum 25 MB per file
- Format yang didukung: PDF, DOCX, XLSX, JPG, PNG
- Penamaan file menggunakan konvensi yang telah ditentukan (format konfigurasi Admin)
- Dokumen dengan status Approved tidak dapat dihapus, hanya dapat dibuat versi baru

#### 8.7.5 Integrasi Antar Modul

- Presales: menyimpan surat penawaran
- Survey: menyimpan laporan survei dan foto lapangan
- Work Order: menyimpan dokumen penugasan
- BAST: menyimpan BAST yang sudah ditandatangani
- CRM Pelanggan: akses ke seluruh dokumen milik pelanggan

---

### 8.8 Modul: Workflow Approval

#### 8.8.1 Objective
Mengotomatiskan proses persetujuan berjenjang untuk dokumen-dokumen penting seperti surat penawaran, work order, BAST, dan dokumen lainnya yang memerlukan validasi internal.

#### 8.8.2 Features

**A. Konfigurasi Workflow**
- Admin dapat mendefinisikan workflow approval per jenis dokumen
- Mendukung approval serial (berurutan) dan parallel (bersamaan)
- Setiap step approval dapat dikonfigurasi: approver role, deadline, eskalasi jika tidak direspon

**B. Pengajuan & Notifikasi**
- Dokumen diajukan oleh pembuat ke approver pertama
- Notifikasi otomatis ke approver via email/WhatsApp
- Reminder otomatis jika belum direspon dalam waktu yang ditentukan

**C. Proses Approval**
- Approver dapat: Approve, Reject (dengan catatan), atau Request Revision
- Komentar/catatan wajib diisi saat Reject atau Request Revision
- Riwayat approval tercatat lengkap (siapa, kapan, keputusan apa, catatan)

**D. Eskalasi Otomatis**
- Jika tidak ada respons dalam batas waktu, notifikasi dikirim ke supervisor
- Opsi auto-approve jika dikonfigurasi demikian

#### 8.8.3 Contoh Approval Workflow: Surat Penawaran

```
[Presales/Sales buat Penawaran]
         │
         ▼
[Submit untuk Approval]
         │
         ▼
[Manajer Sales - Review] ──(Reject/Revisi)──► [Kembali ke Pembuat]
         │ (Approve)
         ▼
[Penawaran Status: APPROVED]
         │
         ▼
[Penawaran dapat dikirim ke Pelanggan]
```

#### 8.8.4 Validasi

- Dokumen tidak dapat diproses lebih lanjut sebelum approval selesai
- Approver tidak dapat menyetujui dokumen miliknya sendiri (conflict of interest)
- Histori approval tidak dapat diedit atau dihapus

#### 8.8.5 Jenis Dokumen yang Memerlukan Approval

| Dokumen | Approver Level 1 | Approver Level 2 |
|---------|-----------------|-----------------|
| Surat Penawaran | Manajer Sales | — |
| Work Order | Manajer Operasional | — |
| BAST | Manajer Operasional | — |
| Kontrak NOC | Manajer Operasional | Admin/Direktur |
| Diskon Penawaran > 20% | Manajer Sales | Direktur |

#### 8.8.6 Integrasi Antar Modul

- Presales: approval surat penawaran
- Work Order: approval WO sebelum dikirim ke teknisi
- BAST: approval sebelum layanan diaktifkan
- Notifikasi: pengiriman notifikasi approval otomatis

---

### 8.9 Modul: Survey Management

#### 8.9.1 Objective
Mengelola proses survei lapangan yang dilakukan oleh surveyor untuk menilai kelayakan lokasi pemasangan, kondisi infrastruktur, dan kebutuhan teknis instalasi.

#### 8.9.2 Features

**A. Penjadwalan Survei**
- Pembuatan jadwal survei dari order pelanggan yang sudah dikonfirmasi
- Penugasan surveyor ke jadwal survei
- Notifikasi ke surveyor dan pelanggan mengenai jadwal
- Rescheduling dengan catatan alasan

**B. Form Survei Digital**
- Form survei terstruktur yang dapat diisi dari browser (mobile-friendly)
- Bagian form: informasi lokasi, kondisi fisik bangunan, ketersediaan listrik, jarak ke infrastruktur, kondisi jalur kabel, foto lapangan
- Checklist penilaian per item
- Upload foto lapangan (min. 3 foto, maks. 10 foto)
- Koordinat GPS otomatis (dengan izin browser)
- Rekomendasi teknis: Feasible / Not Feasible / Conditional dengan catatan

**C. Review Hasil Survei**
- Review oleh Manajer Operasional
- Approval atau penolakan hasil survei
- Jika ditolak: permintaan survei ulang dengan catatan
- Laporan survei dapat di-export ke PDF

**D. Monitoring**
- Dashboard survei: scheduled, in-progress, completed, rescheduled
- Laporan produktivitas surveyor

#### 8.9.3 User Actions

**Manajer Operasional:**
- Membuat jadwal survei
- Menugaskan surveyor
- Me-review dan menyetujui/menolak hasil survei

**Surveyor:**
- Melihat jadwal survei yang ditugaskan
- Mengisi form survei digital
- Upload foto lapangan
- Submit hasil survei

#### 8.9.4 Validasi

- Survei hanya dapat dimulai oleh surveyor yang ditugaskan
- Form survei wajib memiliki minimal 3 foto lapangan
- Koordinat GPS wajib direkam saat submit
- Submit form survei hanya dapat dilakukan pada tanggal survei yang dijadwalkan (±1 hari toleransi)

#### 8.9.5 Integrasi Antar Modul

- Pipeline: survei dibuat setelah stage Confirmed
- CRM Pelanggan: data lokasi survei terhubung ke profil pelanggan
- Work Order: hasil survei OK memicu pembuatan Work Order
- Dokumen: laporan survei tersimpan di repositori dokumen pelanggan
- Notifikasi: notifikasi jadwal survei ke surveyor dan pelanggan

---

### 8.10 Modul: Work Order Management

#### 8.10.1 Objective
Mengelola penugasan pekerjaan instalasi kepada teknisi internal atau NOC eksternal secara terstruktur, dengan tracking progress dan dokumentasi yang lengkap.

#### 8.10.2 Features

**A. Pembuatan Work Order**
- WO dibuat otomatis setelah survei disetujui atau dapat dibuat manual
- Nomor WO otomatis dengan format standar (contoh: WO-2025-07-0001)
- Data WO: pelanggan, lokasi, deskripsi pekerjaan, paket layanan, material yang dibutuhkan, estimasi durasi, tanggal target selesai
- Prioritas WO: Normal, High, Urgent

**B. Penugasan**
- Pilih teknisi internal atau NOC
- Pilih teknisi spesifik dari NOC
- Konfirmasi penerimaan oleh teknisi/NOC
- Notifikasi otomatis saat WO ditugaskan

**C. Checklist Pekerjaan**
- Template checklist per jenis pekerjaan (instalasi fiber, wireless, dll.)
- Teknisi mengisi checklist saat melaksanakan pekerjaan
- Upload foto progress dan hasil pekerjaan

**D. Progress Tracking**
- Update status WO oleh teknisi secara real-time
- Catatan kendala/hambatan
- Eskalasi otomatis jika WO terlambat dari target

**E. Completion & Dokumentasi**
- Konfirmasi penyelesaian oleh teknisi
- Upload foto hasil akhir instalasi
- Pencatatan material yang digunakan
- Trigger pembuatan BAST setelah WO DONE

#### 8.10.3 User Actions

**Manajer Operasional:**
- Membuat dan menyetujui WO
- Menugaskan teknisi/NOC
- Memonitor progress WO
- Melakukan rescheduling atau eskalasi

**Teknisi / NOC:**
- Mengkonfirmasi penerimaan WO
- Mengisi checklist dan update status
- Upload foto progress
- Melaporkan WO selesai

#### 8.10.4 Validasi

- WO harus melalui approval Manajer Operasional sebelum dikirim ke teknisi
- Teknisi tidak dapat melaporkan WO selesai tanpa mengisi seluruh checklist wajib
- Upload minimal 2 foto hasil pekerjaan saat complete
- WO tidak dapat dibatalkan jika sudah berstatus IN_PROGRESS tanpa approval manajer

#### 8.10.5 Integrasi Antar Modul

- Survey: WO dibuat dari hasil survei yang disetujui
- NOC : WO ditugaskan ke NOC atau teknisi terdaftar
- BAST: WO DONE memicu pembuatan draft BAST
- Notifikasi: notifikasi otomatis di setiap perubahan status WO
- Dokumen: seluruh dokumen dan foto WO tersimpan di repositori

---

### 8.11 Modul: Instalasi & Deployment Tracking

#### 8.11.1 Objective
Memberikan visibilitas real-time atas seluruh proses instalasi yang sedang berjalan, memudahkan koordinasi antara manajer operasional, teknisi, dan tim helpdesk.

#### 8.11.2 Features

**A. Dashboard Instalasi**
- Peta (map view) lokasi instalasi aktif
- Status board seluruh WO instalasi yang sedang berjalan
- Filter berdasarkan: tanggal, area, teknisi, NOC, status

**B. Timeline Instalasi**
- Timeline per pelanggan: dari order hingga instalasi selesai
- Durasi aktual vs estimasi per tahapan
- Identifikasi bottleneck proses

**C. Manajemen Jadwal**
- Kalender jadwal instalasi per teknisi/NOC
- Deteksi konflik jadwal
- Kapasitas instalasi per hari/minggu

**D. Material & Inventori Catatan**
- Pencatatan material yang digunakan per instalasi (informasional)
- Komponen: jenis, jumlah, serial number perangkat utama

#### 8.11.3 User Actions

- Manajer Operasional: melihat seluruh peta instalasi, monitoring kapasitas
- Teknisi: update lokasi dan status secara berkala saat di lapangan
- Helpdesk: melihat status instalasi pelanggan untuk keperluan informasi

#### 8.11.4 Integrasi Antar Modul

- Work Order: data instalasi bersumber dari WO
- CRM Pelanggan: status instalasi tampil di profil pelanggan
- BAST: tracking hingga BAST selesai
- Notifikasi: update otomatis ke pelanggan saat instalasi dimulai dan selesai

---

### 8.12 Modul: Berita Acara Serah Terima (BAST)

#### 8.12.1 Objective
Membuat, mengelola, dan mengarsipkan dokumen BAST secara digital sebagai bukti formal bahwa instalasi layanan telah diselesaikan dan diterima oleh pelanggan.

#### 8.12.2 Features

**A. Pembuatan BAST**
- Draft BAST dibuat otomatis dari data WO yang sudah DONE
- Data BAST: nomor BAST, tanggal, data pelanggan, detail layanan, spesifikasi perangkat (serial number, IP, dll.), hasil pengujian, catatan, lampiran foto

**B. Review & Approval Internal**
- Review oleh Manajer Operasional
- Revisi jika diperlukan
- Approval internal sebelum diserahkan ke pelanggan

**C. Penandatanganan**
- Opsi tanda tangan digital (e-signature sederhana via sistem)
- Atau: unduh PDF BAST → cetak → scan → upload kembali
- Pelanggan menandatangani BAST sebagai bukti penerimaan
- Pihak perusahaan (manajer/teknisi) juga menandatangani

**D. Finalisasi**
- BAST COMPLETED menjadi trigger aktivasi layanan
- BAST disimpan permanen di repositori dokumen pelanggan

#### 8.12.3 User Actions

**Teknisi:**
- Membuat draft BAST setelah instalasi selesai
- Mengisi detail teknis (serial number, IP address, hasil test)
- Upload foto dokumentasi

**Manajer Operasional:**
- Review dan approve/reject BAST
- Memproses penandatanganan

**Admin/Helpdesk:**
- Melihat status BAST pelanggan

#### 8.12.4 Validasi

- BAST wajib mencantumkan serial number perangkat utama
- Foto dokumentasi minimal 2 (perangkat terpasang + kondisi umum)
- BAST tidak dapat difinalisasi tanpa tanda tangan kedua belah pihak
- Nomor BAST harus unik dan mengikuti format yang ditentukan

#### 8.12.5 Integrasi Antar Modul

- Work Order: WO DONE memicu pembuatan BAST
- Dokumen: BAST tersimpan di repositori pelanggan
- Aktivasi: BAST COMPLETED memicu proses aktivasi layanan
- Approval: BAST melewati workflow approval internal

---

### 8.13 Modul: Aktivasi Layanan

#### 8.13.1 Objective
Mengelola proses aktivasi layanan internet pelanggan setelah BAST selesai, memastikan layanan aktif sesuai spesifikasi yang disepakati dan tercatat dalam sistem.

#### 8.13.2 Features

**A. Checklist Aktivasi**
- Checklist teknis sebelum aktivasi: konfigurasi perangkat, IP assignment, test koneksi, bandwidth test
- Konfirmasi aktivasi oleh teknisi atau tim NOC
- Waktu aktivasi dicatat (timestamp)

**B. Pencatatan Layanan Aktif**
- Data layanan aktif: nomor pelanggan, paket, IP, perangkat, tanggal mulai, tanggal berakhir kontrak
- Status layanan: Active / Suspended / Terminated

**C. Notifikasi Aktivasi**
- Notifikasi ke pelanggan: layanan sudah aktif + informasi akun/akses
- Notifikasi ke tim sales dan helpdesk bahwa pelanggan sudah aktif

**D. Manajemen Kontrak**
- Tanggal mulai dan akhir kontrak
- Pengingat perpanjangan kontrak (H-60, H-30)

#### 8.13.3 User Actions

- Manajer Operasional / Admin: memproses aktivasi setelah BAST COMPLETED
- Teknisi: konfirmasi teknis (cek koneksi aktif)
- Helpdesk: melihat detail layanan pelanggan aktif

#### 8.13.4 Validasi

- Aktivasi hanya dapat dilakukan setelah BAST berstatus COMPLETED
- Checklist aktivasi harus 100% diisi sebelum layanan ditandai Active
- IP address yang diassign harus unik di sistem

#### 8.13.5 Integrasi Antar Modul

- BAST: aktivasi dipicu oleh BAST COMPLETED
- CRM Pelanggan: status pelanggan berubah menjadi Active
- Notifikasi: notifikasi aktivasi ke pelanggan dan tim internal
- Helpdesk: data layanan aktif tersedia sebagai referensi helpdesk

---

### 8.14 Modul: Helpdesk & Ticketing

#### 8.14.1 Objective
Menyediakan sistem penanganan permintaan layanan dan keluhan pelanggan yang terstruktur, terukur, dan memenuhi standar SLA yang telah ditetapkan.

#### 8.14.2 Features

**A. Pembuatan Tiket**
- Tiket dapat dibuat oleh: helpdesk agent (dari telepon/email pelanggan), atau self-service oleh pelanggan (jika tersedia portal)
- Data tiket: subjek, kategori, prioritas, pelanggan terkait, layanan terdampak, deskripsi masalah, lampiran
- Kategori tiket: Gangguan Jaringan, Konfigurasi, Permintaan Informasi, Keluhan, Permintaan Perubahan, Lainnya

**B. Manajemen Tiket**
- Penugasan tiket ke agent helpdesk
- Transfer tiket antar agent
- Merge tiket duplikat
- Linking tiket terkait
- Thread komentar internal dan balasan ke pelanggan

**C. Eskalasi**
- Eskalasi manual ke Manajer Helpdesk
- Eskalasi otomatis berdasarkan SLA breach
- Eskalasi ke tim teknis untuk gangguan yang memerlukan penanganan lapangan

**D. Knowledge Base**
- Artikel panduan dan FAQ yang dapat diakses oleh agent
- Solusi yang sering digunakan dapat disimpan sebagai template balasan

**E. Kepuasan Pelanggan**
- Survey kepuasan setelah tiket ditutup (1-5 bintang + komentar)
- Laporan CSAT per agent, per kategori, per periode

#### 8.14.3 User Actions

**Helpdesk Agent:**
- Membuat tiket baru
- Meng-update status tiket
- Membalas pelanggan
- Mengeskalasi tiket
- Menutup tiket

**Manajer Helpdesk:**
- Memonitor dashboard SLA
- Menerima tiket eskalasi
- Redistribusi tiket antar agent
- Review laporan kinerja helpdesk

#### 8.14.4 Validasi

- Tiket tidak dapat ditutup tanpa pengisian resolusi/catatan penyelesaian
- Kategori dan prioritas wajib diisi saat membuat tiket
- Tiket yang sudah CLOSED hanya dapat dibuka kembali (reopen) oleh Manajer atau Agent yang menutup

#### 8.14.5 Integrasi Antar Modul

- CRM Pelanggan: tiket terhubung ke data pelanggan, termasuk layanan aktif
- SLA Monitoring: setiap tiket dipantau SLA-nya secara otomatis
- Notifikasi: notifikasi ke agent saat tiket baru ditugaskan, notifikasi ke pelanggan saat ada update
- Work Order: tiket gangguan dapat memicu pembuatan WO baru (untuk penanganan lapangan)
- Audit Log: setiap aksi pada tiket tercatat

---

### 8.15 Modul: SLA Monitoring

#### 8.15.1 Objective
Memastikan seluruh tiket support ditangani dalam waktu yang telah ditetapkan sesuai kategori prioritas, dan memberikan peringatan dini jika ada risiko pelanggaran SLA.

#### 8.15.2 Definisi SLA Berdasarkan Prioritas

| Prioritas | Kriteria | Response Time | Resolution Time |
|-----------|----------|:------------:|:---------------:|
| `CRITICAL` | Gangguan total (layanan down) seluruh pelanggan | 15 menit | 4 jam |
| `HIGH` | Gangguan total satu pelanggan bisnis | 30 menit | 8 jam |
| `MEDIUM` | Penurunan performa signifikan | 2 jam | 24 jam |
| `LOW` | Pertanyaan, permintaan informasi | 4 jam | 72 jam |

#### 8.15.3 Features

**A. SLA Timer**
- Timer otomatis dimulai saat tiket dibuat
- Indikator visual: Hijau (aman), Kuning (50-80% waktu terpakai), Merah (>80% / breach)

**B. Notifikasi SLA**
- Peringatan ke agent saat 50% waktu SLA terpakai
- Eskalasi otomatis ke Manajer saat 80% waktu SLA terpakai
- Alert SLA breach ke Manajer Helpdesk dan Manajer Umum

**C. Dashboard SLA**
- Grafik SLA compliance rate harian/mingguan/bulanan
- Daftar tiket yang sedang mendekati atau sudah breach SLA
- Breakdown SLA compliance per agent, per kategori, per prioritas

**D. SLA Report**
- Laporan SLA per periode
- Identifikasi pola kategori yang sering breach SLA
- Laporan untuk bahan evaluasi operasional helpdesk

#### 8.15.4 Validasi

- Waktu SLA hanya berjalan pada jam kerja yang dikonfigurasi (dapat dikonfigurasi oleh Admin: jam 08:00-17:00, Senin-Jumat)
- Untuk tiket CRITICAL, SLA berjalan 24/7
- Waktu pause SLA saat status `PENDING_CUSTOMER`

#### 8.15.5 Integrasi Antar Modul

- Helpdesk: setiap tiket memiliki SLA timer
- Notifikasi: peringatan SLA via email/WhatsApp
- Reporting: laporan SLA compliance di modul analytics

---

### 8.16 Modul: Notifikasi

#### 8.16.1 Objective
Memastikan setiap pemangku kepentingan mendapatkan informasi yang relevan secara tepat waktu melalui kanal yang sesuai, tanpa harus memantau sistem secara aktif.

#### 8.16.2 Features

**A. Kanal Notifikasi**
- **In-App Notification:** Notifikasi langsung di dalam aplikasi (icon lonceng, badge)
- **Email:** Notifikasi formal via email dengan template HTML
- **WhatsApp:** Notifikasi singkat via WhatsApp Business API (opsional, konfigurasi terpisah)

**B. Jenis Notifikasi Otomatis**

| Event | Penerima | Kanal |
|-------|----------|-------|
| Lead baru masuk | Manajer Sales, Sales PIC | In-App, Email |
| Penawaran disetujui | Sales, Presales | In-App, Email |
| Penawaran dikirim ke pelanggan | Pelanggan | Email, WhatsApp |
| Jadwal survei dikonfirmasi | Surveyor, Pelanggan | Email, WhatsApp |
| Work Order ditugaskan | Teknisi/NOC | In-App, Email, WhatsApp |
| WO selesai | Manajer Operasional | In-App |
| BAST perlu ditandatangani | Pelanggan | Email, WhatsApp |
| Layanan diaktifkan | Pelanggan, Sales | Email, WhatsApp |
| Tiket baru | Agent Helpdesk | In-App, Email |
| SLA warning (50%) | Agent terkait | In-App |
| SLA breach alert | Manajer Helpdesk | In-App, Email |
| Kontrak NOC hampir expire | Manajer Operasional, Admin | In-App, Email |
| Approval pending | Approver | In-App, Email |

**C. Manajemen Preferensi Notifikasi**
- Setiap pengguna dapat mengatur preferensi kanal notifikasi (kecuali notifikasi kritis)
- Admin dapat mengatur notifikasi global

**D. Log Notifikasi**
- Riwayat seluruh notifikasi yang terkirim
- Status pengiriman: Sent / Delivered / Failed
- Retry otomatis jika pengiriman gagal

#### 8.16.3 Integrasi Antar Modul

- Terintegrasi dengan semua modul yang memiliki event pemicu
- Email: SMTP atau layanan email transaksional (SendGrid, Mailgun, dll.)

---

### 8.17 Modul: Audit Log

#### 8.17.1 Objective
Merekam setiap aksi yang dilakukan oleh pengguna di dalam sistem untuk keperluan akuntabilitas, keamanan, dan audit internal.

#### 8.17.2 Features

**A. Pencatatan Otomatis**
- Setiap aksi CRUD (Create, Read, Update, Delete) dicatat otomatis
- Setiap perubahan status entitas dicatat
- Setiap login/logout dicatat
- Setiap akses ke dokumen sensitif dicatat

**B. Data yang Dicatat per Log Entry**
- Timestamp (tanggal dan waktu aksi)
- User yang melakukan aksi (ID, nama, role)
- Jenis aksi (CREATE, UPDATE, DELETE, LOGIN, LOGOUT, APPROVE, REJECT, dll.)
- Entitas yang terpengaruh (jenis entitas + ID)
- Nilai sebelum dan sesudah perubahan (diff)
- IP address dan browser/device

**C. Pencarian & Filter Log**
- Filter berdasarkan: user, jenis aksi, entitas, rentang tanggal
- Ekspor log ke CSV/Excel untuk audit eksternal

**D. Retensi Data**
- Log disimpan selama minimum 2 tahun
- Tidak dapat dihapus oleh siapapun kecuali proses sistem otomatis setelah periode retensi

#### 8.17.3 Integrasi Antar Modul

- Terintegrasi dengan seluruh modul secara transparan (middleware level)
- Tersedia di panel Admin dan Super Admin

---

### 8.18 Modul: User Role & Permission Management

#### 8.18.1 Objective
Mengelola akun pengguna, role, dan hak akses secara terpusat untuk memastikan setiap pengguna hanya dapat mengakses fitur dan data yang sesuai dengan tanggung jawabnya.

#### 8.18.2 Features

**A. Manajemen Pengguna**
- Membuat, mengedit, menonaktifkan akun pengguna
- Assign role ke pengguna (single atau multiple role)
- Reset password
- Melihat session aktif pengguna

**B. Manajemen Role**
- Mendefinisikan role dan permission per role
- Permission didefinisikan per modul dan per aksi (CRUD + Approve)
- Role hierarki (pewarisan permission)

**C. Keamanan Akun**
- Kebijakan password: minimum panjang, kompleksitas, masa berlaku
- Two-Factor Authentication (2FA) opsional
- Blokir akun setelah N kali login gagal
- Session timeout yang dapat dikonfigurasi

**D. Manajemen Pengguna NOC**
- Akun NOC (role NOC) dibuat oleh Admin
- NOC hanya melihat WO yang ditugaskan ke mereka
- Akses NOC dibatasi sesuai permission matrix

#### 8.18.3 Validasi

- Satu email hanya dapat digunakan untuk satu akun
- Minimal 1 Super Admin aktif di sistem setiap saat
- Password minimal 8 karakter, kombinasi huruf dan angka
- Role SUPER_ADMIN hanya dapat dibuat/diedit oleh Super Admin lain

---

### 8.19 Modul: Reporting & Analytics

#### 8.19.1 Objective
Menyediakan laporan bisnis yang komprehensif dan visualisasi data untuk mendukung pengambilan keputusan manajemen berdasarkan data aktual.

#### 8.19.2 Features

**A. Laporan Sales & Pipeline**
- Laporan pipeline per periode: jumlah leads, konversi per stage, nilai deal
- Performa sales per individu vs target
- Laporan sumber lead dan efektivitasnya
- Win/loss analysis

**B. Laporan Operasional**
- Laporan work order: jumlah, status, durasi penyelesaian
- Performa teknisi dan NOC
- Waktu rata-rata proses per tahapan (survei, instalasi, aktivasi)

**C. Laporan Helpdesk**
- Laporan tiket: jumlah per kategori, per prioritas, per status
- SLA compliance rate
- CSAT score per agent dan keseluruhan
- Tren tiket harian/mingguan/bulanan

**D. Laporan Pelanggan**
- Total pelanggan aktif, pertumbuhan per periode
- Churn rate
- Distribusi paket layanan

**E. Export & Scheduling**
- Export laporan ke PDF, Excel, CSV
- Jadwalkan laporan otomatis (harian, mingguan, bulanan) dikirim via email

#### 8.19.3 Filter & Dimensi Laporan

Setiap laporan dapat difilter berdasarkan:
- Rentang tanggal (preset: hari ini, minggu ini, bulan ini, kuartal, custom)
- Area/wilayah
- Tim/divisi
- Individu (sales, teknisi, agent)
- Paket layanan

---

## 9. Non-Functional Requirements

### 9.1 Performa

| Parameter | Target |
|-----------|--------|
| Waktu respons halaman (page load) | ≤ 3 detik (jaringan normal) |
| Waktu respons API | ≤ 500ms untuk 95% request |
| Concurrent users | Mendukung min. 100 concurrent users |
| Uptime sistem | ≥ 99.5% (maintenance terjadwal dikecualikan) |
| Waktu upload dokumen (25MB) | ≤ 30 detik |

### 9.2 Keamanan

- Autentikasi menggunakan JWT (JSON Web Token) dengan refresh token
- Role-Based Access Control (RBAC) enforced di level API dan UI
- Komunikasi HTTPS/TLS 1.2+ untuk semua request
- Password di-hash menggunakan bcrypt (min. 10 rounds)
- Input validation dan sanitasi untuk mencegah SQL injection dan XSS
- Rate limiting pada endpoint autentikasi
- CORS policy yang ketat
- File upload scan (validasi MIME type, ukuran, ekstensi)
- Audit log untuk seluruh aksi pengguna

### 9.3 Skalabilitas

- Arsitektur yang mendukung horizontal scaling (containerized)
- Database dirancang untuk mendukung pertumbuhan data hingga 5 tahun ke depan

### 9.4 Usabilitas

- Antarmuka responsif: kompatibel dengan desktop (min. 1280px) dan tablet (min. 768px)
- Mendukung browser: Chrome 90+, Firefox 88+, Edge 90+, Safari 14+
- Waktu onboarding pengguna baru: dapat menggunakan fitur utama dalam 2 jam pelatihan
- Panduan in-app (tooltip, help text) tersedia di setiap form penting

### 9.5 Ketersediaan & Pemulihan

- Backup database otomatis harian
- Recovery Point Objective (RPO): maksimal 24 jam
- Recovery Time Objective (RTO): maksimal 4 jam
- Log aplikasi harus tersedia untuk debugging minimal 90 hari

### 9.6 Compliance & Data

- Data pelanggan disimpan sesuai ketentuan privasi yang berlaku
- Tidak ada data pelanggan yang dikirim ke pihak ketiga tanpa otorisasi
- Dokumen yang telah diapprove tidak dapat dihapus (hanya diarsipkan)

---

## 10. Struktur Data Utama (Database Entities)

### 10.1 Entity: Customer (Pelanggan)

| Field | Tipe | Keterangan |
|-------|------|-----------|
| `id` | UUID | Primary key |
| `customer_number` | VARCHAR(20) | Nomor pelanggan unik (auto-generate) |
| `customer_type` | ENUM | B2B / B2C |
| `company_name` | VARCHAR(200) | Nama perusahaan (untuk B2B) |
| `individual_name` | VARCHAR(200) | Nama individu (untuk B2C) |
| `npwp` | VARCHAR(30) | NPWP (untuk B2B) |
| `ktp_number` | VARCHAR(20) | Nomor KTP (untuk B2C) |
| `email` | VARCHAR(150) | Email utama (unique) |
| `phone` | VARCHAR(20) | Nomor telepon utama |
| `address` | TEXT | Alamat lengkap |
| `province` | VARCHAR(100) | Provinsi |
| `city` | VARCHAR(100) | Kabupaten/Kota |
| `district` | VARCHAR(100) | Kecamatan |
| `village` | VARCHAR(100) | Kelurahan |
| `postal_code` | VARCHAR(10) | Kode pos |
| `latitude` | DECIMAL(10,8) | Koordinat GPS |
| `longitude` | DECIMAL(11,8) | Koordinat GPS |
| `status` | ENUM | PROSPECT / ACTIVE / SUSPENDED / CHURN |
| `source` | VARCHAR(100) | Sumber data pelanggan |
| `assigned_sales_id` | UUID | FK → User (sales PIC) |
| `created_by` | UUID | FK → User |
| `created_at` | TIMESTAMP | Waktu pembuatan |
| `updated_at` | TIMESTAMP | Waktu update terakhir |

### 10.2 Entity: ContactPerson (Kontak)

| Field | Tipe | Keterangan |
|-------|------|-----------|
| `id` | UUID | Primary key |
| `customer_id` | UUID | FK → Customer |
| `name` | VARCHAR(200) | Nama lengkap |
| `position` | VARCHAR(100) | Jabatan |
| `email` | VARCHAR(150) | Email kontak |
| `phone` | VARCHAR(20) | Telepon kontak |
| `whatsapp` | VARCHAR(20) | Nomor WhatsApp |
| `is_primary` | BOOLEAN | Apakah kontak utama |
| `preferred_channel` | ENUM | EMAIL / WHATSAPP / PHONE |
| `notes` | TEXT | Catatan tambahan |
| `created_at` | TIMESTAMP | |
| `updated_at` | TIMESTAMP | |

### 10.3 Entity: ServicePackage (Paket Layanan)

| Field | Tipe | Keterangan |
|-------|------|-----------|
| `id` | UUID | Primary key |
| `package_code` | VARCHAR(20) | Kode paket unik |
| `name` | VARCHAR(200) | Nama paket |
| `type` | ENUM | FIBER / WIRELESS / DEDICATED / SHARED |
| `bandwidth_down` | INT | Kecepatan download (Mbps) |
| `bandwidth_up` | INT | Kecepatan upload (Mbps) |
| `monthly_fee` | DECIMAL(15,2) | Biaya bulanan |
| `setup_fee` | DECIMAL(15,2) | Biaya pemasangan |
| `contract_period_months` | INT | Periode kontrak minimal (bulan) |
| `sla_uptime` | DECIMAL(5,2) | SLA uptime (%) |
| `description` | TEXT | Deskripsi paket |
| `is_active` | BOOLEAN | Status aktif paket |
| `created_at` | TIMESTAMP | |
| `updated_at` | TIMESTAMP | |

### 10.4 Entity: Opportunity (Peluang Penjualan)

| Field | Tipe | Keterangan |
|-------|------|-----------|
| `id` | UUID | Primary key |
| `opportunity_number` | VARCHAR(20) | Nomor opportunity unik |
| `customer_id` | UUID | FK → Customer |
| `title` | VARCHAR(200) | Judul opportunity |
| `stage` | ENUM | NEW / QUALIFYING / PRESALES / QUOTED / CONFIRMED / SUBSCRIBED / LOST |
| `package_id` | UUID | FK → ServicePackage |
| `estimated_value` | DECIMAL(15,2) | Estimasi nilai deal |
| `probability` | INT | Probabilitas menang (%) |
| `close_date_target` | DATE | Target tanggal close |
| `source` | VARCHAR(100) | Sumber lead |
| `campaign_id` | UUID | FK → Campaign (nullable) |
| `sales_id` | UUID | FK → User (PIC sales) |
| `loss_reason` | TEXT | Alasan gagal (jika LOST) |
| `notes` | TEXT | Catatan |
| `created_at` | TIMESTAMP | |
| `updated_at` | TIMESTAMP | |

### 10.5 Entity: Quotation (Surat Penawaran)

| Field | Tipe | Keterangan |
|-------|------|-----------|
| `id` | UUID | Primary key |
| `quotation_number` | VARCHAR(20) | Nomor penawaran (auto) |
| `opportunity_id` | UUID | FK → Opportunity |
| `customer_id` | UUID | FK → Customer |
| `version` | INT | Versi penawaran |
| `status` | ENUM | DRAFT / PENDING_APPROVAL / APPROVED / SENT / ACCEPTED / REJECTED / EXPIRED |
| `package_id` | UUID | FK → ServicePackage |
| `monthly_fee` | DECIMAL(15,2) | Harga bulanan dalam penawaran |
| `setup_fee` | DECIMAL(15,2) | Biaya setup dalam penawaran |
| `discount_percent` | DECIMAL(5,2) | Diskon (%) |
| `valid_until` | DATE | Masa berlaku penawaran |
| `terms_notes` | TEXT | Syarat dan ketentuan |
| `document_id` | UUID | FK → Document (file PDF penawaran) |
| `created_by` | UUID | FK → User |
| `approved_by` | UUID | FK → User (approver) |
| `approved_at` | TIMESTAMP | |
| `sent_at` | TIMESTAMP | |
| `created_at` | TIMESTAMP | |
| `updated_at` | TIMESTAMP | |

### 10.6 Entity: SurveyForm (Form Survei)

| Field | Tipe | Keterangan |
|-------|------|-----------|
| `id` | UUID | Primary key |
| `survey_number` | VARCHAR(20) | Nomor survei unik |
| `opportunity_id` | UUID | FK → Opportunity |
| `customer_id` | UUID | FK → Customer |
| `surveyor_id` | UUID | FK → User (surveyor) |
| `scheduled_date` | DATE | Tanggal rencana survei |
| `actual_date` | DATE | Tanggal survei aktual |
| `status` | ENUM | SCHEDULED / IN_PROGRESS / SUBMITTED / APPROVED / REJECTED / RESCHEDULED |
| `location_address` | TEXT | Alamat lokasi survei |
| `latitude` | DECIMAL(10,8) | Koordinat GPS lokasi |
| `longitude` | DECIMAL(11,8) | Koordinat GPS lokasi |
| `building_type` | VARCHAR(100) | Jenis bangunan |
| `floor_level` | INT | Lantai |
| `distance_to_pop` | DECIMAL(10,2) | Jarak ke POP (meter) |
| `power_availability` | BOOLEAN | Ketersediaan listrik |
| `cable_route_notes` | TEXT | Catatan jalur kabel |
| `feasibility` | ENUM | FEASIBLE / NOT_FEASIBLE / CONDITIONAL |
| `technical_notes` | TEXT | Catatan teknis surveyor |
| `reviewer_notes` | TEXT | Catatan reviewer |
| `reviewed_by` | UUID | FK → User |
| `reviewed_at` | TIMESTAMP | |
| `created_at` | TIMESTAMP | |
| `updated_at` | TIMESTAMP | |

### 10.7 Entity: WorkOrder

| Field | Tipe | Keterangan |
|-------|------|-----------|
| `id` | UUID | Primary key |
| `wo_number` | VARCHAR(20) | Nomor WO unik (format: WO-YYYY-MM-NNNN) |
| `opportunity_id` | UUID | FK → Opportunity |
| `customer_id` | UUID | FK → Customer |
| `survey_id` | UUID | FK → SurveyForm |
| `type` | ENUM | INSTALLATION / MAINTENANCE / UPGRADE / RELOCATION |
| `status` | ENUM | DRAFT / ASSIGNED / IN_PROGRESS / BLOCKED / RESCHEDULED / DONE / CANCELLED |
| `priority` | ENUM | NORMAL / HIGH / URGENT |
| `package_id` | UUID | FK → ServicePackage |
| `assigned_to_type` | ENUM | INTERNAL / NOC |
| `assigned_user_id` | UUID | FK → User (teknisi internal, nullable) |
| `assigned_NOC_id` | UUID | FK → NOC (nullable) |
| `assigned_technician_id` | UUID | FK → NOCTechnician (nullable) |
| `scheduled_date` | DATE | Tanggal rencana |
| `actual_start` | TIMESTAMP | Waktu mulai aktual |
| `actual_end` | TIMESTAMP | Waktu selesai aktual |
| `location_address` | TEXT | Alamat instalasi |
| `work_description` | TEXT | Deskripsi pekerjaan |
| `completion_notes` | TEXT | Catatan penyelesaian |
| `blocked_reason` | TEXT | Alasan blocked |
| `approved_by` | UUID | FK → User |
| `approved_at` | TIMESTAMP | |
| `created_by` | UUID | FK → User |
| `created_at` | TIMESTAMP | |
| `updated_at` | TIMESTAMP | |

### 10.8 Entity: BAST (Berita Acara Serah Terima)

| Field | Tipe | Keterangan |
|-------|------|-----------|
| `id` | UUID | Primary key |
| `bast_number` | VARCHAR(20) | Nomor BAST unik |
| `work_order_id` | UUID | FK → WorkOrder |
| `customer_id` | UUID | FK → Customer |
| `status` | ENUM | DRAFT / PENDING_REVIEW / REVISION / APPROVED / SIGNED / COMPLETED |
| `installation_date` | DATE | Tanggal instalasi |
| `service_start_date` | DATE | Tanggal mulai layanan |
| `package_id` | UUID | FK → ServicePackage |
| `device_brand` | VARCHAR(100) | Merk perangkat |
| `device_model` | VARCHAR(100) | Model perangkat |
| `device_serial` | VARCHAR(100) | Serial number perangkat |
| `ip_address` | VARCHAR(50) | IP address yang diassign |
| `test_result_notes` | TEXT | Catatan hasil pengujian |
| `speed_test_down` | DECIMAL(10,2) | Hasil speed test download (Mbps) |
| `speed_test_up` | DECIMAL(10,2) | Hasil speed test upload (Mbps) |
| `customer_signature_at` | TIMESTAMP | Waktu tanda tangan pelanggan |
| `company_signature_by` | UUID | FK → User |
| `company_signature_at` | TIMESTAMP | Waktu tanda tangan perusahaan |
| `approved_by` | UUID | FK → User |
| `approved_at` | TIMESTAMP | |
| `document_id` | UUID | FK → Document (PDF BAST final) |
| `created_by` | UUID | FK → User |
| `created_at` | TIMESTAMP | |
| `updated_at` | TIMESTAMP | |

### 10.9 Entity: Ticket (Tiket Support)

| Field | Tipe | Keterangan |
|-------|------|-----------|
| `id` | UUID | Primary key |
| `ticket_number` | VARCHAR(20) | Nomor tiket unik (format: TKT-YYYY-NNNNNN) |
| `customer_id` | UUID | FK → Customer |
| `service_subscription_id` | UUID | FK → ServiceSubscription |
| `subject` | VARCHAR(300) | Subjek tiket |
| `category` | ENUM | NETWORK_OUTAGE / CONFIGURATION / INFORMATION / COMPLAINT / CHANGE_REQUEST / OTHER |
| `priority` | ENUM | CRITICAL / HIGH / MEDIUM / LOW |
| `status` | ENUM | OPEN / IN_PROGRESS / PENDING_CUSTOMER / ESCALATED / RESOLVED / CLOSED / REOPENED |
| `description` | TEXT | Deskripsi masalah |
| `channel` | ENUM | PHONE / EMAIL / WHATSAPP / SYSTEM / PORTAL |
| `assigned_agent_id` | UUID | FK → User |
| `escalated_to_id` | UUID | FK → User (nullable) |
| `escalated_at` | TIMESTAMP | |
| `sla_response_deadline` | TIMESTAMP | Deadline response SLA |
| `sla_resolve_deadline` | TIMESTAMP | Deadline resolusi SLA |
| `first_response_at` | TIMESTAMP | Waktu respons pertama |
| `resolved_at` | TIMESTAMP | Waktu penyelesaian |
| `closed_at` | TIMESTAMP | Waktu penutupan |
| `resolution_notes` | TEXT | Catatan penyelesaian |
| `csat_score` | INT | Nilai kepuasan (1-5, nullable) |
| `csat_comment` | TEXT | Komentar kepuasan |
| `related_wo_id` | UUID | FK → WorkOrder (nullable) |
| `created_by` | UUID | FK → User |
| `created_at` | TIMESTAMP | |
| `updated_at` | TIMESTAMP | |

### 10.10 Entity: Vendor

| Field | Tipe | Keterangan |
|-------|------|-----------|
| `id` | UUID | Primary key |
| `vendor_code` | VARCHAR(20) | Kode vendor unik |
| `company_name` | VARCHAR(200) | Nama perusahaan vendor |
| `pic_name` | VARCHAR(200) | Nama PIC vendor |
| `email` | VARCHAR(150) | Email PIC |
| `phone` | VARCHAR(20) | Telepon PIC |
| `address` | TEXT | Alamat kantor |
| `npwp` | VARCHAR(30) | NPWP Vendor |
| `service_types` | JSON | Jenis layanan yang disediakan |
| `coverage_areas` | JSON | Wilayah cakupan |
| `status` | ENUM | ACTIVE / INACTIVE / BLACKLISTED |
| `contract_start` | DATE | Tanggal mulai kontrak |
| `contract_end` | DATE | Tanggal akhir kontrak |
| `performance_score` | DECIMAL(3,1) | Skor performa (0-5) |
| `created_by` | UUID | FK → User |
| `created_at` | TIMESTAMP | |
| `updated_at` | TIMESTAMP | |

### 10.11 Entity: Document

| Field | Tipe | Keterangan |
|-------|------|-----------|
| `id` | UUID | Primary key |
| `document_name` | VARCHAR(300) | Nama dokumen |
| `category` | ENUM | QUOTATION / CONTRACT / BAST / SURVEY / IDENTITY / NOC_CONTRACT / OTHER |
| `entity_type` | VARCHAR(50) | Jenis entitas terkait (Customer, WorkOrder, dll.) |
| `entity_id` | UUID | ID entitas terkait |
| `file_path` | VARCHAR(500) | Path file di storage |
| `file_size` | INT | Ukuran file (bytes) |
| `mime_type` | VARCHAR(100) | MIME type file |
| `version` | INT | Versi dokumen |
| `parent_document_id` | UUID | FK → Document (untuk versioning) |
| `status` | ENUM | DRAFT / ACTIVE / ARCHIVED |
| `uploaded_by` | UUID | FK → User |
| `uploaded_at` | TIMESTAMP | |
| `created_at` | TIMESTAMP | |

---

## 11. API & Module Architecture Overview

### 11.1 Arsitektur Sistem

```
┌──────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                          │
│              Web Browser (React / Vue SPA)                   │
└──────────────────────────┬───────────────────────────────────┘
                           │ HTTPS / REST API
┌──────────────────────────▼───────────────────────────────────┐
│                       API GATEWAY                            │
│          (Rate Limiting, Auth Middleware, Logging)           │
└──────────────────────────┬───────────────────────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────────┐
│                   APPLICATION LAYER                          │
│                                                              │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐   │
│  │ Auth Service│ │ CRM Service │ │  Pipeline Service   │   │
│  └─────────────┘ └─────────────┘ └─────────────────────┘   │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐   │
│  │Survey Svc.  │ │  WO Service │ │    BAST Service     │   │
│  └─────────────┘ └─────────────┘ └─────────────────────┘   │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐   │
│  │Ticket Svc.  │ │  SLA Svc.  │ │ Notification Svc.   │   │
│  └─────────────┘ └─────────────┘ └─────────────────────┘   │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐   │
│  │Document Svc.│ │Approval Svc.│ │  Reporting Svc.     │   │
│  └─────────────┘ └─────────────┘ └─────────────────────┘   │
└──────────────────────────┬───────────────────────────────────┘
                           │
           ┌───────────────┼──────────────┐
           │               │              │
┌──────────▼──────┐ ┌──────▼──────┐ ┌────▼────────────┐
│  Primary DB     │ │  File       │ │  Cache /        │
│  (PostgreSQL)   │ │  Storage    │ │  Queue          │
│                 │ │  (S3/MinIO) │ │  (Redis)        │
└─────────────────┘ └─────────────┘ └─────────────────┘
           │
┌──────────▼───────────────┐
│  External Services       │
│  - Email (SMTP/SendGrid) │        │
│  - Maps API              │
└──────────────────────────┘
```

### 11.2 Konvensi REST API

**Base URL:** `https://api.{domain}/v1`

**Format Response Standar:**
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "per_page": 20,
    "total": 150,
    "total_pages": 8
  },
  "message": "OK"
}
```

**Format Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Data tidak valid",
    "details": [
      { "field": "email", "message": "Format email tidak valid" }
    ]
  }
}
```

### 11.3 Endpoint Utama per Modul

| Modul | Prefix Endpoint |
|-------|----------------|
| Autentikasi | `/v1/auth` |
| Pelanggan | `/v1/customers` |
| Contact Person | `/v1/customers/{id}/contacts` |
| Opportunity | `/v1/opportunities` |
| Quotation | `/v1/quotations` |
| Survey | `/v1/surveys` |
| Work Order | `/v1/work-orders` |
| BAST | `/v1/bast` |
| Aktivasi | `/v1/service-activations` |
| Tiket | `/v1/tickets` |
| NOC | `/v1/NOCs` |
| Kampanye | `/v1/campaigns` |
| Dokumen | `/v1/documents` |
| Notifikasi | `/v1/notifications` |
| Laporan | `/v1/reports` |
| Pengguna | `/v1/users` |
| Roles | `/v1/roles` |
| Audit Log | `/v1/audit-logs` |

### 11.4 Autentikasi

- Menggunakan JWT Bearer Token pada setiap request
- Header: `Authorization: Bearer {access_token}`
- Access token berlaku selama 1 jam
- Refresh token berlaku selama 7 hari
- Endpoint refresh: `POST /v1/auth/refresh`

---

## 12. UI Pages / Modules

### 12.1 Daftar Halaman Aplikasi

| # | Halaman / Module | URL Pattern | Role Akses |
|---|-----------------|-------------|-----------|
| 1 | Login | `/login` | Public |
| 2 | Dashboard Utama | `/dashboard` | All roles |
| 3 | Daftar Pelanggan | `/customers` | All roles |
| 4 | Detail Pelanggan | `/customers/{id}` | All roles |
| 5 | Tambah/Edit Pelanggan | `/customers/create`, `/customers/{id}/edit` | Admin, Sales, MGR Sales |
| 6 | Pipeline | `/pipeline` | Sales, MGR Sales, Presales |
| 7 | Detail Opportunity | `/opportunities/{id}` | Sales, MGR Sales, Presales |
| 8 | Buat Penawaran | `/quotations/create` | Presales, Sales |
| 9 | Detail Penawaran | `/quotations/{id}` | All roles |
| 10 | Manajemen Kampanye | `/campaigns` | Marketing, Admin |
| 11 | Detail Kampanye | `/campaigns/{id}` | Marketing, Admin |
| 12 | Daftar Vendor | `/vendor` | Admin, MGR Ops |
| 13 | Detail Vendor | `/vendor/{id}` | Admin, MGR Ops |
| 14 | Jadwal Survei | `/surveys` | Surveyor, MGR Ops |
| 15 | Form Survei | `/surveys/{id}/fill` | Surveyor |
| 16 | Detail Survei | `/surveys/{id}` | MGR Ops, Surveyor |
| 17 | Daftar Work Order | `/work-orders` | MGR Ops, Teknisi, NOC |
| 18 | Detail Work Order | `/work-orders/{id}` | MGR Ops, Teknisi, NOC |
| 19 | Tracking Instalasi | `/installations` | MGR Ops, Teknisi, Admin |
| 20 | Buat/Edit BAST | `/bast/create`, `/bast/{id}/edit` | Teknisi, MGR Ops |
| 21 | Detail BAST | `/bast/{id}` | All roles |
| 22 | Aktivasi Layanan | `/activations` | Admin, MGR Ops |
| 23 | Daftar Tiket | `/tickets` | Helpdesk, MGR Helpdesk |
| 24 | Detail Tiket | `/tickets/{id}` | Helpdesk, MGR Helpdesk |
| 25 | Buat Tiket | `/tickets/create` | Helpdesk |
| 26 | Dashboard SLA | `/sla-dashboard` | MGR Helpdesk |
| 27 | Dokumen | `/documents` | All roles |
| 28 | Persetujuan Pending | `/approvals` | Approver roles |
| 29 | Notifikasi | `/notifications` | All roles |
| 30 | Laporan & Analytics | `/reports` | Sesuai role |
| 31 | Audit Log | `/audit-logs` | Super Admin, Admin |
| 32 | Manajemen Pengguna | `/users` | Super Admin, Admin |
| 33 | Pengaturan Role | `/roles` | Super Admin |
| 34 | Pengaturan Sistem | `/settings` | Super Admin, Admin |
| 35 | Profil Pengguna | `/profile` | All roles |

### 12.2 Komponen UI Global

- **Top Navigation Bar:** Logo, menu utama, notifikasi (badge), profil pengguna
- **Sidebar Navigation:** Menu sesuai role, collapse/expand, active state
- **Breadcrumb:** Navigasi hierarki halaman
- **Search Global:** Pencarian lintas modul (pelanggan, tiket, WO, dll.)
- **Notification Drawer:** Panel notifikasi in-app
- **Confirmation Modal:** Konfirmasi aksi penting (hapus, approve, dll.)
- **File Upload Component:** Drag-and-drop + click to browse, progress bar, preview
- **Status Badge:** Badge warna per status entitas
- **Timeline Component:** Riwayat aktivitas per entitas
- **Data Table:** Sortable, filterable, paginated, dengan bulk action

---

## 13. Contoh Alur Lengkap

### 13.1 Alur: Sales ke Instalasi (End-to-End)

**Skenario:** Perusahaan B2B tertarik berlangganan layanan internet dedicated 100 Mbps.

```
LANGKAH 1: Lead Masuk
─────────────────────
• Marketing menerima inquiry dari website
• Marketing membuat record Customer baru + Opportunity di sistem
• Opportunity stage: NEW → QUALIFYING
• Notifikasi dikirim ke Sales PIC

LANGKAH 2: Kualifikasi
──────────────────────
• Sales menghubungi prospek, mengisi catatan kualifikasi
• Sales menilai: qualified (ada anggaran, kebutuhan jelas, lokasi terjangkau)
• Opportunity stage: QUALIFYING → PRESALES
• Notifikasi ke tim Presales

LANGKAH 3: Feasibility & Penawaran
────────────────────────────────────
• Presales engineer melakukan feasibility check di sistem
• Hasil: FEASIBLE (jarak ke POP 800m, infrastruktur tersedia)
• Presales membuat draft Surat Penawaran dari template
• Penawaran diajukan ke Manajer Sales untuk approval

LANGKAH 4: Approval Penawaran
──────────────────────────────
• Manajer Sales menerima notifikasi approval
• Manajer Sales mereview → Approve
• Status Quotation: DRAFT → APPROVED
• Notifikasi ke Sales: penawaran siap dikirim

LANGKAH 5: Pengiriman Penawaran
────────────────────────────────
• Sales mengirim penawaran ke pelanggan (via email dari sistem + PDF terunduh)
• Status Quotation: APPROVED → SENT
• Opportunity stage: PRESALES → QUOTED
• Sistem mencatat timestamp pengiriman

LANGKAH 6: Konfirmasi Penjualan
────────────────────────────────
• Pelanggan menyatakan setuju (via email balik atau tatap muka)
• Sales memperbarui Quotation: SENT → ACCEPTED
• Opportunity stage: QUOTED → CONFIRMED
• Sales mengupload Form Berlangganan yang sudah ditandatangani

LANGKAH 7: Penjadwalan Survei
──────────────────────────────
• Manajer Operasional membuat jadwal survei
• Surveyor ditugaskan, notifikasi dikirim ke surveyor dan pelanggan
• Status Survey: SCHEDULED

LANGKAH 8: Pelaksanaan Survei
──────────────────────────────
• Surveyor mengunjungi lokasi, mengisi form survei digital
• Upload 5 foto lapangan, koordinat GPS terekam
• Kesimpulan: FEASIBLE — jalur kabel melalui conduit tersedia
• Surveyor submit → Status Survey: SUBMITTED

LANGKAH 9: Review Survei
──────────────────────────
• Manajer Operasional mereview hasil survei
• Setuju → Status Survey: APPROVED
• Sistem otomatis membuat draft Work Order

LANGKAH 10: Approval & Penugasan Work Order
─────────────────────────────────────────────
• Manajer Operasional melengkapi detail WO, pilih NOC XYZ
• WO diajukan approval → Approved
• WO dikirim ke NOC XYZ → Status WO: ASSIGNED
• Notifikasi ke NOC via email + WhatsApp

LANGKAH 11: Instalasi
──────────────────────
• NOC konfirmasi penerimaan WO
• Teknisi NOC mengunjungi lokasi, update status: IN_PROGRESS
• Teknisi mengisi checklist, upload foto progress
• Instalasi selesai, teknisi upload foto hasil + catatan

LANGKAH 12: Pelaporan WO Selesai
──────────────────────────────────
• Teknisi submit WO sebagai DONE
• Manajer Operasional dikonfirmasi → Status WO: DONE
• Sistem otomatis membuat draft BAST

LANGKAH 13: BAST
──────────────────
• Teknisi/Admin melengkapi detail BAST:
  - Serial number ONT: ABC123XYZ
  - IP address: 203.xxx.xxx.xxx
  - Speed test: 98.5 Mbps down / 97.2 Mbps up
• BAST diajukan approval → Manajer Operasional Approve
• Status BAST: APPROVED

LANGKAH 14: Penandatanganan BAST
──────────────────────────────────
• BAST dicetak/dikirim PDF ke pelanggan
• Pelanggan menandatangani → BAST di-upload kembali
• Status BAST: SIGNED → COMPLETED

LANGKAH 15: Aktivasi Layanan
──────────────────────────────
• Admin/Manajer Ops memproses aktivasi
• Checklist teknis diisi
• Status pelanggan: ACTIVE
• Notifikasi ke pelanggan: "Layanan internet Anda telah aktif!"
• Opportunity stage: CONFIRMED → SUBSCRIBED

Total durasi target: ≤ 7 hari kerja
```

---

### 13.2 Alur: Tiket Support

**Skenario:** Pelanggan aktif melaporkan koneksi internet tidak stabil.

```
LANGKAH 1: Penerimaan Laporan
──────────────────────────────
• Pelanggan menelepon helpdesk
• Agent membuka sistem, cari pelanggan by nama/nomor
• Sistem menampilkan: pelanggan aktif, paket, IP, riwayat tiket

LANGKAH 2: Pembuatan Tiket
────────────────────────────
• Agent membuat tiket baru:
  - Subjek: "Koneksi internet tidak stabil sejak pagi"
  - Kategori: NETWORK_OUTAGE
  - Prioritas: HIGH (pelanggan bisnis, layanan terdampak)
  - Deskripsi: detail keluhan dari pelanggan
• Tiket dibuat → Status: OPEN
• SLA timer mulai berjalan: Response 30 menit, Resolve 8 jam
• Agent menerima tiket → Status: IN_PROGRESS

LANGKAH 3: Penanganan
──────────────────────
• Agent melakukan remote check (ping test, traceroute dari catatan)
• Agent menambahkan komentar internal: "Kemungkinan masalah di sisi OLT"
• Agent mencoba solusi awal: restart port dari remote

LANGKAH 4: Eskalasi ke Tim Teknis
───────────────────────────────────
• Solusi remote tidak berhasil, masalah butuh penanganan lapangan
• Agent mengangkat tiket sebagai ESCALATED → Manajer Helpdesk
• Manajer Helpdesk membuat Work Order baru dari tiket (terhubung ke tiket ID)
• WO ditugaskan ke teknisi → teknisi dikirim ke lapangan

LANGKAH 5: Penanganan Lapangan
────────────────────────────────
• Teknisi memperbaiki koneksi di lapangan (temuan: kabel fiber putus)
• Teknisi update WO: DONE
• Agent helpdesk dikonfirmasi bahwa masalah sudah diperbaiki

LANGKAH 6: Konfirmasi & Penutupan Tiket
─────────────────────────────────────────
• Agent menghubungi pelanggan kembali: konfirmasi koneksi sudah normal
• Agent mengisi resolution notes: "Kabel fiber putus di titik X diperbaiki oleh tim teknis"
• Status Tiket: RESOLVED → CLOSED
• Sistem kirim survey kepuasan ke pelanggan via WhatsApp

LANGKAH 7: Survey Kepuasan
────────────────────────────
• Pelanggan memberikan rating: 4/5
• Komentar: "Cepat ditangani, tapi butuh waktu lebih lama dari ekspektasi"
• Data CSAT terekam di sistem

Total waktu penanganan: 6.5 jam (dalam SLA 8 jam = COMPLIANT)
```

---

### 13.3 Alur: Approval Workflow (Surat Penawaran)

```
[Presales membuat draft penawaran]
             │
             ▼
[Status: DRAFT — dapat edit & hapus]
             │
    [Klik "Ajukan Approval"]
             │
             ▼
[Status: PENDING_APPROVAL]
[Notifikasi → Manajer Sales]
             │
    ┌────────┴─────────┐
    │                  │
[Approve]          [Reject / Request Revisi]
    │                  │
    │              [Komentar wajib diisi]
    │                  │
    │              [Notifikasi → Presales/Sales]
    │                  │
    │              [Status: DRAFT]
    │              [Presales revisi]
    │              [Ajukan ulang...]
    │
[Status: APPROVED]
[Notifikasi → Presales/Sales]
    │
[Sales kirim ke pelanggan]
    │
[Status: SENT]
```

---

## 14. KPI & Success Metrics

### 14.1 KPI Sistem

| KPI | Target | Metode Pengukuran |
|-----|--------|------------------|
| Uptime aplikasi | ≥ 99.5% | Monitoring server |
| Response time API | ≤ 500ms (P95) | APM tools |
| Error rate API | ≤ 1% | Log monitoring |
| Adopsi pengguna (user login aktif) | ≥ 85% dari total pengguna terdaftar | DB analytics |

### 14.2 KPI Bisnis

| KPI | Baseline Saat Ini | Target 6 Bulan | Target 12 Bulan |
|-----|:-----------------:|:--------------:|:---------------:|
| Waktu rata-rata lead ke aktivasi | 14 hari | ≤ 10 hari | ≤ 7 hari |
| Tingkat konversi leads → pelanggan | ~20% | ≥ 28% | ≥ 35% |
| SLA helpdesk compliance rate | ~60% | ≥ 80% | ≥ 90% |
| CSAT score helpdesk | 3.5/5 | ≥ 4.0/5 | ≥ 4.2/5 |
| Tiket support berulang | ~35% | ≤ 25% | ≤ 20% |
| Kelengkapan data pelanggan di sistem | ~40% | ≥ 80% | ≥ 95% |
| Work Order diselesaikan tepat waktu | ~55% | ≥ 75% | ≥ 85% |

### 14.3 Metrics Adopsi Pengguna

| Metrik | Target |
|--------|--------|
| Pengguna yang login minimal 3x/minggu | ≥ 70% dari total user |
| Transaksi penting (tiket, WO, survei) yang diproses di sistem | 100% |
| Dokumen pelanggan yang ter-upload di sistem | ≥ 90% dari total dokumen baru |

---

## 15. Risk & Mitigation

### 15.1 Daftar Risiko

| # | Risiko | Probabilitas | Dampak | Level Risiko | Mitigasi |
|---|--------|:------------:|:------:|:------------:|---------|
| 1 | Resistensi adopsi pengguna (tim lapangan tidak mau pakai sistem) | Tinggi | Tinggi | **Kritis** | Pelatihan intensif, interface sederhana untuk teknisi, demo benefit nyata, champion per divisi |
| 2 | Data historis tidak dapat diimpor (format tidak konsisten) | Sedang | Sedang | **Sedang** | Alokasikan waktu data cleansing, gunakan tools import dengan mapping fleksibel, mulai dengan data baru jika historis terlalu kompleks |
| 3 | Integrasi WhatsApp API terhambat (approval provider, biaya) | Sedang | Sedang | **Sedang** | Siapkan fallback email-only, pilih provider dengan onboarding cepat, siapkan anggaran API |
| 4 | Performa sistem lambat akibat volume data tinggi | Rendah | Tinggi | **Sedang** | Indexing database yang tepat, query optimization, caching layer (Redis), paginasi ketat |
| 5 | Keamanan data bocor akibat misconfiguration | Rendah | Sangat Tinggi | **Tinggi** | Security review sebelum go-live, penetration testing, enkripsi data sensitif, audit log |
| 6 | Scope creep: permintaan fitur tambahan dari stakeholder | Tinggi | Sedang | **Sedang** | Kunci scope PRD ini sebagai v1, buat backlog terpisah untuk enhancement, proses change request formal |
| 7 | Downtime server berdampak ke operasional | Rendah | Tinggi | **Sedang** | Setup monitoring, backup otomatis, SLA hosting yang memadai, prosedur failover |
| 8 | Ketergantungan NOC terhadap sistem (NOC tidak familiar web) | Sedang | Sedang | **Sedang** | Interface NOC dibuat sangat sederhana, panduan singkat via WhatsApp, notifikasi WhatsApp yang informatif |
| 9 | Perubahan proses bisnis di tengah development | Sedang | Tinggi | **Tinggi** | Freeze requirement setelah sign-off PRD, perubahan melalui proses formal, komunikasi dampak ke timeline |
| 10 | Kurangnya data master (paket, area) saat go-live | Sedang | Sedang | **Sedang** | Pre-go-live checklist data master, alokasikan waktu khusus data entry sebelum live |

---

## 16. Rekomendasi Stack Teknologi

### 16.1 Frontend

| Komponen | Teknologi | Alasan |
|----------|-----------|--------|
| Framework UI | **React.js** (dengan TypeScript) | Ekosistem luas, performa tinggi, banyak developer tersedia |
| State Management | **Zustand** | Manajemen state yang terstruktur |
| UI Component Library | **Ant Design** atau **Shadcn/ui** | Komponen siap pakai, konsisten, accessible |
| Data Fetching | **React Query (TanStack Query)** | Caching, background refetch, optimistic update |
| Form Handling | **React Hook Form + Zod** | Validasi performa tinggi, type-safe |
| Routing | **React Router v6** | Standar routing React |
| Rich Text Editor | **TipTap** | Untuk input deskripsi/catatan yang kaya format |
| Maps | **Leaflet.js + OpenStreetMap** | Open source, tanpa biaya API (alternatif: Google Maps API) |
| Charts | **Recharts** atau **ApexCharts** | Visualisasi data dashboard |
| Build Tool | **Vite** | Build cepat, DX yang baik |

### 16.2 Backend

| Komponen | Teknologi | Alasan |
|----------|-----------|--------|
| Runtime | **Node.js** (dengan TypeScript) atau **Go** | Performa tinggi, ekosistem kuat |
| Framework | **NestJS** (Node.js) atau **Fiber** (Go) | Terstruktur, mendukung modular architecture |
| ORM | **Prisma** (untuk Node.js) atau **GORM** (untuk Go) | Developer-friendly, type-safe |
| Autentikasi | **JWT + bcrypt** | Standar industri, aman |
| Validasi | **Zod** (Node.js) / **Go-Playground Validator** | Schema validation yang ketat |
| Queue & Jobs | **BullMQ** (Redis-based) | Background job: kirim email, notifikasi, SLA check |
| WebSocket | **Socket.IO** atau **native WS** | Notifikasi real-time in-app |

### 16.3 Database & Storage

| Komponen | Teknologi | Alasan |
|----------|-----------|--------|
| Primary Database | **PostgreSQL 15+** | ACID compliance, JSON support, performa tinggi |
| Cache | **Redis 7+** | Session, rate limiting, queue, real-time data |
| File Storage | **MinIO** (self-hosted) atau **AWS S3** | Scalable object storage untuk dokumen/foto |
| Search (opsional v2) | **Elasticsearch** | Full-text search lintas entitas |

### 16.4 Infrastructure & DevOps

| Komponen | Teknologi | Alasan |
|----------|-----------|--------|
| Containerisasi | **Docker + Docker Compose** | Portable, mudah di-deploy |
| Orkestrasi (opsional) | **Kubernetes** | Jika skala besar |
| Reverse Proxy | **Nginx** | Load balancing, SSL termination |
| CI/CD | **GitHub Actions** atau **GitLab CI** | Otomasi testing & deployment |
| Monitoring | **Grafana + Prometheus** | Metrics & alerting |
| Log Management | **Loki + Grafana** atau **ELK Stack** | Centralized logging |
| SSL | **Let's Encrypt** atau **Cloudflare** | HTTPS gratis/mudah |

### 16.5 Integrasi Eksternal

| Layanan | Provider Rekomendasi | Kegunaan |
|---------|---------------------|---------|
| Email Transaksional | **Mailgun** / **SendGrid** / **SMTP internal** | Kirim email notifikasi |
| WhatsApp Business | **Wablas** / **Fonnte** / **Twilio** | Kirim pesan WhatsApp |
| Maps & Geocoding | **OpenStreetMap + Nominatim** | Peta, geocoding gratis |
| PDF Generator | **Puppeteer** / **PDFKit** | Generate PDF dokumen |
| E-Signature (opsional) | **Custom canvas signature** | Tanda tangan digital sederhana |

---

## 17. Future Roadmap

### 17.1 Fase Pengembangan

| Fase | Periode | Scope |
|------|---------|-------|
| **Fase 1 — Core CRM** | Bulan 1–4 | Dashboard, CRM Pelanggan, Pipeline, Presales, Dokumen, User Management, Notifikasi |
| **Fase 2 — Operasional** | Bulan 3–6 | Survey, Work Order, Instalasi, BAST, Aktivasi, NOC Management |
| **Fase 3 — Support & SLA** | Bulan 5–8 | Helpdesk, Ticketing, SLA Monitoring, Audit Log |
| **Fase 4 — Analytics** | Bulan 7–9 | Reporting lengkap, Dashboard advanced, Export terjadwal |
| **Fase 5 — Enhancement** | Bulan 9–12 | Mobile PWA, self-service portal pelanggan, integrasi billing |

### 17.2 Fitur Roadmap Masa Depan (Post v1)

| Fitur | Prioritas | Deskripsi |
|-------|:---------:|-----------|
| Mobile App (PWA) | Tinggi | Antarmuka yang dioptimalkan untuk surveyor dan teknisi di lapangan |
| Portal Self-Service Pelanggan | Tinggi | Pelanggan dapat cek status, buat tiket, lihat tagihan |
| Integrasi Sistem Billing | Tinggi | Sinkronisasi data ke sistem billing/ERP yang ada |
| Chatbot Helpdesk | Sedang | Bot WhatsApp untuk pengaduan pertama level 0 |
| Network Monitoring Integration | Sedang | Integrasi dengan tools monitoring jaringan (Zabbix, PRTG) |
| Prediktif Analytics (AI/ML) | Rendah | Prediksi churn, rekomendasi paket, forecasting pipeline |
| Multi-Bahasa | Rendah | Tambahkan dukungan Bahasa Inggris |
| API Publik untuk Mitra | Rendah | API terbuka untuk integrasi pihak ketiga |
| E-Signature Terintegrasi | Sedang | Integrasi dengan provider e-signature tersertifikasi (Privy, PeruriSign) |
| Inventory Management | Sedang | Manajemen stok perangkat dan material instalasi |

---

## 18. Glosarium

| Istilah | Definisi |
|---------|---------|
| **BAST** | Berita Acara Serah Terima — dokumen formal yang menyatakan bahwa pekerjaan instalasi telah selesai dan diserahterimakan |
| **CRM** | Customer Relationship Management — sistem pengelolaan hubungan pelanggan |
| **ISP** | Internet Service Provider — penyedia layanan internet |
| **Lead** | Calon pelanggan yang menunjukkan ketertarikan atau potensi untuk berlangganan |
| **Opportunity** | Peluang penjualan yang sudah dikualifikasi |
| **Quotation** | Surat Penawaran Harga kepada calon pelanggan |
| **Pipeline** | Jalur proses penjualan dari prospek ke pelanggan aktif |
| **WO** | Work Order — perintah kerja yang diterbitkan untuk eksekusi pekerjaan |
| **SLA** | Service Level Agreement — perjanjian tingkat layanan yang menetapkan standar waktu penanganan |
| **CSAT** | Customer Satisfaction Score — skor kepuasan pelanggan |
| **POP** | Point of Presence — titik jaringan ISP di lokasi tertentu |
| **ONT** | Optical Network Terminal — perangkat modem/router sisi pelanggan untuk jaringan fiber |
| **RBAC** | Role-Based Access Control — kontrol akses berbasis peran pengguna |
| **JWT** | JSON Web Token — standar autentikasi berbasis token |
| **NPWP** | Nomor Pokok Wajib Pajak — identifikasi perpajakan perusahaan di Indonesia |
| **KTP** | Kartu Tanda Penduduk — kartu identitas nasional Indonesia |
| **NOC** | Network Operations Center — pusat monitoring dan operasional jaringan |
| **FAQ** | Frequently Asked Questions — pertanyaan yang sering diajukan |
| **PWA** | Progressive Web App — aplikasi web yang dapat berperilaku seperti aplikasi native |
| **APM** | Application Performance Monitoring — pemantauan performa aplikasi |
| **CRUD** | Create, Read, Update, Delete — operasi dasar pada data |
| **API** | Application Programming Interface — antarmuka komunikasi antar sistem |
| **REST** | Representational State Transfer — gaya arsitektur API berbasis HTTP |
| **UUID** | Universally Unique Identifier — penanda unik yang digunakan sebagai primary key |
| **SMTP** | Simple Mail Transfer Protocol — protokol pengiriman email |

---

*Dokumen ini merupakan Product Requirements Document versi 1.0 untuk sistem ISP-CRM. Setiap perubahan terhadap dokumen ini harus melalui proses review dan sign-off dari Product Owner dan stakeholder terkait sebelum diimplementasikan.*

*Kontak dokumen: Tim Product & Architecture*  
*Tanggal terakhir diperbarui: 2026-05-11*  
*Versi dokumen: 1.0.0 — Initial Release*
