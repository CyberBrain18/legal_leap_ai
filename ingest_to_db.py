import csv
from pathlib import Path

from backend.app.db_client import get_db_connection

TABLE_NAME = "ipc_bns_mappings"


def ingest_mappings(csv_file):
    csv_path = Path(csv_file)
    if not csv_path.is_absolute():
        csv_path = Path(__file__).resolve().parent / csv_path

    rows = []
    with csv_path.open(newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            ipc_section = (row.get("ipc_section") or "").strip()
            bns_section = (row.get("bns_section") or "").strip()
            offense_name = (row.get("offense_name") or "").strip()

            if not ipc_section or not bns_section:
                continue

            rows.append((ipc_section, bns_section, offense_name))

    conn = get_db_connection()
    cur = conn.cursor()

    try:
        cur.execute(f"TRUNCATE TABLE {TABLE_NAME} RESTART IDENTITY")
        cur.executemany(
            f"INSERT INTO {TABLE_NAME} (ipc_section, bns_section, offense_name) VALUES (%s, %s, %s)",
            rows,
        )
        conn.commit()
        print(f"Success! {len(rows)} mappings loaded from {csv_path.name}.")
    except Exception as e:
        conn.rollback()
        print(f"Error: {e}")
        raise
    finally:
        cur.close()
        conn.close()


if __name__ == "__main__":
    ingest_mappings("full_mappings.csv")