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
| `eps/ep5_ro` | 33 s | episode 5 in Romanian |
| `eps/ep6` | 49 s | "Theo thinks out loud" |
| `eps/ep6_ro` | 46 s | episode 6 in Romanian (voices and captions) |
| `eps/ep7_ro` | 44 s | "A fost canapeaua" (Romanian original) |
| `eps/ep8_ro` | 64 s | "Cine e Sarah?" (Romanian, low-poly couple, own renderer) |
| `eps/ep9_ro` | 69 s | "Crăciunul la soacră" (Romanian, low-poly; `src/set9.js`, `src/plan9.js`, `src/main4.js` as bundle4.js, `plan9.mjs`, `sound4.py`) |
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
python3 mix2.py ep5_ro 1.0 auto
python3 mix2.py ep6_ro 3.6 auto                      # Romanian, word timings from the TTS alignment
python3 mix2.py ep7_ro 2.2 auto
bash build2.sh && node times.mjs                     # bundle, cut times
python3 sound2.py ep1 && python3 sound2.py ep2 && python3 sound2.py ep3   # also ep4 to ep6 and ep5_ro to ep7_ro; sound effects and mix
bash final.sh 1 2 3 4 5 6 5_ro 6_ro 7_ro                               # renders to out/
```

Episode 8 uses `src/lp.js` (low-poly characters and sets), `src/plan8.js` (shots), `src/main3.js` (renderer), `sound3.py` and `tts_ro.py` (native Romanian voices):

```bash
python3 tts_ro.py ep8_ro && python3 mix2.py ep8_ro 2.6 auto && node plan8.mjs && python3 sound3.py
npx esbuild src/main3.js --bundle --minify --loader:.json=json --outfile=bundle3.js
BUNDLE=bundle3.js bash final.sh 8_ro
```

`tts2.py epN` makes new voice lines with ElevenLabs. It holds no key: it expects the request to be authenticated outside the script.

Fonts: Poppins, SIL Open Font License (`fonts/OFL-Poppins.txt`).
