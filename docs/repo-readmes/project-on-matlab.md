# MATLAB DSP & Communication Systems Collection

Practical MATLAB projects and lab scripts covering digital modulation, speech companding, quantization, SQNR analysis, Fourier analysis, and transforms.

## Actual Repository Structure

1. **`PCM, DPCM & Delta Modulation Audio Encoder-Decoder with SQNR Comparison/`**
   - Flat directory containing `main_GUI.m`, `pcmCoder.m`, `dpcmCoder.m`, `deltaModCoder.m`, `audioQuantizer.m`, `sqnrCalculator.m`, `example_script.m`, `QUICKSTART.m`, plus docs (`README.md`, `INDEX.md`, `INSTALLATION.md`, `PROJECT_GUIDE.md`).
   - *Note:* Update the subfolder's internal `README.md` file-structure diagram to match the actual flat filenames.

2. **`companding/`**
   - Toolbox-free MATLAB R2018b+ implementation of **A-law (`A = 87.6`)** and **μ-law (`μ = 255`)** 8-bit telephony companding.
   - Entry script: `companding_main.m` (also `companding_analysis.m`, `companding_wav_test.m`, `generate_test_audio.m`, `calc_sqnr.m`, `uniform_quantise.m`).
   - Sample audio: `speech.wav`, `output_alaw.wav`, `output_mulaw.wav`, `output_plainpcm.wav`.
   - Reports: `A-law&muh-law.docx`, `companding_details.docx`.

3. **`matlabC/`**
   - Digital comms & signals/systems labs: `p1.m` (4-bit PCM), `p2.m` (Delta Modulation), `p3.m` (ASK/OOK at 153.392 kHz carrier), `p4.m` (FSK), `project_dc.m` (PCM Laser-Link Jukebox), `eye.m` (BPSK eye diagram), `converterq.m` (sampling), `DTFS.m`, `convo.m`, `corr.m`, `four.m`, `fourper.m`, `generation.m`, `spectra.m`, `step_response.m`, `unit.m`, `ztp.m`, `ztra.m`, `pzg.m` (Laplace).
   - *Cleanup suggestion:* Remove `four.asv` autosave and rename `untitled.m` (companding) / `useless.m` (line coding) to descriptive filenames.

## Suggested Next Additions
- Export waveform & SQNR comparison PNG plots for quick GitHub preview
- Add GitHub topics (`matlab`, `dsp`, `pcm`, `dpcm`, `signal-processing`)
