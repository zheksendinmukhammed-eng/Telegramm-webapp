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

## Деплой бесплатно: Koyeb (15 минут, без карты)

1. Зайди на [koyeb.com](https://koyeb.com) → Sign up через GitHub.
2. **Create Service** (или Overview → Create App) → **GitHub** → выбери репозиторий `Telegramm-webapp`, ветка `main`.
3. Билдер определится сам: **Dockerfile** (он в корне репозитория).
4. **Instance:** Free, **Exposed port:** `8000` (HTTP) — бот сам поднимает keep-alive сервер на этом порту.
5. **Environment Variables** → добавь `BOT_TOKEN` = токен от @BotFather.
6. **Deploy** → ждёшь сборку ~3 минуты. В логах должно появиться `Бот запущен (long polling)`.
7. Проверь: `/start` в Telegram отвечает меню конвертации.
8. Бесплатный инстанс засыпает без HTTP-запросов. Разбудим пингом:
   - зайди на [uptimerobot.com](https://uptimerobot.com) → бесплатный аккаунт;
   - **Add New Monitor** → тип HTTP(s) → вставь адрес сервиса из Koyeb (вида `https://имя-xxx.koyeb.app`) → интервал 5 минут.
9. Готово: бот живёт 24/7 бесплатно. Сообщения, присланные пока он спал, не теряются — бот обработает их сразу после пробуждения (первый ответ при холодном старте ~30-60 секунд).

## Альтернатива: Render

Тоже бесплатно, но только для типа сервиса **Web Service** (не Background Worker — он платный): [render.com](https://render.com) → New + → Web Service → репозиторий → Root Directory оставить пустым, Runtime Docker, Instance Free → переменная `BOT_TOKEN` → дальше UptimeRobot, как выше.

## Важно

- Токен бота нигде не хранится в коде: только в переменной окружения `BOT_TOKEN` (или в `bot/.env`, который не коммитится). Если токен утёк — отзови его у @BotFather командой `/revoke`.
