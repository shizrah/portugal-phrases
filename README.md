# Portugal in 3 Days

Learn the European Portuguese phrases you need for a trip to Portugal, in three days.

**Open the app:** https://shizrah.github.io/portugal-phrases/

- 77 phrases in 10 short lessons, plus 47 optional extras: listen, say it, then answer from memory
- Review brings phrases back after 2 hours, 10 hours, 1 day and 3 days
- Searchable phrase list, with a full-screen view to show someone
- Works offline after the first visit. Progress stays in your browser.

## Change the phrases

Edit `data/phrases.js`, then run `tools/make_audio.py` to create the missing audio (its header lists what it needs). Raise the `v=` number in `sw.js` when you add phrases. If you replace existing audio, raise the `AUDIO` number in `sw.js`.

Every push to `main` deploys to GitHub Pages.

## Run it locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Credits

- Audio in `audio/`: made with the OpenVoiceOS "dii" pt-PT Piper voice, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). **Non-commercial use only.**
- Font: Bricolage Grotesque, SIL Open Font License (`assets/bricolage-OFL.txt`).
