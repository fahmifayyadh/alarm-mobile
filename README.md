# Aplikasi Alarm dengan Verifikasi

Aplikasi alarm React Native yang tidak bisa dimatikan dengan mudah. Pengguna harus menyelesaikan tantangan verifikasi untuk memastikan mereka benar-benar terbangun.

## Fitur

### 🔐 Verifikasi Tantangan

- **Matematika**: Selesaikan soal matematika dengan tingkat kesulitan yang dapat disesuaikan (Mudah/Sedang/Sulit)
- **Goyangkan HP**: Goyangkan ponsel sebanyak target yang ditentukan untuk mematikan alarm
- **Scan Barcode**: Scan barcode di lokasi lain (misalnya di dapur) untuk memastikan pengguna benar-benar bangun
- **Tidak Ada**: Mode sederhana, cukup tekan tombol stop

### ⏰ Manajemen Alarm

- Buat alarm dengan mudah menggunakan time picker
- Pilih hari pengulangan (Senin-Minggu)
- Atur label alarm
- Aktifkan/nonaktifkan alarm dengan satu ketukan
- Hapus alarm yang tidak diperlukan

### 🔊 Pengaturan Suara

- Pilihan suara: Default, Loud, Gentle, Emergency
- Getar saat alarm berbunyi
- Snooze dengan durasi yang dapat disesuaikan (3, 5, 10, 15 menit)

### 🎨 Antarmuka

- Desain modern dan bersih
- Mode gelap/terang otomatis
- Animasi smooth untuk pengalaman pengguna yang baik

## Cara Penggunaan

### 1. Membuat Alarm Baru

1. Tekan tombol **+** di pojok kanan bawah
2. Atur waktu alarm menggunakan time picker
3. Beri label untuk alarm (contoh: "Bangun Pagi")
4. Pilih hari pengulangan
5. Pilih jenis verifikasi tantangan
6. Sesuaikan tingkat kesulitan tantangan
7. Atur suara dan getar
8. Tekan **Simpan**

### 2. Mengelola Alarm

- **Aktifkan/Nonaktifkan**: Ketuk ikon bel untuk mengaktifkan atau menonaktifkan alarm
- **Edit**: Ketuk alarm untuk mengedit pengaturannya
- **Hapus**: Ketuk ikon sampah untuk menghapus alarm

### 3. Saat Alarm Berbunyi

Ketika alarm berbunyi, aplikasi akan menampilkan layar tantangan sesuai dengan verifikasi yang dipilih:

#### Matematika
- Lihat soal matematika yang ditampilkan
- Masukkan jawaban di kolom yang tersedia
- Tekan **Verifikasi**
- Jika salah, coba lagi (maksimal 3 kali, kemudian soal akan berganti)

#### Goyangkan HP
- Ketuk tombol goyang berulang-ulang
- Capai target jumlah goyangan
- Progress bar akan menunjukkan kemajuan

#### Scan Barcode
- Arahkan kamera ke barcode yang ditentukan
- Alarm akan mati setelah berhasil scan

#### Tidak Ada Verifikasi
- Tekan tombol **Matikan Alarm**

### 4. Snooze

Jika Anda membutuhkan waktu tambahan:
- Tekan tombol **Snooze** di layar alarm
- Alarm akan berbunyi lagi setelah durasi yang dipilih

## Tips Agar Tidak Tidur Lagi

1. **Gunakan Verifikasi Matematika dengan Tingkat Sulit**: Soal matematika yang menantang akan memaksa otak Anda bekerja dan benar-benar bangun.

2. **Goyangkan HP di Tempat Jauh**: Letakkan barcode scanner atau tantangan goyang di ruangan lain (seperti dapur atau kamar mandi) sehingga Anda harus bangkit dari tempat tidur.

3. **Pilih Suara yang Nyaring**: Gunakan suara "Emergency" atau "Loud" yang sulit diabaikan.

4. **Aktifkan Getar**: Kombinasi suara dan getar akan lebih efektif membangunkan Anda.

5. **Nonaktifkan Snooze**: Matikan fitur snooze untuk memaksa diri bangun langsung.

## Teknologi

- **React Native**: Framework untuk membangun aplikasi mobile
- **Expo Router**: Navigasi berbasis file
- **Expo Notifications**: Manajemen notifikasi dan alarm
- **Expo AV**: Pemutaran suara alarm
- **AsyncStorage**: Penyimpanan data alarm
- **TypeScript**: Type safety

## Development

### Menjalankan Aplikasi

```bash
# Install dependencies
npm install

# Start development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

### Testing

1. Install **Expo Go** di perangkat Anda
2. Scan QR code yang muncul di terminal
3. Aplikasi akan terbuka di perangkat Anda

### Catatan Penting

- Pastikan perangkat Anda tidak dalam mode "Do Not Disturb"
- Izinkan aplikasi untuk menampilkan notifikasi dan mengakses audio
- Untuk Android, aktifkan "Battery Optimization" exception agar alarm tetap berfungsi

## Lisensi

MIT License
