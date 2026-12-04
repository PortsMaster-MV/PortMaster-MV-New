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

# Adjust these to your paths and desired godot version
GAMEDIR=/$directory/ports/drmariomania
godot_runtime="godot_4.3.mono"
godot_executable="godot43.mono.$DEVICE_ARCH"
pck_filename="DrMarioMania.pck"

# Logging
> "$GAMEDIR/log.txt" && exec > >(tee "$GAMEDIR/log.txt") 2>&1

# Create directory for save files
CONFDIR="$GAMEDIR/conf/"
$ESUDO mkdir -p "${CONFDIR}"

# Mount Weston runtime
weston_dir=/tmp/weston
$ESUDO mkdir -p "${weston_dir}"
weston_runtime="weston_pkg_0.2"
if [ ! -f "$controlfolder/libs/${weston_runtime}.squashfs" ]; then
  if [ ! -f "$controlfolder/harbourmaster" ]; then
    pm_message "This port requires the latest PortMaster to run, please go to https://portmaster.games/ for more info."
    sleep 5
    exit 1
  fi
  $ESUDO $controlfolder/harbourmaster --quiet --no-check runtime_check "${weston_runtime}.squashfs"
fi
if [[ "$PM_CAN_MOUNT" != "N" ]]; then
    $ESUDO umount "${weston_dir}"
fi
$ESUDO mount "$controlfolder/libs/${weston_runtime}.squashfs" "${weston_dir}"

# Mount Godot runtime
godot_dir=/tmp/godot
$ESUDO mkdir -p "${godot_dir}"
if [ ! -f "$controlfolder/libs/${godot_runtime}.squashfs" ]; then
  if [ ! -f "$controlfolder/harbourmaster" ]; then
    pm_message "This port requires the latest PortMaster to run, please go to https://portmaster.games/ for more info."
    sleep 5
    exit 1
  fi
  $ESUDO $controlfolder/harbourmaster --quiet --no-check runtime_check "${godot_runtime}.squashfs"
fi
if [[ "$PM_CAN_MOUNT" != "N" ]]; then
    $ESUDO umount "${godot_dir}"
fi
$ESUDO mount "$controlfolder/libs/${godot_runtime}.squashfs" "${godot_dir}"

# Mount dotnet runtime
dotnet_dir=/tmp/dotnet
dotnet_runtime="dotnet-8.0.12"
$ESUDO mkdir -p "${dotnet_dir}"
if [ ! -f "$controlfolder/libs/${dotnet_runtime}.squashfs" ]; then
  if [ ! -f "$controlfolder/harbourmaster" ]; then
    pm_message "This port requires the latest PortMaster to run, please go to https://portmaster.games/ for more info."
    sleep 5
    exit 1
  fi
  $ESUDO $controlfolder/harbourmaster --quiet --no-check runtime_check "${dotnet_runtime}.squashfs"
fi
if [[ "$PM_CAN_MOUNT" != "N" ]]; then
    $ESUDO umount "${dotnet_dir}"
fi
$ESUDO mount "$controlfolder/libs/${dotnet_runtime}.squashfs" "${dotnet_dir}"

cd $GAMEDIR

# Godot looks for the C# data folder next to its binary, the runtime is read-only:
# run a copy from /tmp. hostfxr finds the dotnet root two folders above the binary.
dn_root=/tmp/dnroot
godot_run=$dn_root/g/r
mkdir -p "$godot_run"
ln -sfn "$dotnet_dir/host" "$dn_root/host"
ln -sfn "$dotnet_dir/shared" "$dn_root/shared"
cp "$godot_dir/$godot_executable" "$godot_run/"
chmod +x "$godot_run/$godot_executable"

# Only the game's own assemblies, the rest comes from the dotnet runtime.
# A x64 PE header (0x8664) is set to ARM64 (0xAA64) so that it loads on aarch64.
for d in data_*_x86_64; do
  new="$godot_run/${d/x86_64/arm64}"
  mkdir -p "$new"
  for f in "$d"/DrMario.dll "$d"/GodotSharp.dll; do
    cp "$f" "$new/"
    pe=$(od -An -t u4 -j 60 -N 4 "$new/${f##*/}" | tr -d ' ')
    [ "$(od -An -t x2 -j $((pe+4)) -N 2 "$new/${f##*/}" | tr -d ' ')" = "8664" ] &&
      printf '\144\252' | dd of="$new/${f##*/}" bs=1 seek=$((pe+4)) conv=notrunc 2>/dev/null
  done
  cat > "$new/DrMario.runtimeconfig.json" <<'JSON'
{
  "runtimeOptions": {
    "tfm": "net6.0",
    "rollForward": "LatestMajor",
    "framework": { "name": "Microsoft.NETCore.App", "version": "6.0.0" }
  }
}
JSON
  ln -sf "$(ls "$dotnet_dir"/host/fxr/*/libhostfxr.so | head -1)" "$new/"
done

# Start Controls GPTOKEYB
$GPTOKEYB2 "godot43.mono" -c "$GAMEDIR/drmariomania.ini" > /dev/null 2>&1 &

pm_platform_helper "$godot_run/$godot_executable"

# Start Westonpack and Godot
# Put CRUSTY_SHOW_CURSOR=1 after "env" if you need a mouse cursor
$ESUDO env WRAPPED_PRELOAD_PANFROST="$GAMEDIR/libcrusty.so" CRUSTY_BLOCK_INPUT=1 $weston_dir/westonwrap.sh headless noop kiosk crusty_x11egl \
XDG_DATA_HOME=$CONFDIR \
DOTNET_ROOT=$dotnet_dir DOTNET_ROLL_FORWARD=LatestMajor DOTNET_EnableWriteXorExecute=0 DOTNET_TieredPGO=0 \
$godot_run/$godot_executable \
--resolution ${DISPLAY_WIDTH}x${DISPLAY_HEIGHT} -f \
--rendering-driver opengl3_es --audio-driver ALSA --main-pack $GAMEDIR/gamedata/$pck_filename

#Clean up after ourselves
$ESUDO $weston_dir/westonwrap.sh cleanup
if [[ "$PM_CAN_MOUNT" != "N" ]]; then
$ESUDO umount "${weston_dir}"
$ESUDO umount "${godot_dir}"
$ESUDO umount "${dotnet_dir}"
fi

pm_finish
