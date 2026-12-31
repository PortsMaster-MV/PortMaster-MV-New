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

source "$controlfolder/control.txt"
[ -f "${controlfolder}/mod_${CFW_NAME}.txt" ] && source "${controlfolder}/mod_${CFW_NAME}.txt"

get_controls
GAMEDIR=/$directory/ports/sanctuaryunbound/
cd "$GAMEDIR"

> "$GAMEDIR/log.txt" && exec > >(tee "$GAMEDIR/log.txt") 2>&1

export D2_SAVE_DIR="$GAMEDIR/save"
# Do not create a new profile before importing the previous installation.
source "$GAMEDIR/migrate-saves" || exit 1
mkdir -p "$D2_SAVE_DIR"

export SDL_GAMECONTROLLERCONFIG="$sdl_controllerconfig"
export D2_HANDHELD_EXIT=1
export D2_LOAD_TIMINGS=1

# Accept both loose files and the packed game archive.
if [ ! -f "data/global/palette/act1/pal.dat" ] && [ ! -f "data.zip" ]; then
  pm_message "Game data missing. See the port's README.md."
  pm_finish
  exit 1
fi

chmod +x ./sanctuaryunbound.aarch64

# Native Start + Select also works without gptokeyb2.
if [ -n "$GPTOKEYB2" ]; then
  $GPTOKEYB2 "sanctuaryunbound.aarch64" &
fi
pm_platform_helper "$GAMEDIR/sanctuaryunbound.aarch64"
./sanctuaryunbound.aarch64 --fullscreen
pm_finish
