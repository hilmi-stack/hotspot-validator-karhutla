import json
from datetime import datetime

from backend.app.database import init_db, get_connection
from backend.app.main import send_telegram_alert

init_db()
conn = get_connection()
setting = dict(conn.execute("SELECT * FROM settings LIMIT 1").fetchone())

faktor = [
    {"faktor": "Energi Radiasi Api (FRP)", "nilai_fitur": 48.5, "dampak": "+2.1 (meningkatkan risiko)"},
    {"faktor": "Curah Hujan 7 Hari", "nilai_fitur": 0.8, "dampak": "+1.4 (meningkatkan risiko)"},
    {"faktor": "Lahan Gambut Rawan", "nilai_fitur": 1, "dampak": "+0.9 (meningkatkan risiko)"},
]

cur = conn.execute(
    """
    INSERT INTO hotspots (
        lat, lon, wilayah, waktu_akuisisi, satelit, confidence, frp,
        curah_hujan_7h, suhu, kelembapan, kecepatan_angin, jenis_lahan,
        jarak_permukiman_km, skor_dasar, skor_boost, skor_akhir, level,
        faktor_utama, versi_model
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """,
    (
        -3.0833, 114.3833, "[DEMO] Pulang Pisau (Gambut), Kalteng",
        datetime.now().strftime("%Y-%m-%d %H:%M"), "DEMO", 92.0, 48.5,
        0.8, 34.5, 48.0, 12.0, "Gambut",
        2.4, 85.0, 0.0, 85.0, "Kemungkinan besar api",
        json.dumps(faktor), setting["versi_model_aktif"],
    ),
)
conn.commit()

baris = dict(conn.execute("SELECT * FROM hotspots WHERE id = ?", (cur.lastrowid,)).fetchone())
send_telegram_alert(baris, conn)
conn.execute("UPDATE hotspots SET notified = 1 WHERE id = ?", (cur.lastrowid,))
conn.commit()
conn.close()
print("Titik DEMO dibuat dan notifikasi dicoba dikirim. Lihat dasbor dan Telegram.")