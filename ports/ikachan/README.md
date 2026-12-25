## Installation

No original game data is included in this port.

1. Download the original Ikachan v1.5.2 for Windows from [StudioPixel's website](https://studiopixel.jp/) - [(direct download)](https://studiopixel.jp/binaries/ika_1520.zip)
2. Extract all files and folders from the `ikachan/` folder of that ZIP: `Pbm/`, `Pmd/`, `NPChar.dat`, `Ikachan.exe`, etc.
3. Locate the port's folder on your handheld. It's probably `/roms/ports/ikachan/`, but the path may vary depending on your OS.
4. Copy the files and folders from step (2) to `[path you have just found]/gamedata`.
5. Your Ikachan port folder on the handheld should look like this:

```text
ikachan
├── ikachan.aarch64
├── gamedata
│   ├── Event.ptx
│   ├── Ikachan.exe
│   ├── NPChar.dat
│   ├── Pbm
│   │   ├── Back.pbm
│   │   ├── ...
│   │   └── YesNo.pbm
│   ├── place game here.txt
│   ├── Pmd
│   │   ├── Buriki.pmd
│   │   ├── ...
│   │   └── Tidepool.pmd
│   ├── ReadMe.txt
│   ├── Staff.ptx
│   └── Words.ptx
└── ...
```

## Credits

Thanks to Daisuke "Pixel" Amaya for creating Ikachan, to [cuckydev](https://github.com/cuckydev/Ikachan) for the decompilation, and to [yughias](https://github.com/yughias/Ikachan-Recomp) for the SDL2 port this build is based on.

## Controls

| Button | Action |
|--|--|
|D-pad|Move / look|
|A|X key (action)|
|B|Z key (swim / dash / attack / confirm)|
|X|Space key (text / confirm)|
|Y|S key (inventory / save)|
|Select+Start|Quit|

## Compile

Follow the instructions in the [Ikachan-Portmaster](https://git.boxo.cc/massivebox/Ikachan-Portmaster) repo.
