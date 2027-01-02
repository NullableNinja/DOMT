# Sound packs and music

Settings offers three sound packs (Paper, Arcade, Soft) and three music styles (Office, Lo-fi, Jazz). Paper and Office are the recorded files in `dist/audio/`. The rest is original, written as code and notes, and adds no audio downloads, so it works offline and in the portable copy.

| File | Job |
| --- | --- |
| `synth.mjs` | Makes samples: struck tones, slides and filtered noise. No browser needed. |
| `soundpacks.mjs` | Arcade and Soft voices, the cue table and the level trims. |
| `band.mjs` | The Lo-fi and Jazz scores, instruments and live player. |
| `payoff-sounds.mjs` | The notes of a win: stings, stars, spare moves, coins and the slam. `payoff.mjs` decides when they start. |
| `sound-picker.mjs`, `sound.css` | The buttons in Settings. |
| `audio.mjs` | Chooses between files and synthesis, and handles pause, mute, volume and previews. |

- Choices are saved as optional `settings.soundPack` and `settings.musicPack`. Defaults have no entry, so existing saves stay the same.
- A new cue in the `cue` switch of `audio.mjs` already works in every pack, because Arcade and Soft have a voice for each Paper file name. To give it its own sound, add a voice and a line in `shared`, then measure its Paper level for `sound-test.mjs`.
- Tonal cues use C D E G A. Keep Lo-fi in C and Jazz in F so they agree.
- Landing pieces make one soft tap per wave, in every pack: `landing()` in `soundpacks.mjs` gives the weight for the number of pieces, `land()` in `audio.mjs` plays it when half of them are down. Waves closer than 120 ms share a tap. While a chain goes on the tap is about half as loud, because the next match starts within 60 ms of it.
- A chain climbs one note of a five-note scale at a time, up to eight. Every pack starts on the note its own plink is made on: Paper G5 (measured from the file), Arcade C5, Soft G4.
- The five notes follow the music. Three Office loops (`meadow`, `sky`, `guardian`) lean on B and hardly use C, so there the chain uses G A B D E. `ink`, `snow`, Lo-fi, Jazz and silence use C D E G A. `keyOf` in `soundpacks.mjs` decides. Give a new loop a line there.
- High notes get a little more volume (`LIFT`), so a long chain does not fade.
- `bigsound.mjs` holds what makes a big move sound big: matches by size, a power being folded, powers, pairs and volleys, and the small news cues (`coin`, `buy`, `gift`, `ready`, `praise`, `filed`, `skill`). `goal` is only for goals and the end of a game.
- Arcade and Soft fanfares are made of C E G A. `inKey` plays them at full, half or double speed, or at one and a half times that for the bright scale, so they stay in tune.
- `audio.mjs` lets 14 sounds run at once, and 18 if they are loud ones. The same sound twice in 20 ms plays once.
- `node tools/listen.mjs folder` needs ffmpeg. It measures pitch and loudness of every step and writes WAV files to listen to. All 48 steps are within 0.05 semitones and 1 dB.
- `TRIM` matches the loudest 100 ms of every cue to Paper, with an ear-weighted (BS.1770) meter. Music averages about -22 dB, like the Office loops.
- The notes of a win use the same five notes, so they fit the music in both keys. A desk result with stars plays them in place of `win`, whose recording is in another key. Two groups never start within 50 ms of each other. The Paper stamp takes 0.3 seconds to hit, so the slam starts early.
- The band schedules 1.6 seconds ahead, stops when the page is hidden or the music is paused, and picks up from the start of the bar. Each pass lasts over two minutes, and arrangement, bass, comping and touch change on the next one.
- Each style has a minor-key boss arrangement. Cascades bring up a shaker, the counterpart of `overtime.mp3`.

Run `node sound-test.mjs` after any change, then listen. Measurements can't tell you whether it's nice.
