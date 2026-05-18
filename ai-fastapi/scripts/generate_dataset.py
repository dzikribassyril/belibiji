import csv
import random
from pathlib import Path

random.seed(42)

positive_main = [
    "Produk sesuai deskripsi dan kualitasnya bagus",
    "Barang datang cepat dan packing rapi",
    "Layanan CS responsif dan membantu",
    "Kurir ramah dan pengiriman tepat waktu",
    "Aplikasi mudah dipakai dan pembayaran lancar",
    "Barang asli, fungsi normal, dan tidak mengecewakan",
    "Proses klaim garansi cepat dan jelas",
    "Toko komunikatif dan update status pesanan jelas",
    "Harga sebanding dengan kualitas yang didapat",
    "Pengemasan aman, barang diterima tanpa cacat",
]

positive_extra = [
    "Saya akan beli lagi di toko ini",
    "Pengalaman belanjanya enak dan simpel",
    "Kualitas konsisten dengan pesanan sebelumnya",
    "Detail produk jelas dan sesuai foto",
    "Bonus kecilnya berguna",
    "Tracking akurat dan mudah diikuti",
    "Respon admin cepat, tidak bertele-tele",
]

positive_complex = [
    "Awalnya ragu karena ulasan lama, tapi ternyata barangnya asli dan performanya bagus",
    "Sempat ada kendala kecil di pembayaran, tapi CS cepat membantu sampai selesai",
    "Pengiriman bukan yang tercepat, namun barangnya aman dan kualitasnya sangat baik",
    "Harga tidak paling murah, tetapi layanan dan kualitasnya membuat puas",
]

negative_main = [
    "Barang cacat dan tidak sesuai deskripsi",
    "Pengiriman terlambat jauh dari estimasi",
    "CS lambat merespons dan solusi tidak jelas",
    "Packing buruk sehingga barang rusak",
    "Aplikasi sering error saat checkout",
    "Produk datang dalam kondisi kotor",
    "Refund terlalu lama dan proses berbelit",
    "Kurir tidak profesional dan paket ditaruh sembarangan",
    "Barang palsu, kualitas jauh di bawah ekspektasi",
    "Stok tidak akurat sehingga pesanan dibatalkan",
]

negative_extra = [
    "Saya merasa rugi dan kapok belanja di sini",
    "Tracking tidak pernah update",
    "Komunikasi toko sulit dan lama dibalas",
    "Masalah tidak selesai meski sudah follow up",
    "Biaya tambahan tidak dijelaskan di awal",
    "Foto produk menyesatkan",
    "Kondisi paket lembab dan penyok",
]

negative_complex = [
    "Barangnya lumayan, tapi layanan purna jualnya buruk dan membuat capek",
    "Awalnya terlihat oke, namun setelah dipakai sebentar langsung bermasalah",
    "Saya sudah kirim bukti, tapi tetap ditolak dan tidak ada kejelasan",
    "Estimasi 2 hari, tapi baru sampai seminggu kemudian tanpa penjelasan",
]

neutral_main = [
    "Barang sesuai deskripsi tetapi kualitasnya standar",
    "Pengiriman biasa saja, tidak cepat tidak lambat",
    "CS menjawab, tetapi solusinya biasa saja",
    "Produk oke namun tidak ada yang spesial",
    "Aplikasi cukup lancar, kadang agak lambat",
    "Packing cukup rapi, ada sedikit penyok",
    "Harga wajar untuk kualitas seperti ini",
    "Kurir tepat waktu, sikapnya biasa saja",
    "Fitur bekerja, tapi masih bisa ditingkatkan",
    "Pengalaman belanja cukup, tidak buruk tidak istimewa",
]

neutral_extra = [
    "Saya masih mempertimbangkan untuk beli lagi",
    "Kalau ada promo mungkin akan repeat order",
    "Ada minus kecil tapi tidak terlalu mengganggu",
    "Secara umum oke, perlu sedikit perbaikan",
    "Pengalaman saya mirip dengan toko lain",
    "Tidak kecewa, tapi juga tidak puas banget",
]

neutral_complex = [
    "Barang datang sesuai, tapi warnanya sedikit berbeda dari foto, jadi biasa saja",
    "Kualitasnya lumayan, namun pengiriman agak molor, masih bisa dimaklumi",
    "Respon CS cepat, tapi solusi hanya standar sehingga tidak terlalu membantu",
    "Secara fungsi oke, tapi finishing kurang rapi di beberapa bagian",
]


def build_text(main, extra, complex_pool):
    text = random.choice(main)
    if random.random() < 0.6:
        text += ". " + random.choice(extra)
    if random.random() < 0.35:
        text += ". " + random.choice(complex_pool)
    return text


rows = []

for _ in range(100):
    rows.append((build_text(positive_main, positive_extra, positive_complex), "positive", "2"))
for _ in range(100):
    rows.append((build_text(neutral_main, neutral_extra, neutral_complex), "neutral", "1"))
for _ in range(100):
    rows.append((build_text(negative_main, negative_extra, negative_complex), "negative", "0"))

random.shuffle(rows)

path = Path(r"C:\Ngodings\ppl-project\BeliBIji\ai-fastapi\data\reviews_dataset.csv")
with path.open("w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow(["review_id", "review_text", "sentiment", "label"])
    for i, (text, sentiment, label) in enumerate(rows, start=1):
        writer.writerow([str(i), text, sentiment, label])

print("wrote", len(rows), "rows")
