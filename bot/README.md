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
# из корня репозитория (не из папки bot)
python -m venv .venv && source .venv/bin/activate
pip install -r bot/requirements.txt
cp bot/.env.example bot/.env   # и вставь токен от @BotFather в bot/.env
BOT_TOKEN=твой_токен python -m bot.main
```

## Деплой бесплатно: Render + UptimeRobot (15 минут, без карты)

1. Зайди на [render.com](https://render.com) → Sign up через GitHub.
2. **New +** → **Web Service** → подключи репозиторий `Telegramm-webapp`.
3. Настройки:
   - **Root Directory:** оставь **пустым** (Dockerfile уже в корне репозитория)
   - **Runtime:** Docker
   - **Instance Type:** Free
4. **Environment Variables** → добавь `BOT_TOKEN` = токен от @BotFather.
5. **Create Web Service** → ждёшь сборку ~3 минуты.
6. В логах должно появиться `Бот запущен (long polling)` — значит, работает. Теперь `/start` в Telegram отвечает меню.
7. Бот работает, но бесплатный инстанс засыпает через 15 минут без HTTP-запросов. Разбудим пингом:
   - зайди на [uptimerobot.com](https://uptimerobot.com) → бесплатный аккаунт;
   - **Add New Monitor** → тип HTTP(s) → вставь адрес из Render (вида `https://твое-имя.onrender.com`) → интервал 5 минут.
8. Готово: бот живёт 24/7 бесплатно. При холодном старте первый ответ может занять ~30-60 секунд.

## Альтернатива: Railway

Railway больше не бесплатен после триала (~$5/мес): [railway.com](https://railway.com) → Deploy from GitHub repo → Root Directory `bot` → Variables → `BOT_TOKEN`. Сон не нужен, бот отвечает мгновенно.

## Важно

- Токен бота нигде не хранится в коде: только в переменной окружения `BOT_TOKEN` (или в `bot/.env`, который не коммитится). Если токен утёк — отзови его у @BotFather командой `/revoke`.
