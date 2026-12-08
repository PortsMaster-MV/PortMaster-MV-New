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

# Variables
GAMEDIR="/$directory/ports/zeldadoi"

> "$GAMEDIR/log.txt" && exec > >(tee "$GAMEDIR/log.txt") 2>&1

# Keep pending files from an interrupted save for recovery.
for pending in saves/Users_Temp saves/Users_ZDLF_RunSeed_{New,Previous}_v{2,3}; do
  if [[ -e "$GAMEDIR/$pending" || -L "$GAMEDIR/$pending" ]]; then
    pm_message 'An interrupted save is pending. Keep the saves folder and report the issue.'
    exit 2
  fi
done
# The finished game file exceeds PortMaster's per-file limit.
if [[ -f "$GAMEDIR/gamedata.gz" ]]; then
  echo 'Preparing game data from gamedata.gz.'
  if ! (
    cd "$GAMEDIR" &&
      stage=$(mktemp ./.zeldadoi.port.XXXXXX) || exit 1
    if ! gzip -dc gamedata.gz > "$stage" || [[ ! -s "$stage" ]] || ! mv -fT -- "$stage" zeldadoi.port; then
      rm -f -- "$stage"
      exit 1
    fi
  ) || ! sync || ! rm -f "$GAMEDIR/gamedata.gz"; then
    pm_message 'Could not prepare game data. Check free space or reimport zeldadoi.zip.'
    exit 2
  fi
fi
if [[ ! -f "$GAMEDIR/zeldadoi.port" || ! -s "$GAMEDIR/zeldadoi.port" ]]; then
  pm_message 'Game data is missing or empty. Reimport zeldadoi.zip in PortMaster.'
  exit 2
fi

cd "$GAMEDIR"
$ESUDO chmod +x "$GAMEDIR/gmloadernext.aarch64"

# Exports
export LD_LIBRARY_PATH="/usr/lib:$LD_LIBRARY_PATH"
export SDL_GAMECONTROLLERCONFIG="$sdl_controllerconfig"

# RunSeed New Game uses these IDs to claim the slot. Use OS entropy
# so profile identity generation never consumes gameplay RNG.
tokens=$(od -An -v -tx1 -N160 /dev/urandom) || tokens=
tokens=${tokens//[[:space:]]/}
# Catch short entropy reads here. New Game checks ID format and uniqueness.
if [[ ${#tokens} -ne 320 ]]; then
  pm_message 'Could not prepare seeded profile identities.'
  exit 2
fi
for slot in {0..4}; do
  token=${tokens:slot*64:64}
  export "ZELDADOI_DETERMINISTIC_PROFILE_ID_SLOT_$slot=$token"
done

# oSave and oQuit use this role for the RunSeed save-and-quit path.
export ZELDADOI_POST_CONTINUE_TENT_ROLE_V1=save

# Launch the game
$GPTOKEYB "gmloadernext.aarch64" &
pm_platform_helper "$GAMEDIR/gmloadernext.aarch64"
LD_LIBRARY_PATH="$GAMEDIR/libs.aarch64:$LD_LIBRARY_PATH" \
LD_PRELOAD="./libs.aarch64/libzeldadoi_frameskip.so${LD_PRELOAD:+:$LD_PRELOAD}" \
  ./gmloadernext.aarch64 -c "$GAMEDIR/gmloader.json"

pm_finish
