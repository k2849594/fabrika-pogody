# Приложение «Фабрика погоды» для iPhone и iPad

Страницы игры берутся из корня репозитория при сборке, отдельной копии нет. Приложение добавляет к ним `src/native.js`: вибрацию, ежедневный «Заказ дня», «Поделиться» и резервную копию прогресса. Основа: [Capacitor](https://capacitorjs.com).

- `scripts/build.mjs` собирает `www/`. Список страниц берётся из `FILES` в `../sw.js`.
- `ios/` — проект Xcode. `scripts/icons.cjs` рисует иконку и заставку из `src/icon.svg`.
- `scripts/shots.sh` снимает экраны в симуляторе. Это же делает GitHub Actions при каждом изменении (`.github/workflows/ios.yml`).
- `store/app-store.md` — тексты и ответы для App Store Connect.

Собрать у себя (Mac, Xcode 27, Node 24): `npm ci && npm run sync`, затем открыть `ios/App/App.xcodeproj`.

## Отправка в TestFlight

Нужен аккаунт Apple Developer Program.

1. В App Store Connect создать приложение с идентификатором `io.github.k2849594.fabrikapogody`. После первой отправки сборки его уже не сменить.
2. Там же, в Users and Access → Integrations, создать ключ с ролью Admin.
3. В репозитории, Settings → Secrets and variables → Actions, добавить секреты `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` (содержимое файла .p8) и `APPLE_TEAM_ID`. Не присылать ключ в чат и не класть в репозиторий.
4. Actions → «Приложение для iPhone» → Run workflow, отметить «Отправить сборку в TestFlight».
