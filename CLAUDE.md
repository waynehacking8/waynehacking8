# GitHub profile

1. `README.md` is the profile page: one moving picture and three links.
2. `docs/` is the page to play with, served at wayne.is-a.dev/waynehacking8/. `docs/mist.js` draws the pieces, and the picture is recorded from it.
3. `mist-dark.webp` and `mist-light.webp` are made, never edited. Change `docs/mist.js` or the settings at the top of `tools/record.js` (which pieces, how long) and `tools/pack.py` (quality, first frame), then run the command in the first line of `tools/record.js`.
4. One entry in `ORDER` of `record.js` needs one entry in `QUALITY` and `SOFTEN` of `pack.py`.
5. Before a push, look at frames of both files on GitHub's dark and light ground. `pack.py` refuses a file that the GitHub app cannot show.
