# WME Recent Highlights (RPSH 🕵️)

[![Install from Greasy Fork](https://img.shields.io/badge/Install%20from-Greasy%20Fork-670000?style=for-the-badge&logo=greasyfork&logoColor=white)](https://greasyfork.org/ru/scripts/609382-wme-recent-highlights)

| **General selection by editor rank** | **General selection by lock level** |
| :---: | :---: |
| <a href="https://raw.githubusercontent.com/Autotourist/WME-Recent-Highlights/773b24c639f8a0ddf08b7fb4610ddafbc227af8d/RPSH-editor_levels.png"><img src="https://raw.githubusercontent.com/Autotourist/WME-Recent-Highlights/773b24c639f8a0ddf08b7fb4610ddafbc227af8d/RPSH-editor_levels.png" width="100%"></a> | <a href="https://raw.githubusercontent.com/Autotourist/WME-Recent-Highlights/773b24c639f8a0ddf08b7fb4610ddafbc227af8d/RPSH-lock_levels.png"><img src="https://raw.githubusercontent.com/Autotourist/WME-Recent-Highlights/773b24c639f8a0ddf08b7fb4610ddafbc227af8d/RPSH-lock_levels.png" width="100%"></a> |
| **Selection of a specific editor** | **Selection of places** |
| <a href="https://raw.githubusercontent.com/Autotourist/WME-Recent-Highlights/773b24c639f8a0ddf08b7fb4610ddafbc227af8d/RPSH-personally.png"><img src="https://raw.githubusercontent.com/Autotourist/WME-Recent-Highlights/773b24c639f8a0ddf08b7fb4610ddafbc227af8d/RPSH-personally.png" width="100%"></a> | <a href="https://raw.githubusercontent.com/Autotourist/WME-Recent-Highlights/773b24c639f8a0ddf08b7fb4610ddafbc227af8d/RPSH-places.png"><img src="https://raw.githubusercontent.com/Autotourist/WME-Recent-Highlights/773b24c639f8a0ddf08b7fb4610ddafbc227af8d/RPSH-places.png" width="100%"></a> |

🌐 **Languages:** [English](#english) | [Русский](#русский)

## English

### 📌 Overview

**WME Recent Highlights** is a userscript for the **Waze Map Editor (WME)** that visually highlights recently created or modified road segments and places (POI & RPP) directly on the map. With flexible filters by date, editor level, lock level, and specific editors on screen, it is an ideal tool for monitoring unnotified edits in your area of responsibility.

### ✨ Features

* **Editors on Screen Filter:** Automatically collects all editors whose edits are currently visible in your viewport.

  * **Only This:** Displays edits made exclusively by the selected editor (temporarily disables level checkboxes to show all their edits regardless of rank).

  * **Hide This:** Displays everyone's edits *except* the selected editor.

  * **Auto-Reset:** Automatically resets to `-- All Editors (No Filter) --` if you pan to an area where the selected editor has no visible edits.

* **Date Filter:** Toggleable filter with a slider from **1 to 90 days** (disable it to view all matching objects regardless of edit date).

* **Dual-Mode Multi-Level Filter (`L1`–`L6`):**

  * **EDITOR LEVELS:** Filters objects by the rank of the editor who made the last edit or created the object (Waze Staff and ranks above 6 are grouped into `L6`).

  * **LOCK LEVELS:** Filters objects by their own lock level (disables the specific editor filter).

* **Custom Highlights & Visual Markers:**

  * **Road Segments:** Highlighted with a thick, semi-transparent line in **Red** or **Blue**.

  * **Places (POI / RPP):** Marked with a green **"N"** pin (New) or an orange **"U"** pin (Updated).

* **Live Stats & Local Caching:** Scans the visible map every second (automatically pauses below zoom level 11 to maintain performance) and caches editor names/ranks in `localStorage`.

* **Production & Beta Support:** Works on both standard WME and Beta WME.

### 🚀 Installation

1. Install the [Tampermonkey](https://www.tampermonkey.net/) browser extension (Chrome, Edge, Firefox, Opera).

2. Click the button below to install the script from Greasy Fork:

   [![Install WME Recent Highlights](https://img.shields.io/badge/Install-WME%20Recent%20Highlights-670000?style=for-the-badge&logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/609382-wme-recent-highlights)

3. Open or refresh **Waze Map Editor (WME)**. A new **RPSH 🕵️** tab will appear in the left-side panel.

> **Note:** The script uses the `WazeWrap` library, which is loaded automatically via `@require`.

### 💡 Usage Scenarios

* **Reviewing Beginner Edits:** Set Date Filter to `7 days` → select `EDITOR LEVELS` → check only `L1`.

* **Finding Unlocked Roads:** Uncheck `Date Filter` → select `LOCK LEVELS` → check `L1` and `L2` → enable only `Show Segments Highlights`.

* **Tracking a Specific Editor:** Select their username in `EDITORS ON SCREEN` → choose `Only This` to isolate all their edits on the map.

### ⚠️ Notes & Troubleshooting

* **Nothing is highlighted?** Make sure you are zoomed in to **level 11 or closer**, or try unchecking `Date Filter` to verify there are edits in the current area.

* **Residential Places (RPP) & Editor Filter:** Due to Waze core privacy settings, RPP creators are hidden until you manually open their history, so RPPs will not be highlighted when filtering by a specific editor.

### 📄 License & Info

* **Author:** Autotourist

* **Version:** `2026.06.10.1`

* **License:** `GPL-3.0-or-later`

* **Repository:** [github.com/Autotourist/WME-Recent-Highlights](https://github.com/Autotourist/WME-Recent-Highlights)

## Русский

### 📌 Описание

**WME Recent Highlights** — это пользовательский скрипт для **Waze Map Editor (WME)**, который визуально подсвечивает на карте недавно созданные или изменённые сегменты дорог и места (POI и RPP). Благодаря гибким фильтрам по дате, уровню редактора, уровню блокировки и конкретным пользователям, скрипт отлично подходит для отслеживания неконтролируемых правок в вашей зоне ответственности.

### ✨ Возможности

* **Фильтр «EDITORS ON SCREEN» (Редакторы на экране):** Автоматически собирает ники всех редакторов, чьи правки видны в текущем окне карты.

  * **Only This:** Показывает правки исключительно выбранного редактора (галочки уровней временно отключаются, чтобы показать все его правки независимо от ранга).

  * **Hide This:** Показывает правки всех, *кроме* выбранного редактора.

  * **Автосброс:** Если сдвинуть карту туда, где нет правок выбранного пользователя, фильтр автоматически сбросится на `-- All Editors (No Filter) --`.

* **Фильтр по дате (Date Filter):** Включаемый фильтр с ползунком от **1 до 90 дней** (при снятой галочке отображаются все подходящие объекты независимо от давности правок).

* **Два режима фильтрации по уровням (`L1`–`L6`):**

  * **EDITOR LEVELS:** Фильтрует объекты по уровню редактора, внёсшего последнюю правку или создавшего объект (сотрудники Waze / Staff и уровни выше 6 приравнены к `L6`).

  * **LOCK LEVELS:** Фильтрует объекты по уровню их собственной блокировки (список выбора редактора при этом отключается).

* **Наглядная подсветка на карте:**

  * **Сегменты дорог:** Выделяются толстой полупрозрачной линией **красного (Red)** или **синего (Blue)** цвета.

  * **Места (POI / RPP):** Отмечаются зелёной иконкой с буквой **«N»** (New — новое) или оранжевой с буквой **«U»** (Updated — обновлённое).

* **Статистика и кэширование:** Сканирует видимую область каждую секунду (приостанавливается на зуме ниже 11 во избежание тормозов) и сохраняет базу редакторов (`Known Editors`) в `localStorage`.

* **Поддержка Production и Beta:** Работает как в основном WME, так и в Beta WME.

### 🚀 Установка

1. Установите расширение [Tampermonkey](https://www.tampermonkey.net/) для вашего браузера (Chrome, Edge, Firefox, Opera).

2. Нажмите на кнопку ниже, чтобы установить скрипт с Greasy Fork:

   [![Установить с Greasy Fork](https://img.shields.io/badge/Установить%20с-Greasy%20Fork-670000?style=for-the-badge&logo=greasyfork&logoColor=white)](https://greasyfork.org/ru/scripts/609382-wme-recent-highlights)

3. Откройте или обновите **Waze Map Editor (WME)** — в левой панели появится вкладка **RPSH 🕵️**.

> **Примечание:** Скрипт использует библиотеку `WazeWrap`, которая подгружается автоматически.

### 💡 Сценарии использования

* **Проверка работы новичков:** Установите период `7 дней` → выберите `EDITOR LEVELS` → оставьте галочку только на `L1`.

* **Поиск незалоченных дорог:** Снимите галочку `Date Filter` → выберите `LOCK LEVELS` → отметьте `L1` и `L2` → оставьте включённым только `Show Segments Highlights`.

* **Контроль за конкретным редактором:** Выберите его ник в списке `EDITORS ON SCREEN` → включите `Only This`, чтобы видеть на карте только его правки.

### ⚠️ Особенности и решение проблем

* **Ничего не подсвечивается?** Убедитесь, что карта приближена до **11-го уровня зума или ближе**, либо попробуйте временно снять галочку `Date Filter`.

* **Места проживания (RPP) и поиск по редактору:** Из-за настроек приватности ядра Waze авторы RPP скрыты до ручного открытия истории объекта, поэтому при фильтрации по конкретному редактору такие места не подсвечиваются.

### 📄 Лицензия и информация

* **Автор:** Autotourist

* **Версия:** `2026.06.10.1`

* **Лицензия:** `GPL-3.0-or-later`

* **Репозиторий:** [github.com/Autotourist/WME-Recent-Highlights](https://github.com/Autotourist/WME-Recent-Highlights)
