## Notes

Thanks to Blizzard North and Blizzard Entertainment for creating Diablo II and Diablo II: Resurrected.

Sanctuary Unbound is an unofficial Diablo II port. It requires an ARM64 PortMaster handheld and game data from your own [Diablo II: Resurrected installation](https://us.shop.battle.net/en-us/product/diablo_ii_resurrected) or original Diablo II with Lord of Destruction.

## Source and credits

[Sanctuary Unbound](https://github.com/RoesMeister/sanctuary-unbound) is a fork of [d2port](https://github.com/rodrireddev/d2r-re-imagination) by rodrireddev and contributors. Thanks to The Phrozen Keep and the [D2MOO team](https://github.com/ThePhrozenKeep/D2MOO). The engine generates sequence tables from D2MOO's SequenceTbls.cpp and follows its reconstruction for map generation, monster AI, spawning, quests and items. See licenses/LICENSE-D2MOO.txt for details.

The Sanctuary Unbound fork became public on 14 December 2026. The upstream [source history from 19 October 2026](https://github.com/RoesMeister/sanctuary-unbound/blob/287eed0/THIRD-PARTY-NOTICES.md) already documents the D2MOO dependency.

## Compile

Use the [v0.604 source](https://github.com/RoesMeister/sanctuary-unbound/tree/v0.604). The shipped binary was cross-compiled with Zig 0.14.1 targeting `aarch64-linux-gnu.2.31` with ARM64 SDL2 and stripped of debug data. For a native ARM64 Linux build, install Git, CMake 3.16 or later, a C compiler, Make, binutils and the SDL2 development headers. Run these commands on an ARM64 build system with a compatible glibc.

```sh
# Run from the root of the v0.604 source tree
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release -DD2_RELEASE_VERSION=v0.604 -DD2_PORTMASTER=ON
cmake --build build --target d2port -j2
strip --strip-debug -o sanctuaryunbound.aarch64 build/d2port
```

Place the executable in the submission's `sanctuaryunbound/` folder next to `migrate-saves`. Keep the launcher and migration script from this submission. The original game data is supplied separately by the player.

## Install

**Classic** — Follow [the Classic setup guide](https://github.com/RoesMeister/sanctuary-unbound/blob/v0.604/docs/install/CLASSIC.md) and put the prepared `data.zip` in `ports/sanctuaryunbound/`. Skip the Resurrected export below. Keep each data type in a separate installation.

**Resurrected**

1. On your PC, use [CASC Modern](https://github.com/TrayHard/casc-modern/releases) to open your installed game and export `data/global` and `data/local` to `ports/sanctuaryunbound/data/global/` and `ports/sanctuaryunbound/data/local/`. If the browser shows an outer `data/data` level, use the inner folder. Check that the palette is at `ports/sanctuaryunbound/data/global/palette/act1/pal.dat`.
2. Optional exports include `hd/global/excel/` for updated game tables, `hd/global/sfx/` for additional audio and `hd/ui/` for interface assets. Place each under `ports/sanctuaryunbound/data/`. Missing optional assets may leave fallback graphics, sounds or game data, including fallback Warlock skill icons and panels.
3. Either keep loose files or put a Store/no-compression archive named `data.zip` beside `sanctuaryunbound.aarch64`. Paths inside it must start with `data/global/` and `data/local/`. Loose files take precedence. On FAT32 each file must fit under 4 GiB.
4. Launch **Diablo II – Sanctuary Unbound** from Ports.

**Optional in-game voices.** Install your preferred spoken language in Diablo II: Resurrected, then reopen CASC Modern. For German, for example, export the contents of `locales/audio/dede/data/local/sfx/` into the port's `data/local/sfx/`, keeping all subfolders. Back up any files you replace. Loose files take priority over matching files in `data.zip`. Changing the text language does not switch voices.

**Launcher update.** Before updating, back up your `save/` folder and the old `Sanctuary Unbound.sh` outside the ports folder. Start `Diablo II - Sanctuary Unbound.sh` and check your characters and stash. Once everything works, manually delete only the old `Sanctuary Unbound.sh` from the launcher folder (`ports/` or `ROMS/Ports/` on muOS). Refresh the games list if both entries appear. Keep the new launcher, game folders, saves and data. Automatic save import leaves the old launcher untouched.

## Handheld save migration

**Already using `ports/sanctuaryunbound/`?** Close the game, back up `save/` and update in place. Keep your existing saves and game data.

**Moving from an older folder?**

1. Back up the entire old `save/` folder and launcher to your PC. Leave the old folder on the card. The launcher checks `ports/sanctuary_unbound/save/` first, then `ports/diablo-ii/save/`.
2. Install `sanctuaryunbound.zip` in `ports/`. Use the included `Diablo II - Sanctuary Unbound.sh` alongside `sanctuaryunbound/`. Do not rename the old folder.
3. Copy `data.zip`, `data/` or both from the old installation into `ports/sanctuaryunbound/`. Copy any recordings, screenshots and optional FFmpeg separately.
4. Launch the game. If the destination save folder is empty or missing and no previous import has succeeded, the launcher copies the first non-empty save folder it finds. The originals stay in place. Verify your characters, stash and settings before removing the old installation.

**Existing saves always win.** The launcher never combines folders. If both old folders contain progress, the sanctuary_unbound folder takes priority. To use the other set, back up both and put your chosen complete folder at `ports/sanctuaryunbound/save/` before launching. Slot files belong directly inside `save/`, with no nested `save/save/`. Once an import succeeds, deleting characters will not trigger another import.

**If copying fails**, the launcher stops before starting the game. Keep the original folder, check free space and `ports/sanctuaryunbound/log.txt`, then retry. An interrupted copy may leave a hidden `.save-import.*` folder. This is a temporary copy, not the active save folder.

## Multiplayer

LAN is experimental. Players moving far apart may lose sync. If this happens, please include the matching lan-host and lan-guest logs from the game folders.

Use the same build on all devices. Connect every device before starting. External late join and reconnect are not supported. PvP is experimental.

## Controls

| Control | Action |
| --- | --- |
| Left stick | Move |
| Right face button (Xbox B, Nintendo A) | Confirm, interact, Skill 1 |
| Bottom (Xbox A, Nintendo B) | Back, Skill 2 |
| Left (Xbox X, Nintendo Y) | Swap, sell, Skill 3 |
| Top (Xbox Y, Nintendo X) | Next panel, Skill 4 |
| D-pad | Navigate menus or select belt slots |
| Start | Inventory |
| Select | Pause |
| Start + Select | Exit to the handheld menu |
| Left stick click | Access secondary skill slots |
| Controls menu | Remap controls and choose dual-stick, single-stick or stickless layout |

## Help

See the [illustrated installation guide](https://github.com/RoesMeister/sanctuary-unbound/blob/main/docs/install/INSTALL.md) for the ZIP and video conversion steps. For startup issues, check `ports/sanctuaryunbound/log.txt`.
