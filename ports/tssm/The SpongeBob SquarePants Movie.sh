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

GAMEDIR="/$directory/ports/tssm"
cd "$GAMEDIR"

> "$GAMEDIR/log.txt" && exec > >(tee "$GAMEDIR/log.txt") 2>&1

mkdir -p "$GAMEDIR/cache"
export XDG_CACHE_HOME="$GAMEDIR/cache"
export MESA_SHADER_CACHE_DIR="$GAMEDIR/cache"
export SDL_GAMECONTROLLERCONFIG="$sdl_controllerconfig"

if [ ! -f "$GAMEDIR/disc/sys/main.dol" ] || [ ! -f "$GAMEDIR/disc/sys/fst.bin" ] || [ ! -f "$GAMEDIR/disc/sys/boot.bin" ] || [ ! -d "$GAMEDIR/disc/files" ]; then
  if [ ! -f "$GAMEDIR/runtime/nxextract/tssm-extract" ]; then
    pm_message "Missing game data in $GAMEDIR/disc and extractor not found."
    sleep 5
    pm_finish
    exit 1
  fi
  if [ -f "$GAMEDIR/runtime/nxextract/nxextract-ui" ]; then
    "$GAMEDIR/runtime/nxextract/tssm-extract" \
      --game-dir "$GAMEDIR" \
      --ui "$GAMEDIR/runtime/nxextract/nxextract-ui" \
      --title "The SpongeBob SquarePants Movie" \
      --version "v1.0"
  else
    "$GAMEDIR/runtime/nxextract/tssm-extract" \
      --game-dir "$GAMEDIR" \
      --title "The SpongeBob SquarePants Movie" \
      --version "v1.0"
  fi
  if [ ! -f "$GAMEDIR/disc/sys/main.dol" ]; then
    pm_message "Extraction failed. Check log.txt."
    sleep 5
    pm_finish
    exit 1
  fi
fi

$GPTOKEYB "tssm" &
pm_platform_helper "$GAMEDIR/tssm"
"$GAMEDIR/tssm" "$GAMEDIR/disc"

pm_finish
