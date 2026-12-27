# Portugal in 3 Days

Learn the European Portuguese phrases you need for a trip to Portugal, in three days.

**Open the app:** https://shizrah.github.io/portugal-phrases/

- 77 phrases in 10 short lessons, plus 47 optional extras: listen, say it, then answer from memory
- Review brings phrases back after 2 hours, 10 hours, 1 day and 3 days
- Searchable phrase list, with a full-screen view to show someone
- Two-way voice translator, English and European Portuguese. No account or key: the translation model runs on the phone
- Works offline after the first visit. Progress stays in your browser.

## Change the phrases

Edit `data/phrases.js`, then run `tools/make_audio.py` to create the missing audio (its header lists what it needs). Raise the `v=` number in `sw.js` when you add phrases. If you replace existing audio, raise the `AUDIO` number in `sw.js`.

Every push to `main` deploys to GitHub Pages.

## The translator

- `translator/worker.js` runs the model. `translator/rules.js` fixes punctuation, and turns Brazilian wording into European Portuguese. Add corrections there, then run `node --test tests/*.test.js`.
- `speech/worker.js` runs the voice from Portugal and the recognition of both languages.
- The `.gz` files (200 MB) download in 2 MB pieces when someone taps the download button (`translator/files.js`). If you replace one, update its size in its `worker.js` and raise the number in the cache name there and in `sw.js`.
- Until the speech files are in, the microphone buttons use the browser's own speech recognition.
- "Something not working?" on the Translate tab tests each part and names the one that fails.

## Run it locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Credits

- Audio in `audio/`: made with the OpenVoiceOS "dii" pt-PT Piper voice, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). **Non-commercial use only.**
- Font: Bricolage Grotesque, SIL Open Font License (`assets/bricolage-OFL.txt`).
- Translation models: [Mozilla Translations](https://github.com/mozilla/translations) en-pt and pt-en, MPL 2.0 (`translator/LICENSE-MPL-2.0.txt`).
- Translation engine (`translator/engine.js`, `engine.wasm.gz`): [Bergamot Translator](https://github.com/browsermt/bergamot-translator) 0.4.9, MPL 2.0, unmodified.
- Speech engine (`speech/engine*.js`, `engine.wasm.gz`): [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) 1.13.8, Apache 2.0, `engine.js` changed to run in a browser. It includes eSpeak NG data (GPL 3.0).
- Portuguese recognition: NVIDIA `stt_pt_fastconformer_hybrid_large_pc`, converted for sherpa-onnx, CC BY-NC 4.0. **Non-commercial use only.**
- English recognition: [Moonshine](https://github.com/moonshine-ai/moonshine) tiny, MIT.
- App voice (`speech/pt-voice.gz`): the same "dii" voice as the recorded phrases, CC BY-NC-SA 4.0.
