import os
import sqlite3
import sys

import requests
from dotenv import load_dotenv

load_dotenv()
TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "")
DB = "backend/hotspot_validator.db"


def api(metode, **params):
    r = requests.get(f"https://api.telegram.org/bot{TOKEN}/{metode}", params=params, timeout=15)
    return r.json()


def cek_token():
    if not TOKEN:
        raise SystemExit("TELEGRAM_BOT_TOKEN belum diisi di .env")
    try:
        info = api("getMe")
    except Exception as e:
        raise SystemExit(f"Tidak bisa terhubung ke Telegram ({type(e).__name__}). Cek internet.")
    if not info.get("ok"):
        raise SystemExit(f"Token ditolak Telegram: {info.get('description')}")
    return info["result"]["username"]


def diagnosa():
    nama_bot = cek_token()
    print(f"1) Token valid. Bot ini: @{nama_bot}")
    print("   Buka bot ITU di Telegram dan tekan /start.\n")

    conn = sqlite3.connect(DB)
    print("2) Pelanggan di database:")
    baris = conn.execute("SELECT chat_id, nama, aktif FROM subscriptions").fetchall()
    if not baris:
        print("   (kosong)")
    for chat_id, nama, aktif in baris:
        print(f"   chat_id={chat_id}  nama={nama}  aktif={aktif}")
    conn.close()

    print("\n3) Chat yang baru-baru ini mengirim pesan ke bot:")
    data = api("getUpdates")
    ditemukan = {}
    for u in data.get("result", []):
        pesan = u.get("message") or u.get("edited_message") or {}
        chat = pesan.get("chat")
        if chat:
            ditemukan[chat["id"]] = chat.get("first_name") or chat.get("username") or "?"
    if not ditemukan:
        print(f"   (belum ada) Buka @{nama_bot}, tekan /start, lalu jalankan skrip ini lagi.")
    for cid, nama in ditemukan.items():
        print(f"   chat_id={cid}  nama={nama}")
    print("\nBandingkan angka di bagian 2 dan 3. Yang dipakai adalah angka dari bagian 3.")


def matikan(chat_id):
    conn = sqlite3.connect(DB)
    conn.execute("UPDATE subscriptions SET aktif = 0 WHERE chat_id = ?", (str(chat_id),))
    conn.commit()
    conn.close()
    print(f"chat_id {chat_id} dinonaktifkan.")


def daftar(chat_id, nama):
    conn = sqlite3.connect(DB)
    conn.execute(
        "INSERT INTO subscriptions (chat_id, nama, wilayah, aktif) VALUES (?, ?, 'SEMUA', 1) "
        "ON CONFLICT(chat_id) DO UPDATE SET aktif = 1, nama = excluded.nama",
        (str(chat_id), nama),
    )
    conn.commit()
    conn.close()
    print(f"chat_id {chat_id} ({nama}) terdaftar dan aktif.")


def kirim():
    cek_token()
    conn = sqlite3.connect(DB)
    subs = conn.execute("SELECT chat_id FROM subscriptions WHERE aktif = 1").fetchall()
    conn.close()
    if not subs:
        raise SystemExit("Tidak ada pelanggan aktif.")
    for (chat_id,) in subs:
        r = requests.post(
            f"https://api.telegram.org/bot{TOKEN}/sendMessage",
            json={"chat_id": chat_id, "text": "Tes Hotspot Validator: notifikasi berfungsi."},
            timeout=10,
        )
        print(f"chat_id {chat_id}: {'TERKIRIM' if r.status_code == 200 else 'GAGAL ' + r.text[:120]}")

def bersih():
    conn = sqlite3.connect(DB)
    ngawur = conn.execute(
        "SELECT chat_id FROM subscriptions "
        "WHERE NOT (chat_id GLOB '[0-9]*' OR chat_id GLOB '-[0-9]*')"
    ).fetchall()
    if not ngawur:
        print("Tidak ada pelanggan dengan chat_id yang bukan angka.")
    for (chat_id,) in ngawur:
        conn.execute("DELETE FROM subscriptions WHERE chat_id = ?", (chat_id,))
        print(f"Dihapus: {chat_id}")
    conn.commit()
    conn.close()

if __name__ == "__main__":
    perintah = sys.argv[1] if len(sys.argv) > 1 else ""
    if perintah == "matikan" and len(sys.argv) >= 3:
        matikan(sys.argv[2])
    elif perintah == "daftar" and len(sys.argv) >= 3:
        daftar(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else "Saya")
    elif perintah == "kirim":
        kirim()
    elif perintah == "bersih":
        bersih()
    else:
        diagnosa()