import io
import os
from typing import BinaryIO, Optional, Union

SUPPORTED_IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".bmp", ".gif", ".tiff", ".tif", ".webp"}
SUPPORTED_PDF_EXTENSION = ".pdf"

TESSERACT_PATH_CANDIDATES = [
    r"C:\Program Files\Tesseract-OCR\tesseract.exe",
    r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
]

POPPLER_PATH_CANDIDATES = [
    r"C:\Users\User\AppData\Local\Microsoft\WinGet\Packages\oschwartz10612.Poppler_Microsoft.Winget.Source_8wekyb3d8bbwe\poppler-25.07.0\Library\bin",
    r"C:\Program Files\poppler\Library\bin",
    r"C:\Program Files\Poppler\Library\bin",
]


def _resolve_tesseract_path() -> Optional[str]:
    for candidate in TESSERACT_PATH_CANDIDATES:
        if os.path.exists(candidate):
            return candidate
    return None


def _resolve_poppler_path() -> Optional[str]:
    for candidate in POPPLER_PATH_CANDIDATES:
        if os.path.isdir(candidate):
            return candidate
    return None


def _configure_ocr_runtime() -> tuple[Optional[str], Optional[str]]:
    try:
        import pytesseract
    except ModuleNotFoundError:
        return None, None

    tesseract_path = _resolve_tesseract_path()
    if tesseract_path:
        pytesseract.pytesseract.tesseract_cmd = tesseract_path

    writable_tessdata = os.path.join(os.path.expanduser("~"), "AppData", "Local", "LegalLeapAI", "tessdata")
    if os.path.isdir(writable_tessdata):
        os.environ["TESSDATA_PREFIX"] = writable_tessdata

    poppler_path = _resolve_poppler_path()
    return tesseract_path, poppler_path


def _get_filename(obj: object) -> str:
    if hasattr(obj, "filename"):
        filename = getattr(obj, "filename")
        if filename:
            return str(filename)

    if hasattr(obj, "name"):
        name = getattr(obj, "name")
        if name:
            return str(name)

    return ""


def _get_file_bytes(file: Union[bytes, bytearray, BinaryIO, object]) -> bytes:
    if isinstance(file, (bytes, bytearray)):
        return bytes(file)

    if hasattr(file, "read"):
        file.seek(0)
        return file.read()

    raise TypeError("Unsupported file input. Expected bytes, bytearray, or a file-like object.")


def _detect_file_type(filename: str, content_type: Optional[str] = None) -> str:
    name = (filename or "").lower()
    mime_type = (content_type or "").lower()

    if name.endswith(SUPPORTED_PDF_EXTENSION) or "pdf" in mime_type:
        return "pdf"

    if any(name.endswith(ext) for ext in SUPPORTED_IMAGE_EXTENSIONS) or any(
        fmt in mime_type for fmt in ["image/jpeg", "image/png", "image/webp", "image/tiff", "image/bmp", "image/gif"]
    ):
        return "image"

    raise ValueError("Unsupported file type. Please upload a PDF or image file.")


def _preprocess_for_ocr(image):
    try:
        from PIL import ImageOps
    except ModuleNotFoundError as exc:
        raise ModuleNotFoundError(
            "Pillow is not installed. Install it with: `pip install pillow`"
        ) from exc

    grayscale = ImageOps.grayscale(image)
    thresholded = grayscale.point(lambda p: 255 if p > 180 else 0)
    return thresholded


def _ocr_image_bytes(image_bytes: bytes, lang: str = "eng") -> str:
    try:
        from PIL import Image
    except ModuleNotFoundError as exc:
        raise ModuleNotFoundError(
            "Pillow is not installed. Install it with: `pip install pillow`"
        ) from exc

    try:
        import pytesseract
    except ModuleNotFoundError as exc:
        raise ModuleNotFoundError(
            "pytesseract is not installed. Install it with: `pip install pytesseract`"
        ) from exc

    _configure_ocr_runtime()
    image = Image.open(io.BytesIO(image_bytes))
    processed = _preprocess_for_ocr(image)
    return pytesseract.image_to_string(processed, lang=lang, config="--psm 6").strip()


def _ocr_pdf_bytes(pdf_bytes: bytes, lang: str = "eng") -> str:
    try:
        from pdf2image import convert_from_bytes
    except ModuleNotFoundError as exc:
        raise ModuleNotFoundError(
            "pdf2image is not installed. Install it with: `pip install pdf2image`"
        ) from exc

    try:
        import pytesseract
    except ModuleNotFoundError as exc:
        raise ModuleNotFoundError(
            "pytesseract is not installed. Install it with: `pip install pytesseract`"
        ) from exc

    _configure_ocr_runtime()
    poppler_path = _resolve_poppler_path()
    pages = convert_from_bytes(pdf_bytes, poppler_path=poppler_path, dpi=300) if poppler_path else convert_from_bytes(pdf_bytes, dpi=300)
    extracted_pages = []

    for page in pages:
        processed = _preprocess_for_ocr(page)
        text = pytesseract.image_to_string(processed, lang=lang, config="--psm 6")
        if text and text.strip():
            extracted_pages.append(text.strip())

    return "\n\n".join(extracted_pages).strip()


def extract_text_from_pdf(file: Union[bytes, bytearray, BinaryIO, object], lang: str = "eng") -> str:
    file_bytes = _get_file_bytes(file)
    return _ocr_pdf_bytes(file_bytes, lang=lang)


def extract_text_from_image(file: Union[bytes, bytearray, BinaryIO, object], lang: str = "eng") -> str:
    file_bytes = _get_file_bytes(file)
    return _ocr_image_bytes(file_bytes, lang=lang)


def extract_text(file: Union[bytes, bytearray, BinaryIO, object], content_type: Optional[str] = None, lang: str = "eng") -> str:
    """Extract text from a PDF or image file-like object or raw bytes."""
    file_bytes = _get_file_bytes(file)
    filename = _get_filename(file)
    file_type = _detect_file_type(filename, content_type)

    if file_type == "pdf":
        return extract_text_from_pdf(file_bytes, lang=lang)

    if file_type == "image":
        return extract_text_from_image(file_bytes, lang=lang)

    raise ValueError("Unsupported file type. Please upload a PDF or image file.")
