import os
import sqlite3

from dotenv import load_dotenv

load_dotenv()
token = os.getenv("TELEGRAM_BOT_TOKEN", "")
print("Token terisi:", bool(token) and "masukkan_" not in token)

conn = sqlite3.connect("backend/hotspot_validator.db")

print("\nPelanggan (chat_id, nama, aktif):")
for r in conn.execute("SELECT chat_id, nama, aktif FROM subscriptions"):
    print(" ", tuple(r))

s = conn.execute("SELECT ambang_tinggi, ambang_sedang FROM settings LIMIT 1").fetchone()
print("\nAmbang tinggi / sedang:", tuple(s))

print("\n10 titik berskor tertinggi (id, skor, level, notified, wilayah):")
for r in conn.execute(
    "SELECT id, skor_akhir, level, notified, wilayah FROM hotspots ORDER BY skor_akhir DESC LIMIT 10"
):
    print(" ", tuple(r))

print("\n5 log job terakhir (waktu, status, jumlah, pesan):")
for r in conn.execute("SELECT waktu, status, jumlah_data, pesan FROM job_logs ORDER BY id DESC LIMIT 5"):
    print(" ", tuple(r))
conn.close()