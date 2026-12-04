# Неиспользуемые файлы (удалены из проекта)
Ни на один из них нет ссылок из index.html, JS, CSS или Edge Function.

| Файл | Почему мёртвый |
|---|---|
| assets/admin.css, assets/player.css, assets/skin.css, assets/fotmob.css | не подключены ни в index.html, ни из JS |
| assets/style.css, assets/style.css.txt | старый стиль, заменён zone.min.css / qara-ui.css (.txt — копия) |
| assets/photos.json | 48 КБ, никем не читается (остался от tools/photos) |
| assets/stars/Vvv | пустой файл-мусор (1 байт) |
| assets/mark.png, assets/mark-white.png, assets/logo.png, assets/logo-white.png | старый логотип; теперь вордмарк в CSS |
| assets/icon-48.png, assets/icon-96.png | не упоминаются нигде |
| assets/logos/bl-w.svg | неиспользуемый белый вариант |
| assets/bl.svg, cl.svg, fl.svg, nl.svg, pl.svg, sa.svg (корень assets) | дубли assets/logos/*, приложение берёт из logos/ |
| tools/photos/*.py | разовые скрипты сбора фото, к сайту не относятся |
| index.html → assets/logofix.js | ссылка на несуществующий файл (404 при каждой загрузке) — убрана |
