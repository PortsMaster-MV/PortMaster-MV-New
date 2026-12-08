## Notes

Compiled v1.1.6 update for AArch64 handhelds running PortMaster.

In Level 0, the trail behind the starting point leads to Hyrule Town, a quiet village and river meadow with a path back to the woods. Follow the sandy trail to the far eastern cliff and walk right into an abandoned mining maze. Its western entrance returns to town. A breach in the southwest hedge opens into a walled garden maze.

### Requirements

- AArch64 firmware, at least 1 GB RAM, and glibc 2.30 or newer.

The first launch after installation or an update prepares the game data.
Allow about 170 MiB of free space on the games card after PortMaster
installs the compressed data, and let preparation finish.

### Profile options

Open **Options** on your player profile to change Aspect Ratio, Frameskip,
Lighting, CRT, Secrets, Difficulty, Controls, and User. Choose **Apply** to
save your changes or **Cancel** to discard them.

Lighting defaults to Off for new profiles. In Level 0, Off and Fast keep
the nighttime look. Full adds lightning and rain.

Frameskip defaults to Off. Turn it on if the game runs slowly on your
device. The game presents every other frame, targeting 30 FPS while
gameplay and input retain the usual step timing.

**Secrets** defaults to **On**. Set it to **Off** to start each level
with bombable secret entrances already open. This is silent and uses
no bombs. Puzzle and locked entrances still follow their usual rules.

### Saves

If you already use the original port, back up `ports/zeldadoi/` before installing the update.

- Original PortMaster v1.1.6 saves stay in `ports/zeldadoi/savedata/`. The update does not import them. Start a new profile in the update.
- The updated game uses `ports/zeldadoi/saves/`. Updates through PortMaster leave existing saves in that folder in place.

### Launch troubleshooting

The latest launch log is stored locally in `ports/zeldadoi/log.txt`. The port has no telemetry collection.

If the game exits unexpectedly, copy `ports/zeldadoi/log.txt` before relaunching. Each launch replaces it. Include the error message, log, device model, and firmware version when reporting an issue.

### Original port credits

Special thank you goes to [**Justin Bohemier**](https://github.com/KScl) for creating this amazing game and making it freely available to everyone, free of charge. Thanks also to Justin for working with the PortMaster team and being gracious enough to allow us to include the game files to create a truly *Ready to Run* port. Also, special thank you to the whole PortMaster crew. Especially [these](https://portmaster.games/profile.html?porter=JanTrueno) [guys](https://portmaster.games/profile.html?porter=Jeod) in particular, who patiently answered questions and helped guide us towards the solution.

### Thanks

* Justin Bohemier - The game and distribution permission
* JohnnyOnFlame, PortMaster Team - GMLoader
* t0bi0, Shallow - Communications, initial port development
* Jeod, JanTrueno - Port testing, refinement, and structure
* Christian Haitian - Creator of PortMaster

## Controls

| Button | Action |
|--|--| 
|A|Run (hold)|
|B|Sword|
|Y|Item|
|X|Map|
|Start|Inventory / Map|
|Select|Game Menu|
|D-Pad|Movement|
|Left Analog|Movement|

## Compile

The bundled GMLoader-Next source and D2 build recipe describe how to
rebuild the AArch64 loader. The included `gmloader-runner-exit-v3.patch`
contains the runner quit fix.
