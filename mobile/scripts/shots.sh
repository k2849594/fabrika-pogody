#!/bin/bash
# Ставит собранное приложение в симулятор и снимает экраны: shots.sh <App.app> <симулятор> <папка> [секунд на запуск]
set -euo pipefail
APP=$1; DEV=$2; OUT=$3; WAIT=${4:-12}; ID=io.github.k2849594.fabrikapogody
mkdir -p "$OUT"
xcrun simctl boot "$DEV" || true
xcrun simctl bootstatus "$DEV" -b >/dev/null
xcrun simctl status_bar "$DEV" override --time 9:41 --batteryState charged --batteryLevel 100 --wifiBars 3 --cellularBars 4
snap(){ # имя, страница, светлая/тёмная тема
  xcrun simctl terminate "$DEV" $ID 2>/dev/null || true
  xcrun simctl ui "$DEV" appearance "$3"
  python3 - "$APP/capacitor.config.json" "$2" <<'P'
import json,sys
c=json.load(open(sys.argv[1]));c.setdefault('server',{})['appStartPath']=sys.argv[2];json.dump(c,open(sys.argv[1],'w'),ensure_ascii=False)
P
  codesign -f -s - "$APP" 2>/dev/null
  xcrun simctl install "$DEV" "$APP"
  xcrun simctl launch "$DEV" $ID
  sleep "$WAIT"
  xcrun simctl io "$DEV" screenshot --type=jpeg "$OUT/$1.jpg"
}
# Первый запуск: новый игрок
WAIT=30 snap 0-first index.html light
# Прогресс из резервной копии: проверяем восстановление на чистом хранилище
xcrun simctl terminate "$DEV" $ID || true
xcrun simctl uninstall "$DEV" $ID
xcrun simctl install "$DEV" "$APP"
xcrun simctl spawn "$DEV" defaults write $ID CapacitorStorage.wf-backup -string "$(cat "$(dirname "$0")/demo-progress.json")"
snap 1-home index.html light
snap 2-local local.html light
snap 3-map level2.html light
snap 4-workshop 'phenomena.html' light
snap 5-continents continents.html light
snap 6-route route.html light
snap 7-guide aviation.html dark
snap 8-settings 'index.html#wfApp' light
xcrun simctl shutdown "$DEV"
