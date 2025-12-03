#!/bin/bash

# 1. Пути и изоляция
export PROJECT_DIR="/Users/ksetrin/Work/idle-interview-defense"
export CLAUDE_CONFIG_DIR="$PROJECT_DIR/.claude-data"
export OMC_BIN="$PROJECT_DIR/omc/node_modules/.bin/omc"

# Автоматическая инициализация окружения OMC для текущего проекта
if [ ! -d "$CLAUDE_CONFIG_DIR" ] || [ ! -e "$PROJECT_DIR/omc" ]; then
    echo "📦 Инициализация окружения OMC для проекта idle-interview-defense..."
    
    # Создаем необходимые директории
    mkdir -p "$CLAUDE_CONFIG_DIR/hud/lib"
    
    # Создаем симлинки на общие ресурсы из frozi
    if [ -d "/Users/ksetrin/Work/frozi" ]; then
        echo "🔗 Создание симлинков на OMC и плагины из frozi..."
        ln -sf "/Users/ksetrin/Work/frozi/omc" "$PROJECT_DIR/omc"
        ln -sf "/Users/ksetrin/Work/frozi/.claude-data/plugins" "$CLAUDE_CONFIG_DIR/plugins"
        
        # Копируем конфигурационные файлы HUD
        cp "/Users/ksetrin/Work/frozi/.claude-data/settings.json" "$CLAUDE_CONFIG_DIR/settings.json"
        cp "/Users/ksetrin/Work/frozi/.claude-data/hud/omc-hud.mjs" "$CLAUDE_CONFIG_DIR/hud/omc-hud.mjs"
        cp "/Users/ksetrin/Work/frozi/.claude-data/hud/lib/config-dir.mjs" "$CLAUDE_CONFIG_DIR/hud/lib/config-dir.mjs"
        echo "✅ Инициализация успешно завершена!"
    else
        echo "⚠️  Внимание: Исходный проект frozi не найден. Не удалось настроить симлинки."
    fi
fi

# Добавляем локальный OMC в PATH
export PATH="$PROJECT_DIR/omc/node_modules/.bin:$PATH"

cd "$PROJECT_DIR"

# Функция для открытия HUD в новой вкладке (теперь путь железный)
run_hud() {
    HUD_SCRIPT="$CLAUDE_CONFIG_DIR/hud/omc-hud.mjs"
    osascript -e "tell application \"Terminal\"
        activate
        do script \"cd $PROJECT_DIR && export CLAUDE_CONFIG_DIR=$CLAUDE_CONFIG_DIR && node $HUD_SCRIPT\"
    end tell"
}

# 2. Запуск
echo "🚀 Запуск мониторинга (HUD)..."
run_hud

echo "🤖 Запуск Claude Code..."
# Запускаем основную сессию. Благодаря CLAUDE_CONFIG_DIR
# Клод сам увидит настройки из settings.json и подтянет статус-бар.
$OMC_BIN
