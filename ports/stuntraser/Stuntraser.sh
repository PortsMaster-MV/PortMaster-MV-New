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

GAMEDIR=/$directory/ports/stuntraser/
cd $GAMEDIR

> "$GAMEDIR/log.txt" && exec > >(tee "$GAMEDIR/log.txt") 2>&1

export SDL_GAMECONTROLLERCONFIG="$sdl_controllerconfig"

# Extract data from a matching cartridge on first launch.
if [ ! -f cart.dat ]; then
  for rom in *.[sS][fFmM][cC]; do
    [ -f "$rom" ] || continue
    python3 extract_assets.py "$rom" . && break
  done
fi
if [ ! -f cart.dat ]; then
  pm_show_error "Place your Stunt Race FX (USA) (Rev 1) .sfc or .smc in ports/stuntraser." --title "Stuntraser"
  pm_finish
  exit 1
fi

BIN="stuntraser.${DEVICE_ARCH}"
$GPTOKEYB "$BIN" &
pm_platform_helper "$GAMEDIR/$BIN"
"./$BIN" "$@"
status=$?
pm_finish
exit "$status"
