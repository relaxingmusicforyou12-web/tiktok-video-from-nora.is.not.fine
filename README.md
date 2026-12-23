# tiktok-video-from-nora.is.not.fine

Original 3D animated couple-comedy shorts: **June & Theo** (1080x1920, 30 fps), drawn in code with three.js.

## Episodes
| id | length | about |
|---|---|---|
| `eps/ep1` | 30 s | "Do you know why I'm mad?!" (the dishwasher) |
| `eps/ep2` | 30 s | "What day is it today?!" (the anniversary) |
| `eps/ep3` | 48 s | "Strangers at a bar" |
| `eps/ep4` | 58 s | "The haircut" |
| `eps/ep5` | 30 s | "What did you get me for Christmas?!" |
| `eps/ep6` | 49 s | "Theo thinks out loud" |
| `eps/ep7` | not final | "In her mind: are you sleeping?" (staged with stand-in timing, lines 2 to 14 still need recording: `python3 tts2.py ep7 2 3 4 5 6 7 8 9 10 11 12 13 14`, then `python3 mix2.py ep7 5.2 auto`, then build, times, sound2 and final as usual) |
| `lines.json`, `vo/` | 50 s | first version, "Do penguins have knees?" |

## Files
- `src/char.js` characters, `src/sets.js` rooms and props, `src/direct.js` acting and camera cuts for each episode, `src/main2.js` renderer
- `eps/epN/lines.json` script, `eps/epN/vo/` voice lines, `eps/epN/timeline.json` word timings
- `src/main.js`, `shoot.js`, `mix.py`, `sound.py`, `tts.py`, `align.py`, `retime.py` belong to the 50 s version

## Render
Needs Node, Playwright with Chromium, ffmpeg, and Python with `numpy` and `pocketsphinx`.

```bash
npm ci && mkdir -p out
python3 mix2.py ep1 1.3 && python3 mix2.py ep2 2.4   # voice track and word timings, 30 s
python3 mix2.py ep3 1.7 auto                         # same, natural length
python3 mix2.py ep4 1.2 auto && python3 mix2.py ep5 1.0 tempo1.07
python3 mix2.py ep6 3.6 auto
bash build2.sh && node times.mjs                     # bundle, cut times
python3 sound2.py ep1 && python3 sound2.py ep2 && python3 sound2.py ep3   # also ep4 to ep6; sound effects and mix
bash final.sh 1 2 3 4 5 6                               # renders to out/
```

`tts2.py epN` makes new voice lines with ElevenLabs. It holds no key: it expects the request to be authenticated outside the script.

Fonts: Poppins, SIL Open Font License (`fonts/OFL-Poppins.txt`).
