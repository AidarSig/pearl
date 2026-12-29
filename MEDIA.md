# Реестр локальных изображений

Размеры после оптимизации, 1 КБ = 1024 байта. Все пути указаны относительно `public/images/`.

| Файл | Источник | Пиксели | КБ |
| --- | --- | --- | ---: |
| hero-main.webp | IMG_1882.JPG | 1280×715 | 32,3 |
| hero-pearl-vertical.webp | IMG_1878.JPG | 1031×1280 | 74,2 |
| emblem-pearl.webp | IMG_1877.JPG | 1267×1280 | 198,2 |
| poster-source.webp | IMG_1876.JPG | 960×1280 | 198,1 |

В папке `input/` нет названий вида `image_*.jpg`. Главный кадр, вертикальная раковина и эмблема определены по сюжету. Для превью выбрана афиша, соответствующая кадру из присланного видео. Подтвердить выбор перед публикацией. Оригиналы не изменялись.

## Варианты эмблемы

Маски вырезаются из emblem-pearl.webp в scripts/media.mjs. Полная круглая эмблема emblem-pearl-round.webp имеет размер 600 × 600 px и весит 99,6 КБ. Центральная раковина без букв для шапки и вкладки браузера сохранена в public/favicon.png, 128 × 128 px, 11,9 КБ.

## Товары

Карточки сопоставлены по имени основного изображения из атрибута data-product-img в сохранённой странице. Локальные WebP в `catalog/` получены с [сайта производителя](https://lenomprofessional.ru/catalog). Готовые оптимизированные WebP шириной 600 px сохранены без повторного сжатия, крупные уменьшены до 900 px. Пропорции сохранены.

| Товар | Файл | Пиксели | КБ |
| --- | --- | --- | ---: |
| Воск регенерирующий | regenerating-wax.webp | 600×749 | 20.3 |
| Воск для ногтей | nail-wax.webp | 600×800 | 25.3 |
| Воск-баттер | wax-butter.webp | 600×800 | 22.5 |
| Воск профилактический | preventive-wax.webp | 600×600 | 15.6 |
| Гель - скраб | gel-scrub.webp | 600×899 | 31.4 |
| Гель регенерирующий | regenerating-gel.webp | 600×800 | 24.0 |
| Гель для ногтей | nail-gel.webp | 600×800 | 30.6 |
| Сыворотка регенерирующая | serum-regenerating.webp | 600×749 | 29.8 |
| Сыворотка для ногтей и кожи | serum-for-nails-and-skin.webp | 600×749 | 18.3 |
| Крем регенерирующий | regenerating-cream.webp | 600×800 | 27.0 |
| Крем профилактический | cream-prophylactic.webp | 600×899 | 21.0 |
| Масло для ногтей и кожи | oil-for-nails-and-skin.webp | 600×800 | 27.2 |
| Масло - баттер | oil-butter.webp | 600×800 | 14.6 |
| Масло - флюид | fluid-oil.webp | 600×899 | 22.7 |
| Размягчитель - спрей | spray-softener.webp | 600×600 | 19.6 |
| Размягчитель - пенка | softener-foam.webp | 600×749 | 15.4 |
| Размягчитель - ремувер | soft-remover.webp | 900×1143 | 25.9 |
| Размягчитель - гель для удаления кутикулы | cuticle-softener-gel.webp | 600×600 | 17.8 |
| Размягчитель ногтевой пластины HOME | home-nail-softener.webp | 900×1125 | 41.8 |
| Размягчитель ногтевой пластины PROF | prof-nail-softener.webp | 900×1066 | 40.2 |
| Лосьон - антиперспирант | antiperspirant-lotion.webp | 900×900 | 25.0 |
| Пудра - антиперспирант | powder-antiperspirant.webp | 900×1125 | 44.1 |
| Пудра для маникюра и педикюра | powder-for-manicure-and-pedicure.webp | 900×1097 | 39.7 |
| Лосьон - антиперспирант профилактический | preventive-antiperspirant-lotion.webp | 900×1115 | 34.2 |
| Пудра - антиперспирант профилактический | preventive-antiperspirant-powder.webp | 600×749 | 39.0 |
| Гель прополисный | propolis-gel.webp | 900×1125 | 31.6 |
| Лосьон - прополисный | propolis-lotion.webp | 900×1125 | 34.2 |
| Пудра - присыпка регенерирующая | powder-regenerating.webp | 900×1125 | 31.9 |
| Гель жидкие перчатки | gel-liquid-gloves.webp | 600×749 | 29.6 |
| Мусс очищающий | cleansing-mousse.webp | 600×600 | 30.0 |
| Лосьон с антисептическим эффектом | lotion-with-antiseptic-effects.webp | 900×1125 | 46.9 |
| Сыворотка профилактическая | prophylactic-serum.webp | 600×600 | 23.6 |
| Сыворотка для роста бровей и ресниц | eyelash-growth-serum.webp | 600×899 | 28.6 |
| Воск для полировки | wax-for-polishing.webp | 600×899 | 31.0 |
| Пудра для полировки | powder-for-polishing.webp | 900×1350 | 50.4 |
| Гель-мыло Шаг 1 | gel-soap-step-1.webp | 900×1350 | 54.2 |
| Крем-дезодорант Шаг 2 | deodorant-cream-step-2.webp | 600×899 | 47.3 |
| Крем Парафин холодный | paraffin-cream.webp | 900×1201 | 60.6 |
| Крем-венотоник | venotonic-cream.webp | 900×1200 | 41.2 |
| Гель-мыло с экстрактом ромашки | gel-soap-with-chamomile-extract.webp | 900×1125 | 31.6 |
| Пенка восстанавливающая для умывания | regenerating-foam-for-washing.webp | 900×1125 | 34.6 |
| Тоник восстанавливающий для лица | regenerating-facial-tonic.webp | 900×1350 | 40.5 |
| Сыворотка восстанавливающая для лица | revitalizing-serum-for-the-face.webp | 600×800 | 26.0 |
| Крем восстанавливающий для лица | regenerating-face-cream.webp | 600×749 | 21.5 |
| Крем для век | eye-cream.webp | 900×1125 | 34.9 |
