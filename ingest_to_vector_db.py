from pathlib import Path
import csv

import backend.app.database.vector_store as vector_store


def clear_vector_db():
    vector_store._init_vector_store()

    existing = vector_store._collection.get()

    if existing["ids"]:
        vector_store._collection.delete(ids=existing["ids"])

    print("✅ Cleared ChromaDB collection.")


def ingest_vector_db(csv_file):
    csv_path = Path(csv_file)

    if not csv_path.is_absolute():
        csv_path = Path(__file__).resolve().parent / csv_path

    clear_vector_db()

    count = 0

    with csv_path.open(newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)

        for row in reader:

            ipc_section = (row.get("ipc_section") or "").strip()
            bns_section = (row.get("bns_section") or "").strip()
            offense_name = (row.get("offense_name") or "").strip()

            if not ipc_section or not bns_section:
                continue

            content = f"""
IPC Section: {ipc_section}
BNS Section: {bns_section}
Offense: {offense_name}
"""

            metadata = {
                "ipc_section": ipc_section,
                "bns_section": bns_section,
                "offense_name": offense_name,
                "source": "ipc_bns_mapping",
            }

            vector_store.add_document_to_vector_db(
                doc_id=f"mapping_{count}",
                content=content,
                metadata=metadata,
            )

            count += 1

    print(f"✅ Added {count} mappings to ChromaDB.")
    print(f"Total vectors in ChromaDB: {vector_store.get_vector_count()}")


if __name__ == "__main__":
    ingest_vector_db("full_mappings.csv")