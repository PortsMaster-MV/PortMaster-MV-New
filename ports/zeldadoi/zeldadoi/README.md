## Notes

The first launch after installation or an update prepares the game data.
Allow about 170 MiB of free space on the games card after PortMaster
installs the compressed data, and let preparation finish.
New profiles start with Lighting Off. Change it in the in-game Options menu.

See the player guide (`zeldadoi.md`) for requirements, saves, settings,
troubleshooting, and original port credits. See
[third-party notices](THIRD_PARTY_NOTICES.md) for component notices.

## Launcher behavior

Change gameplay settings in the in-game profile Options. The port uses
those saved settings when starting or continuing a game.

RunSeed New Game takes five temporary profile ID candidates from the launcher
for its profile-claim check. The launcher reads OS entropy and checks its
length. The game validates the IDs and handles the saved profile and
checkpoint records. The seed chosen in the menu controls gameplay RNG.
The launcher selects the save role used by the RunSeed save and quit handlers.

The launcher checks for an interrupted save, prepares the compressed
game data if present, and reads profile IDs before starting the input
mapper and the game. Once the
loader returns, the launch script ends with PortMaster cleanup. Its exit
status comes from cleanup. Game output is recorded in `log.txt`.

## GMLoader-Next

This port uses a patched AArch64 GMLoader-Next build. The MoveTaskToBack
callback lets the runner finish quitting and return to PortMaster on devices
such as the RG35XX SP running muOS.

- [Standalone AArch64 quit patch](gmloader-runner-exit-v3.patch)
- [Loader source and dependency documentation](artifacts/gmloader-e9a7992-d2a1ec8b-source.tar.xz)
- [D2 build recipe](artifacts/ZeldaDOI-D2-Source-Recipe-Supplement-v2.zip)

Extract the source archive once and follow the bundled D2 build recipe.

## Controls

| Button | Action |
| --- | --- |
| A | Run (hold) |
| B | Sword |
| Y | Item |
| X | Map |
| Start | Inventory / Map |
| Select | Game Menu |
| D-Pad / Left Analog | Movement |
