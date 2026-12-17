import os

try:
    from dotenv import load_dotenv

    load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))
except ImportError:
    pass


BOT_TOKEN = os.environ.get("BOT_TOKEN", "")

FREE_LIMIT_MB = 20
STAR_DONATE_AMOUNT = 5

DONATE_TITLE = "Поддержать бота"
DONATE_DESCRIPTION = "Спасибо! Донат помогает платить за хостинг и развивать бота."
DONATE_PAYLOAD = "donate-stars"
