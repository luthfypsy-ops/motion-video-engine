#!/usr/bin/env python3
"""Build a ready-to-render HyperFrames project from a script.

Pipeline:
1. Edge TTS -> voice_raw.mp3 (+ WordBoundary JSON fallback)
2. FFmpeg -> loudnorm voice.mp3 (and optional BGM ducking) + exact duration probe
3. faster-whisper -> word-level timestamps transcript.json + captions.srt (optional fallback to Edge boundaries)
4. Copy HyperFrames template (9:16 or 16:9) + local gsap.min.js + inject caption/scene data
"""

from __future__ import annotations

import argparse
import json
import math
import shutil
import subprocess
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR / "scripts") not in sys.path:
    sys.path.insert(0, str(ROOT_DIR / "scripts"))

from audio_utils import mix_with_bgm, normalize_audio, probe_duration


def load_defaults() -> dict:
    return json.loads((ROOT_DIR / "config" / "defaults.json").read_text(encoding="utf-8"))


def split_into_scenes(text: str, total_duration: float, words: list[dict]) -> list[dict]:
    """Split narration into clean visual scene cards aligned to spoken words when available."""
    raw_lines = [line.strip() for line in text.splitlines() if line.strip()]
    if not raw_lines:
        raw_lines = [text.strip()]

    scenes: list[dict] = []
    if words and len(words) >= len(raw_lines):
        # Allocate word counts proportionally to each line's word count
        line_counts = [max(1, len(line.split())) for line in raw_lines]
        total_line_words = sum(line_counts)
        cursor = 0
        for idx, (line, count) in enumerate(zip(raw_lines, line_counts)):
            if idx == len(raw_lines) - 1:
                end_idx = len(words) - 1
            else:
                share = max(1, round((count / total_line_words) * len(words)))
                end_idx = min(len(words) - 1, cursor + share - 1)
            start_t = float(words[cursor]["start"]) if idx > 0 else 0.0
            end_t = float(words[end_idx]["end"]) if idx < len(raw_lines) - 1 else total_duration
            if end_t <= start_t:
                end_t = min(total_duration, start_t + 1.5)
            scenes.append(
                {
                    "index": idx + 1,
                    "title": line,
                    "start": round(start_t, 3),
                    "duration": round(max(0.5, end_t - start_t), 3),
                }
            )
            cursor = min(len(words) - 1, end_idx + 1)
    else:
        seg_dur = total_duration / len(raw_lines)
        for idx, line in enumerate(raw_lines):
            scenes.append(
                {
                    "index": idx + 1,
                    "title": line,
                    "start": round(idx * seg_dur, 3),
                    "duration": round(seg_dur, 3),
                }
            )

    return scenes


def group_caption_chunks(words: list[dict], max_words: int = 4) -> list[dict]:
    """Group word timestamps into readable subtitle chunks for kinetic highlighting."""
    chunks: list[dict] = []
    if not words:
        return chunks
    for i in range(0, len(words), max_words):
        group = words[i : i + max_words]
        start = float(group[0]["start"])
        end = float(group[-1]["end"])
        if end <= start:
            end = start + 0.35
        chunks.append(
            {
                "id": f"cap-{len(chunks) + 1}",
                "start": round(start, 3),
                "end": round(end, 3),
                "words": group,
            }
        )
    return chunks


def ensure_local_gsap(project_dir: Path) -> None:
    gsap_src = ROOT_DIR / "node_modules" / "gsap" / "dist" / "gsap.min.js"
    if gsap_src.exists():
        shutil.copy2(gsap_src, project_dir / "gsap.min.js")
    else:
        print(
            "Warning: node_modules/gsap/dist/gsap.min.js not found; run `npm install` first.",
            file=sys.stderr,
        )


def run_step(cmd: list[str]) -> None:
    subprocess.run(cmd, check=True)


