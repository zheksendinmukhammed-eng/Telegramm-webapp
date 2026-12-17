import os
import shutil
import subprocess
import tempfile

from PIL import Image
from pypdf import PdfReader, PdfWriter

try:
    import pillow_heif

    pillow_heif.register_heif_opener()
except ImportError:
    pillow_heif = None

try:
    import imageio_ffmpeg
except ImportError:
    imageio_ffmpeg = None


def _ffmpeg_exe() -> str:
    found = shutil.which("ffmpeg")
    if found:
        return found
    if imageio_ffmpeg is not None:
        return imageio_ffmpeg.get_ffmpeg_exe()
    raise RuntimeError("ffmpeg не найден: установите ffmpeg или добавьте пакет imageio-ffmpeg")


VIDEO_EXTS = {".mp4", ".mkv", ".avi", ".mov", ".webm", ".m4v", ".3gp", ".flv", ".ts"}
AUDIO_EXTS = {".wav", ".ogg", ".oga", ".m4a", ".flac", ".aac", ".opus", ".wma", ".amr"}
IMAGE_EXTS = {".webp", ".heic", ".heif", ".tiff", ".tif", ".bmp", ".png", ".jpg", ".jpeg"}


def detect_kind(filename: str, mime: str = "") -> str:
    ext = os.path.splitext(filename)[1].lower()
    if mime.startswith("video/") or ext in VIDEO_EXTS:
        return "video"
    if mime.startswith("audio/") or ext in AUDIO_EXTS:
        return "audio"
    if mime.startswith("image/") or ext in IMAGE_EXTS:
        return "image"
    if mime == "application/pdf" or ext == ".pdf":
        return "pdf"
    return "unknown"


def run_conversion(kind: str, src_path: str, out_dir: str) -> tuple[str, str]:
    base = os.path.splitext(os.path.basename(src_path))[0][:40] or "file"
    if kind == "video":
        out = os.path.join(out_dir, base + ".mp3")
        _video_to_mp3(src_path, out)
        return out, "🎵 MP3 готов"
    if kind == "audio":
        out = os.path.join(out_dir, base + ".mp3")
        _audio_to_mp3(src_path, out)
        return out, "🎵 MP3 готов"
    if kind == "image":
        out = os.path.join(out_dir, base + ".jpg")
        _image_to_jpg(src_path, out)
        return out, "🖼 JPG готов"
    if kind == "pdf":
        out = os.path.join(out_dir, base + "_min.pdf")
        _compress_pdf(src_path, out)
        return out, "📄 PDF сжат"
    raise ValueError(f"Неизвестный тип: {kind}")


def _run_ffmpeg(args: list[str]) -> None:
    proc = subprocess.run(
        [_ffmpeg_exe(), "-y", "-loglevel", "error", *args],
        capture_output=True,
        timeout=300,
    )
    if proc.returncode != 0:
        raise RuntimeError(proc.stderr.decode("utf-8", "replace")[-400:] or "ffmpeg вернул ошибку")


def _video_to_mp3(src: str, dst: str) -> None:
    _run_ffmpeg(["-i", src, "-vn", "-acodec", "libmp3lame", "-q:a", "4", dst])


def _audio_to_mp3(src: str, dst: str) -> None:
    _run_ffmpeg(["-i", src, "-acodec", "libmp3lame", "-q:a", "4", dst])


def _image_to_jpg(src: str, dst: str) -> None:
    with Image.open(src) as img:
        if img.mode in ("RGBA", "LA", "P"):
            img = img.convert("RGBA")
            background = Image.new("RGB", img.size, (255, 255, 255))
            background.paste(img, mask=img.split()[-1])
            background.save(dst, "JPEG", quality=90)
        else:
            img.convert("RGB").save(dst, "JPEG", quality=90)


def image_to_pdf(src: str, dst: str) -> None:
    with Image.open(src) as img:
        rgb = img.convert("RGB")
        rgb.save(dst, "PDF", resolution=150)


def _compress_pdf(src: str, dst: str) -> None:
    reader = PdfReader(src)
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)
    for page in writer.pages:
        page.compress_content_streams(level=9)
    writer.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
    with open(dst, "wb") as f:
        writer.write(f)


def make_workspace() -> tempfile.TemporaryDirectory:
    return tempfile.TemporaryDirectory(prefix="tgconvert_")
