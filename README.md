# Motion Video Engine

Mesin pembuat video animasi / motion otomatis gratis (**tanpa API key berbayar**) yang menggabungkan 4 alat:

| Alat | Fungsi |
| --- | --- |
| **[HyperFrames](https://github.com/heygen-com/hyperframes)** (`0.10.73`) | Render komposisi HTML + CSS + GSAP menjadi video MP4 deterministik lewat Headless Chrome |
| **FFmpeg & FFprobe** | Normalisasi loudness (`-14 LUFS`), ducking musik latar (BGM), probe durasi, dan encoding MP4 |
| **Whisper (`faster-whisper`)** | Transkripsi audio ke timestamp per-kata (`transcript.json` & `captions.srt`) untuk caption dinamis |
| **Edge TTS (`edge-tts >= 7.0`)** | Narasi suara natural Bahasa Indonesia (`id-ID-ArdiNeural`, `id-ID-GadisNeural`, dll.) tanpa API key |

---

## Alur Kerja Pipeline

```text
Naskah (.txt / teks)
   │
   ▼
[1] Edge TTS (scripts/tts.py)        → assets/voice_raw.mp3 (+ edge_boundaries.json)
   │
   ▼
[2] FFmpeg (scripts/audio_utils.py)  → assets/voice.mp3 (loudnorm -14 LUFS + opsional BGM ducking)
   │
   ▼
[3] Whisper (scripts/transcribe.py)  → assets/transcript.json (word timestamps) & captions.srt
   │
   ▼
[4] HyperFrames (build_project.py)   → projects/<nama>/ (HTML + GSAP + scene + caption animasi)
   │
   ▼
npx hyperframes render               → outputs/<nama>.mp4
```

## Template Tersedia

- **`b1-minimal-16x9`** *(Default)* — Gaya **[Stickman Video Director B1 · Minimal Line Art](https://github.com/doorlessai/stickman-video-director#b1)** (`1920×1080`, kertas `#FDFDFC` bergrid tipis, karakter stickman ekspresif garis tipis hitam, aksen spidol kuning/merah/hijau, caption tulisan tangan satu baris `#595F5A` tanpa kotak)
- **`b1-minimal-9x16`** — Gaya **B1 · Minimal Line Art** versi vertikal (`1080×1920`, Reels/TikTok/Shorts)
- **`b4-thriller-16x9`** — Gaya **[Stickman Video Director B4 · Survival Thriller](https://github.com/doorlessai/stickman-video-director#b4)** (`1920×1080`, malam dark-slate, kepala putih + sarung tangan putih, half-shadow, tipografi `#FFF3DF` + `#EE695B` font `Nunito`, caption satu baris ber-outline tanpa kotak)
- **`b4-thriller-9x16`** — Gaya **B4 · Survival Thriller** versi vertikal (`1080×1920`, Reels/TikTok/Shorts)
- **`vertical-9x16`** — Gaya Dark Motion modern (`1080×1920`, Reels/TikTok/Shorts)
- **`landscape-16x9`** — Gaya Dark Motion modern (`1920×1080`, YouTube/Explainer)

---

## Cara 1: Render Otomatis di GitHub Actions (Tanpa Instal Lokal)

1. Buka tab **Actions** di repository ini.
2. Pilih workflow **Render Motion Video** → klik **Run workflow**.
3. Isi parameter:
   - `template`: `b1-minimal-16x9`, `b1-minimal-9x16`, `b4-thriller-16x9`, `b4-thriller-9x16`, `vertical-9x16`, atau `landscape-16x9`
   - `title`: judul video
   - `script`: teks narasi (tiap baris menjadi 1 scene card; kosongkan untuk memakai `examples/sample-id.txt`)
   - `voice`: `id-ID-ArdiNeural` (pria), `id-ID-GadisNeural` (wanita), atau suara Inggris
   - `whisper_model`: `tiny`, `base`, atau `small`
   - `language`: `id` (default), `en`, atau `auto`
   - `fps`: `24`, `30`, atau `60`
   - `quality`: `draft`, `standard`, atau `high`
4. Setelah selesai, unduh file **`video.mp4`**, `transcript.json`, dan `captions.srt` dari bagian **Artifacts**.

> Tips: Aktifkan `skip_whisper = true` jika ingin render lebih cepat memakai *word boundary* bawaan dari Edge TTS.

---

## Cara 2: GitHub Codespaces

Klik **Code → Codespaces → Create codespace on main**.  
File `.devcontainer/devcontainer.json` otomatis menyiapkan Node.js 22, Python 3.12, FFmpeg, Chrome Headless Shell, HyperFrames, Edge TTS, dan faster-whisper.

---

## Cara 3: Instal di Komputer Lokal

### Linux / macOS / WSL

```bash
git clone https://github.com/luthfypsy-ops/motion-video-engine.git
cd motion-video-engine
bash scripts/setup.sh
```

### Opsional: Pasang Skill Resmi Stickman Video Director (B1 & B4) + SFX Library

Untuk memasang runtime asli `directing-stickman-videos` (`@napi-rs/canvas`, `sharp`, `b1-ui-kit.mjs`, aset referensi karakter B1/B4, dan 890+ SFX/musik):

```bash
npm run setup:b1
```

### Windows (PowerShell)

```powershell
git clone https://github.com/luthfypsy-ops/motion-video-engine.git
cd motion-video-engine
.\scripts\setup.ps1
```

### Cek instalasi

```bash
npm run check
```

### Buat & render video demo

**B1 Minimal Line Art 16:9 / 9:16:**
```bash
npm run build:b1-16x9 && npm run render:b1-16x9
npm run build:b1-9x16 && npm run render:b1-9x16
```

**B4 Survival Thriller 16:9 / 9:16:**
```bash
npm run build:b4-16x9 && npm run render:b4-16x9
npm run build:b4-9x16 && npm run render:b4-9x16
```

**Dark Motion 9:16 & 16:9:**
```bash
npm run build:9x16 && npm run render:9x16
npm run build:16x9 && npm run render:16x9
```

**Preview interaktif di browser:**
```bash
npm run preview:b4-16x9
```

### Contoh kustom dengan musik latar (BGM)

```bash
.venv/bin/python scripts/build_project.py \
  --name video-saya \
  --template vertical-9x16 \
  --title "Tips Produktivitas" \
  --script naskah.txt \
  --voice id-ID-GadisNeural \
  --whisper-model small \
  --language id \
  --bgm musik-latar.mp3

npx hyperframes render -c projects/video-saya -o outputs/video-saya.mp4
```

### Lihat daftar suara Bahasa Indonesia (Edge TTS)

```bash
.venv/bin/python scripts/tts.py --list-voices --locale id-
```

---

## Struktur Folder

```text
.
├── .devcontainer/devcontainer.json   # Konfigurasi GitHub Codespaces
├── .github/workflows/render-video.yml # CI lint + render MP4 otomatis
├── config/defaults.json              # Pengaturan default (Bahasa Indonesia, suara, FPS)
├── examples/sample-id.txt            # Contoh naskah Bahasa Indonesia
├── scripts/
│   ├── setup.sh / setup.ps1          # Installer otomatis
│   ├── doctor.sh                     # Cek kesiapan 4 alat + Node + Chrome
│   ├── tts.py                        # Generator suara Edge TTS
│   ├── transcribe.py                 # Transkripsi word-level faster-whisper
│   ├── audio_utils.py                # Utilitas FFmpeg (loudnorm, BGM ducking, ffprobe)
│   └── build_project.py              # Orkestrator pipeline end-to-end
├── templates/
│   ├── vertical-9x16/                # Template 1080×1920
│   └── landscape-16x9/               # Template 1920×1080
├── projects/                         # Hasil generate proyek HyperFrames (gitignored)
└── outputs/                          # Hasil render MP4 (gitignored)
```

---

## Lisensi & Catatan

- Pastikan versi `edge-tts >= 7.0.0` (versi 6.x ditolak server Microsoft dengan HTTP 403).
- HyperFrames bersifat open source (Apache 2.0) dan berjalan tanpa akun untuk render lokal maupun GitHub Actions.
