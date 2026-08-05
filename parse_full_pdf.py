import csv
import re
from pathlib import Path

import pdfplumber


HEADER_PATTERNS = {
    ("Bharatiya Nyaya Sanhita,", "Indian Penal Code,"),
    ("2023 (BNS)", "1860 (IPC)"),
}

SECTION_RE = re.compile(r"^(?P<section>\d+[A-Za-z-]*(?:\s*\([^)]+\))*)(?:[\s.,–-]+)?(?P<rest>.*)$")
TRAILING_SECTION_RE = re.compile(r"(?P<section>\d+[A-Za-z-]*(?:\s*\([^)]+\))*)\s*$")


def normalize_text(value):
    return " ".join(str(value).split()).strip()


def clean_title(text):
    return normalize_text(text).replace("(Change)", "").strip(" ,.;:-\"'“”‘’")


def is_header_row(bns_text, ipc_text):
    return (bns_text, ipc_text) in HEADER_PATTERNS


def is_continuation_fragment(text):
    if not text:
        return False

    if text.startswith(("CHAPTER", "Of ", "Explanation", "Deleted")):
        return False

    if re.match(r"^\d+[A-Za-z-]*(?:\s*\([^)]+\))*[\s.,–-]*[A-Za-z]", text):
        return False

    return text[0].islower() or text[0] in ",.;:-"


def merge_continuations(rows):
    merged_rows = []

    for bns_text, ipc_text in rows:
        bns_text = normalize_text(bns_text)
        ipc_text = normalize_text(ipc_text)

        non_empty = [text for text in (bns_text, ipc_text) if text]
        if len(non_empty) == 1:
            fragment = non_empty[0]
            if merged_rows and is_continuation_fragment(fragment):
                previous_bns, previous_ipc = merged_rows[-1]
                if bns_text:
                    merged_rows[-1] = (
                        f"{previous_bns} {bns_text}".strip(),
                        previous_ipc,
                    )
                else:
                    merged_rows[-1] = (
                        previous_bns,
                        f"{previous_ipc} {ipc_text}".strip(),
                    )
                continue

        merged_rows.append((bns_text, ipc_text))

    return merged_rows


def split_section_and_title(text, prefer_trailing=False):
    text = normalize_text(text)
    if not text:
        return "", ""

    if text.startswith(("Bharatiya Nyaya Sanhita", "Indian Penal Code")):
        return "", ""

    if text.startswith(("CHAPTER", "Of ")):
        return "", text

    if text.startswith("Deleted"):
        remainder = normalize_text(text[len("Deleted"):].lstrip(" ,.-"))
        return "Deleted", remainder

    leading_match = SECTION_RE.match(text)
    if not leading_match:
        return "", clean_title(text)

    leading_section = normalize_text(leading_match.group("section"))
    remainder = normalize_text(leading_match.group("rest"))

    if prefer_trailing:
        trailing_match = TRAILING_SECTION_RE.search(remainder)
        if trailing_match and remainder != trailing_match.group("section"):
            trailing_section = normalize_text(trailing_match.group("section"))
            remainder = normalize_text(remainder[: trailing_match.start()].rstrip(" ,.;:-"))
            if remainder:
                return trailing_section, clean_title(remainder)

    return leading_section, clean_title(remainder)


def choose_offense_name(bns_title, ipc_title, bns_text, ipc_text):
    for candidate in (bns_title, ipc_title):
        candidate = clean_title(candidate)
        if candidate:
            return candidate

    for candidate in (bns_text, ipc_text):
        candidate = clean_title(candidate)
        if candidate and candidate not in {"Deleted", "CHAPTER"}:
            return candidate

    return ""


def extract_all_mappings(pdf_path, csv_path):
    raw_rows = []

    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            table = page.extract_table()
            if not table:
                continue

            for row in table:
                bns_text = normalize_text(row[0]) if row and len(row) > 0 and row[0] else ""
                ipc_text = normalize_text(row[1]) if row and len(row) > 1 and row[1] else ""

                if not bns_text and not ipc_text:
                    continue

                if is_header_row(bns_text, ipc_text):
                    continue

                raw_rows.append((bns_text, ipc_text))

    merged_rows = merge_continuations(raw_rows)

    with open(csv_path, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow(['ipc_section', 'bns_section', 'offense_name'])

        for bns_text, ipc_text in merged_rows:
            bns_section, bns_title = split_section_and_title(bns_text, prefer_trailing=True)
            ipc_section, ipc_title = split_section_and_title(ipc_text, prefer_trailing=False)
            offense_name = choose_offense_name(bns_title, ipc_title, bns_text, ipc_text)

            if not (bns_section or ipc_section or offense_name):
                continue

            writer.writerow([ipc_section, bns_section, offense_name])


if __name__ == '__main__':
    workspace_root = Path(__file__).resolve().parent
    extract_all_mappings(workspace_root / 'ipc-bns.pdf', workspace_root / 'full_mappings.csv')
    print("Parsing complete! Your file 'full_mappings.csv' is ready.")