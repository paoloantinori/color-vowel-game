# Color Vowel Trainer

A small browser game to train the vowels of American English using the [Color Vowel Chart](https://colorvowelchart.org/) approach: each vowel sound is anchored to a color and a key phrase (GREEN TEA, BLUE MOON, WOODEN HOOK...).

Single HTML file, zero dependencies, works offline. All progress is stored locally (localStorage).

Play it live on GitHub Pages: <https://paoloantinori.github.io/color-vowel-game/>

## Modes

- **Adaptive training** — hear a word (mostly) or read it, tap the matching color-vowel. Words are scheduled with a lightweight spaced-repetition algorithm (1/3/7/14/30-day intervals): missed words come back quickly, mastered ones after days. A brand-new vowel is introduced in a short blocked sequence, then everything interleaves.
- **Minimal pairs** — Italian-specific contrast tracks (/i/-/ɪ/, /u/-/ʊ/, /ɛ/-/æ/, /ʌ/-/ɑ/, /ɑ/-/ɔ/), each starting with a labeled exposure step, then "which word did you hear?" and "same vowel or different?" trials.
- **The 12 sounds** — articulation card per vowel (lips/tongue/tension). Recording & compare unlocks per vowel only after ≥80% identification accuracy: perception first, production after.

## Design principles (evidence-based)

- Perception precedes production (HVPT literature; with the Giannakopoulou 2017 caveat: single talker first, variability later)
- Spaced repetition + interleaving (Cepeda 2006; Bjork's desirable difficulties)
- Feedback is specific and immediate; sessions are short and end on a success
- Weekly goal (5 of 7 days) with no punishing streaks
- The goal is intelligibility, never a "native accent" score (Munro & Derwing)

Word lists (12 vowels × 30 words) come from [Sounds American](https://soundsamerican.net/).

## Credits

- Word lists: [Sounds American](https://soundsamerican.net/)
- Method: the Color Vowel Chart by Karen Taylor / [ELTS](https://elts.solutions/)

## License

MIT — see [LICENSE](LICENSE).
