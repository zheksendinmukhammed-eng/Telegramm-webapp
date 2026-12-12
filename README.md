# 🦫 Сливай капибар

Тупая и залипательная merge-игра: капаешь капибар в коробку, одинаковые сливаются в следующего по размеру зверя. Цель — вырастить **КИТИБАРУ** 🐋 и не дать коробку переполнить.

Цепочка эволюции:
🐁 Мокрая крыса → 🐹 Хомяк-фрилансер → 🐰 Пухляш → 🦫 КАПИБАРА → 🐷 ЖИРНАЯ КАПИБАРА → 🦛 ГИППОКАПИБАРА → 🐘 СЛОНОКАПИБАРА → 🦣 МАМОНТИБАРА → 🐋 КИТИБАРА

- Управление: мышка/палец — прицел, клик/отпускание — бросок. На клавиатуре: ← → и пробел.
- Есть лидерборд и кнопка «Похвастаться».

## Играть

Открой GitHub Pages этого репозитория (Settings → Pages, если ещё не включено). Игра — чистый ста́тик, билд не нужен.

## Глобальный лидерборд (необязательно, 5 минут)

По умолчанию топ хранится локально на устройстве игрока. Чтобы включить общий:

1. Создай бесплатный проект на [console.firebase.google.com](https://console.firebase.google.com).
2. Build → **Realtime Database** → Create Database → выбери режим тестирования.
3. Скопируй URL базы вида `https://ТВОЙ-ПРОЕКТ-default-rtdb.firebaseio.com` в `js/config.js` в поле `rtdbUrl` и закоммить.

Правила базы для игры (Realtime Database → Rules):

```json
{
  "rules": {
    "scores": {
      ".read": true,
      ".write": true,
      "$id": {
        ".validate": "newData.hasChildren(['name', 'score'])",
        "name": { ".validate": "newData.isString() && newData.val().length <= 16" },
        "score": { ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 1000000" }
      }
    }
  }
}
```

## Тесты

Headless smoke-тест (jsdom): загрузка → меню → игра → слияния → звук → настройки → лидерборд.

```bash
npm i jsdom
node tests/smoke.test.js
```

## Стек

Ванильный JS + [matter-js](https://github.com/liabru/matter-js) (вшит локально). Спрайты нарисованы кодом (canvas, без картинок). Никакого билда.

## Ассеты и лицензии

Всё свободное, указание авторства не требуется:

- Звуки — [Kenney](https://kenney.nl) (Interface Sounds, Impact Sounds), **CC0**: `audio/sfx/*`
- Фоновая музыка — «Running Happy» с [OpenGameArt](https://opengameart.org), **CC0**: `audio/music/running-happy.ogg`
- Резервные голоса («Amazing!», «Super!»…) сгенерированы [espeak-ng](https://github.com/espeak-ng/espeak-ng) (**GPL**, только генерация, сами WAV свободны); на устройствах с TTS используется системный мужской голос: `audio/voice/*`
