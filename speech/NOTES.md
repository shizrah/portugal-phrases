Unfinished draft (2026-12-27): voice and speech recognition inside the app. app.js still calls engine.load/translate and listen() in translateView; needs wiring to engine.ask, speech, record().
Models (GitHub releases of k2-fsa/sherpa-onnx), gzipped into speech/*.gz, sizes in speech/worker.js, 147 MB in all:
- asr-models/sherpa-onnx-nemo-stt_pt_fastconformer_hybrid_large_pc-int8 (CC-BY-NC-4.0), split in 40 MB parts pt-ears-N.gz
- asr-models/sherpa-onnx-moonshine-tiny-en-quantized-2026-02-27 (MIT)
- tts-models/vits-piper-pt_PT-dii-high-int8 (CC BY-NC-SA 4.0)
- engine: npm sherpa-onnx@1.13.8 (v2 dropped espeak), engine.js patched to run outside Node
Tested in Node only: all three run on one thread, a 2.5 s sentence takes about 1 s to speak and 0.2 s to recognise on a server CPU. Browser use untested.
