#!/bin/bash

XDG_DATA_HOME=${XDG_DATA_HOME:-$HOME/.local/share}

if [ -d "/opt/system/Tools/PortMaster/" ]; then
  controlfolder="/opt/system/Tools/PortMaster"
elif [ -d "/opt/tools/PortMaster/" ]; then
  controlfolder="/opt/tools/PortMaster"
elif [ -d "$XDG_DATA_HOME/PortMaster/" ]; then
  controlfolder="$XDG_DATA_HOME/PortMaster"
else
  controlfolder="/roms/ports/PortMaster"
fi

source $controlfolder/control.txt
[ -f "${controlfolder}/mod_${CFW_NAME}.txt" ] && source "${controlfolder}/mod_${CFW_NAME}.txt"
get_controls

GAMEDIR="/$directory/ports/ikachan"
cd "$GAMEDIR"

> "$GAMEDIR/log.txt" && exec > >(tee "$GAMEDIR/log.txt") 2>&1

mkdir -p "$GAMEDIR/gamedata"
chmod +x "$GAMEDIR/ikachan.aarch64"

# The game checks for the original assets on startup and extracts them from
# gamedata/ itself on first launch; no separate setup step is needed.

mkdir -p "$GAMEDIR/conf"
for f in Ika.state Ika.rec; do touch "$GAMEDIR/conf/$f"; done
[ -f "$GAMEDIR/conf/config.ini" ] || cp "$GAMEDIR/config.ini" "$GAMEDIR/conf/config.ini"
bind_files "$GAMEDIR/Ika.state" "$GAMEDIR/conf/Ika.state"
bind_files "$GAMEDIR/Ika.rec" "$GAMEDIR/conf/Ika.rec"
bind_files "$GAMEDIR/config.ini" "$GAMEDIR/conf/config.ini"

export SDL_GAMECONTROLLERCONFIG="$sdl_controllerconfig"

$GPTOKEYB2 "$GAMEDIR/ikachan.aarch64" -x &
pm_platform_helper "$GAMEDIR/ikachan.aarch64"
"$GAMEDIR/ikachan.aarch64"

pm_finish