def parse_args() -> argparse.Namespace:
    defaults = load_defaults()
    parser = argparse.ArgumentParser(description="Build a HyperFrames project from narration script")
    parser.add_argument("--name", default="demo", help="Output folder name inside projects/")
    parser.add_argument("--title", default="Motion Video Engine", help="Video headline/badge title")
    parser.add_argument("--tag", default="HYPERFRAMES · FFmpeg · WHISPER · EDGE TTS", help="Top eyebrow badge")
    parser.add_argument(
        "--template",
        choices=list(defaults["video"]["templates"].keys()),
        default=defaults["video"]["defaultTemplate"],
        help="Template format (vertical-9x16 or landscape-16x9)",
    )
    parser.add_argument("--script", type=Path, help="Path to narration text file")
    parser.add_argument("--text", help="Direct narration text")
    parser.add_argument("--voice", default=defaults["tts"]["voice"], help="Edge TTS voice")
    parser.add_argument("--rate", default=defaults["tts"]["rate"], help="Edge TTS speech rate")
    parser.add_argument("--whisper-model", default=defaults["whisper"]["model"], help="faster-whisper model size")
    parser.add_argument("--language", default=defaults["whisper"]["language"], help="Whisper language code")
    parser.add_argument("--skip-whisper", action="store_true", help="Skip Whisper and use Edge TTS word boundaries")
    parser.add_argument("--bgm", type=Path, help="Optional background music file (mixed with sidechain ducking)")
    parser.add_argument("--fps", type=int, default=defaults["video"]["fps"], help="Frame rate")
    parser.add_argument("--output-dir", type=Path, help="Override project directory path")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    defaults = load_defaults()

    if args.script:
        narration = args.script.read_text(encoding="utf-8").strip()
    elif args.text:
        narration = args.text.strip()
    else:
        print("Error: provide --script or --text", file=sys.stderr)
        return 2

    if not narration:
        print("Error: narration text is empty", file=sys.stderr)
        return 2

    project_dir = (args.output_dir or (ROOT_DIR / "projects" / args.name)).resolve()
    assets_dir = project_dir / "assets"
    assets_dir.mkdir(parents=True, exist_ok=True)

    # 1. Copy template files & GSAP
    template_dir = ROOT_DIR / "templates" / args.template
    if not template_dir.exists():
        print(f"Error: template not found: {template_dir}", file=sys.stderr)
        return 2

    for item in template_dir.iterdir():
        dest = project_dir / item.name
        if item.is_dir():
            if dest.exists():
                shutil.rmtree(dest)
            shutil.copytree(item, dest)
        elif item.is_file():
            shutil.copy2(item, dest)
    ensure_local_gsap(project_dir)

    # 2. Edge TTS voiceover
    raw_audio = assets_dir / "voice_raw.mp3"
    boundaries_json = assets_dir / "edge_boundaries.json"
    print(f"[1/4] Generating Edge TTS audio ({args.voice})...")
    run_step(
        [
            sys.executable,
            str(ROOT_DIR / "scripts" / "tts.py"),
            "--text",
            narration,
            "--voice",
            args.voice,
            "--rate",
            args.rate,
            "--output",
            str(raw_audio),
            "--boundaries",
            str(boundaries_json),
        ]
    )

    # 3. FFmpeg normalization (+ optional BGM ducking)
    voice_norm = assets_dir / "voice_norm.mp3"
    final_audio = assets_dir / "voice.mp3"
    print("[2/4] Normalizing audio loudness with FFmpeg...")
    normalize_audio(raw_audio, voice_norm, target_lufs=float(defaults["audio"]["normalizeLufs"]))
    if args.bgm and args.bgm.exists():
        print(f"      Mixing background music with ducking: {args.bgm}")
        mix_with_bgm(voice_norm, args.bgm, final_audio)
    else:
        shutil.copy2(voice_norm, final_audio)

    audio_duration = probe_duration(final_audio)
    tail_pad = float(defaults["audio"]["tailPaddingSeconds"])
    total_duration = round(math.ceil((audio_duration + tail_pad) * 10) / 10, 2)
    print(f"      Audio duration: {audio_duration:.2f}s | Video duration: {total_duration:.2f}s")

    # 4. Whisper transcription (word-level timestamps)
    transcript_json = assets_dir / "transcript.json"
    captions_srt = assets_dir / "captions.srt"
    words: list[dict] = []
    if not args.skip_whisper:
        print(f"[3/4] Running faster-whisper ({args.whisper_model}, lang={args.language})...")
        run_step(
            [
                sys.executable,
                str(ROOT_DIR / "scripts" / "transcribe.py"),
                str(voice_norm),
                "--model",
                args.whisper_model,
                "--language",
                args.language,
                "--device",
                defaults["whisper"]["device"],
                "--compute-type",
                defaults["whisper"]["computeType"],
                "--output-json",
                str(transcript_json),
                "--output-srt",
                str(captions_srt),
            ]
        )
        words = json.loads(transcript_json.read_text(encoding="utf-8")).get("words", [])
    else:
        print("[3/4] Skipping Whisper; using Edge TTS word boundaries...")
        if boundaries_json.exists():
            words = json.loads(boundaries_json.read_text(encoding="utf-8"))
        transcript_json.write_text(
            json.dumps(
                {"language": args.language, "duration": audio_duration, "model": "edge-boundary", "words": words},
                ensure_ascii=False,
                indent=2,
            ),
            encoding="utf-8",
        )

    # 5. Inject composition data into index.html
    print("[4/4] Building HyperFrames composition...")
    scenes = split_into_scenes(narration, total_duration, words)
    cap_words = 4 if "9x16" in args.template else 5 if (args.template.startswith("b1-") or args.template.startswith("b4-")) else 6
    chunks = group_caption_chunks(words, max_words=cap_words)
    template_meta = defaults["video"]["templates"][args.template]

    payload = {
        "title": args.title,
        "tag": args.tag,
        "width": template_meta["width"],
        "height": template_meta["height"],
        "fps": args.fps,
        "audioDuration": round(audio_duration, 3),
        "totalDuration": total_duration,
        "voice": args.voice,
        "scenes": scenes,
        "captions": chunks,
    }
    (project_dir / "composition-data.json").write_text(
        json.dumps(payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    import html as html_lib

    index_path = project_dir / "index.html"
    html = index_path.read_text(encoding="utf-8")
    safe_json = json.dumps(payload, ensure_ascii=False).replace("</", "<\\/")
    html = html.replace("__VIDEO_DURATION__", f"{total_duration:.2f}")
    html = html.replace("__AUDIO_DURATION__", f"{audio_duration:.2f}")
    html = html.replace("__VIDEO_FPS__", str(args.fps))
    html = html.replace("__VIDEO_TITLE__", html_lib.escape(args.title, quote=True))
    html = html.replace("__VIDEO_TAG__", html_lib.escape(args.tag, quote=True))
    html = html.replace("__COMPOSITION_DATA_JSON__", safe_json)
    index_path.write_text(html, encoding="utf-8")

    print(f"Project ready: {project_dir}")
    print(f"Next: npx hyperframes lint {project_dir} && npx hyperframes render -c {project_dir} -o outputs/{args.name}.mp4")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
