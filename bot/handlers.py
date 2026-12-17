import os

from aiogram import F, Router
from aiogram.filters import Command, CommandStart
from aiogram.types import (
    BufferedInputFile,
    CallbackQuery,
    InlineKeyboardButton,
    InlineKeyboardMarkup,
    LabeledPrice,
    Message,
    PreCheckoutQuery,
)

from . import converter
from .config import (
    DONATE_DESCRIPTION,
    DONATE_PAYLOAD,
    DONATE_TITLE,
    FREE_LIMIT_MB,
    STAR_DONATE_AMOUNT,
)

router = Router()

HELP_TEXT = (
    "Пришли мне файл — я его сконвертирую:\n\n"
    "🎬 Видео (mp4, mkv, avi, mov, webm) → <b>MP3</b>\n"
    "🎵 Аудио (wav, ogg, m4a, flac…) → <b>MP3</b>\n"
    "🖼 Картинки (webp, heic, tiff, bmp) → <b>JPG</b>\n"
    "📄 PDF → <b>сжатый PDF</b>\n"
    "📸 Фото из Telegram → <b>PDF</b>\n\n"
    f"Лимит — {FREE_LIMIT_MB} МБ на файл (ограничение Telegram для ботов).\n"
    "Бот бесплатный. Если он тебе полез — поддержи звездой: /donate ⭐"
)

DONATE_KB = InlineKeyboardMarkup(
    inline_keyboard=[
        [InlineKeyboardButton(text=f"⭐ Поддержать {STAR_DONATE_AMOUNT} звёздами", callback_data="donate")],
    ]
)


@router.message(CommandStart())
async def cmd_start(message: Message) -> None:
    await message.answer(
        "Привет! Я <b>бот-конвертер</b> 🔄\n\n" + HELP_TEXT,
        reply_markup=DONATE_KB,
    )


@router.message(Command("help"))
async def cmd_help(message: Message) -> None:
    await message.answer(HELP_TEXT)


@router.message(Command("donate"))
async def cmd_donate(message: Message) -> None:
    await _send_donate_invoice(message)


@router.callback_query(F.data == "donate")
async def cb_donate(callback: CallbackQuery) -> None:
    await _send_donate_invoice(callback.message)
    await callback.answer()


async def _send_donate_invoice(message: Message) -> None:
    await message.answer_invoice(
        title=DONATE_TITLE,
        description=DONATE_DESCRIPTION,
        payload=DONATE_PAYLOAD,
        currency="XTR",
        prices=[LabeledPrice(label="Поддержка бота", amount=STAR_DONATE_AMOUNT)],
    )


@router.pre_checkout_query()
async def pre_checkout(query: PreCheckoutQuery) -> None:
    await query.ok()


@router.message(F.successful_payment)
async def on_paid(message: Message) -> None:
    await message.answer("Спасибо за звёзды! 💙 Ты помог боту жить и развиваться.")


@router.message(F.photo)
async def photo_to_pdf(message: Message) -> None:
    status = await message.answer("⏳ Качаю фото…")
    with converter.make_workspace() as workdir:
        src_path = os.path.join(workdir, "photo.jpg")
        photo = message.photo[-1]
        file = await message.bot.get_file(photo.file_id)
        await message.bot.download_file(file.file_path, destination=src_path)

        await status.edit_text("🔄 Делаю PDF…")
        pdf_path = os.path.join(workdir, "photo.pdf")
        converter.image_to_pdf(src_path, pdf_path)

        await status.edit_text("📄 PDF готов")
        await message.answer_document(
            BufferedInputFile.from_file(pdf_path),
            caption="📸 Твоё фото в PDF",
        )


@router.message(F.document | F.video | F.audio | F.animation | F.voice)
async def convert_file(message: Message) -> None:
    if message.document:
        file_obj = message.document
        filename = message.document.file_name or "file"
        mime = message.document.mime_type or ""
    elif message.video:
        file_obj = message.video
        filename = message.video.file_name or "video.mp4"
        mime = message.video.mime_type or "video/mp4"
    elif message.audio:
        file_obj = message.audio
        filename = message.audio.file_name or "audio"
        mime = message.audio.mime_type or "audio/mpeg"
    elif message.animation:
        file_obj = message.animation
        filename = message.animation.file_name or "anim.mp4"
        mime = message.animation.mime_type or "video/mp4"
    else:
        file_obj = message.voice
        filename = "voice.ogg"
        mime = "audio/ogg"

    kind = converter.detect_kind(filename, mime)
    if kind == "unknown":
        await message.answer(
            "🤔 Не понял этот формат. Пришли видео, аудио, картинку (webp/heic) или PDF — /help"
        )
        return

    if file_obj.file_size and file_obj.file_size > FREE_LIMIT_MB * 1024 * 1024:
        await message.answer(f"😅 Файл больше {FREE_LIMIT_MB} МБ — Telegram не даёт ботам качать такие.")
        return

    status = await message.answer("⏳ Качаю файл…")
    with converter.make_workspace() as workdir:
        filename = os.path.basename(filename.replace("\\", "/")) or "file"
        src_path = os.path.join(workdir, filename)
        file = await message.bot.get_file(file_obj.file_id)
        await message.bot.download_file(file.file_path, destination=src_path)

        await status.edit_text("🔄 Конвертирую…")
        try:
            out_path, done_text = converter.run_conversion(kind, src_path, workdir)
        except Exception:
            await status.edit_text("😔 Не получилось сконвертировать. Попробуй другой файл или формат.")
            return

        await status.edit_text(done_text)
        await message.answer_document(
            BufferedInputFile.from_file(out_path),
            caption=done_text,
        )
