# De'Madam

Landing page untuk De'Madam, kafe di Pamulang, Tangerang Selatan. Pengunjung bisa melihat menu, memilih makanan, lalu memesan meja lewat WhatsApp.

## Fitur

- Menu bisa dipencet untuk melihat detail, mengatur jumlah, dan menambahkannya ke pesanan.
- Formulir pesan meja mengisi pesan WhatsApp secara otomatis, lengkap dengan pesanan dan perkiraan total.
- Pilihan hari dan jam mengikuti WIB. Jam yang sudah lewat tidak bisa dipilih.
- Tampilan menyesuaikan desktop, tablet, dan HP.

## Menjalankan

Tidak perlu instalasi. Buka `index.html` di browser.

## Isi folder

| File | Isi |
| --- | --- |
| `index.html` | Isi halaman dan data menu |
| `style.css` | Warna, font, dan tata letak |
| `script.js` | Pesanan, detail menu, dan formulir |
| `img/` | Foto dan logo |

Nama, harga, dan foto menu diubah di `index.html`. Harga ditulis dua kali di tiap kartu: di `data-price` dan di teks `dish-price`. Harga pada label makanan di bagian atas halaman juga perlu disamakan.

Nomor WhatsApp untuk formulir ada di baris atas `script.js`, dan untuk footer ada di `index.html`.

## Font

[Sansita](https://fonts.google.com/specimen/Sansita) untuk judul dan [Figtree](https://fonts.google.com/specimen/Figtree) untuk teks, keduanya dari Google Fonts.
