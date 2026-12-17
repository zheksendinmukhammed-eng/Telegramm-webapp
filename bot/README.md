# 🔄 Бот-конвертер файлов (Telegram)

Конвертирует файлы прямо в Telegram:

- 🎬 Видео (mp4, mkv, avi, mov, webm) → **MP3**
- 🎵 Аудио (wav, ogg, m4a, flac…) → **MP3**
- 🖼 Картинки (webp, heic, tiff, bmp) → **JPG**
- 📄 PDF → **сжатый PDF**
- 📸 Фото из Telegram → **PDF**

Лимит — 20 МБ на файл (ограничение Bot API Telegram, не бота).

## Монетизация

- Команда `/donate` — донат через **Telegram Stars** (⭐). Работает без платёжного провайдера: Telegram Stars принимаются нативно, ничего подключать не надо.
- Все конвертации бесплатны — так проще набрать первых пользователей через поиск Telegram.

## Стек

- Python 3.12 + [aiogram 3](https://docs.aiogram.dev/)
- ffmpeg (в контейнере ставится из apt, локально — через пакет `imageio-ffmpeg`)
- Pillow, pillow-heif, pypdf

## Локальный запуск

```bash
cd bot
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env      # и вставь токен от @BotFather в bot/.env
python -m bot.main
```

## Деплой на Railway (бесплатно, 10 минут)

1. Зайди на [railway.com](https://railway.com) → New Project → **Deploy from GitHub repo** → выбери этот репозиторий.
2. Railway увидит `bot/Dockerfile` — если спросит root directory, укажи `bot`.
3. В сервисе открой **Variables** → добавь `BOT_TOKEN` = токен от @BotFather.
4. Деплой перезапустится сам — бот в сети 24/7.

Альтернатива: [Render](https://render.com) → New → Background Worker → тот же Dockerfile и переменная `BOT_TOKEN`.

## Важно

- Токен бота нигде не хранится в коде: только в переменной окружения `BOT_TOKEN` (или в `bot/.env`, который не коммитится). Если токен утёк — отзови его у @BotFather командой `/revoke`.
