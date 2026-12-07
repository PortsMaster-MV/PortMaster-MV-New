## Notes

Thanks to Jeffrey Wilbur / Strut B for creating the native Stunt Race FX
port and NativeSHVC, and to Nintendo and Argonaut Software for the original
game.

Place your own Stunt Race FX (USA) (Rev 1) ROM in the port folder as an
`.sfc` or `.smc` file. The game extracts its data on the first launch.
The loading screen may take longer the first time while shaders compile.

## Controls

| Input | Action |
| --- | --- |
| D-pad or left stick | Steer |
| B | Accelerate |
| A | Brake / reverse |
| Y | Boost |
| X | Jump |
| L / R | Sharp turn |
| Start | Confirm or open the race pause menu |
| R3 | Open port settings, including the FPS counter |

Start or a face button skips the attract-mode demonstration. The FPS
counter starts off for new saves. Use PortMaster's exit shortcut to return
to the system menu.

## Compile

The source is available at https://github.com/mtoensing/stuntraser-fork.
Clone the repository with its submodules and run `scripts/build-arm64.sh`
on ARM64 with Docker. The ARM64 build uses SDL2 and OpenGL ES.

The distribution includes the relevant notices in the port's licenses folder.
