#!/usr/bin/env python3
"""Transcribe audio to word-level timestamps JSON and SRT using faster-whisper."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from faster_whisper import WhisperModel


def format_srt_timestamp(seconds: float) -> str:
    ms_total = max(0, int(round(seconds * 1000)))
    hours, rem = divmod(ms_total, 3_600_000)
    minutes, rem = divmod(rem, 60_000)
    secs, ms = divmod(rem, 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{ms:03d}"


def build_srt(words: list[dict], words_per_cue: int = 5) -> str:
    if not words:
        return ""
    lines: list[str] = []
    cue_idx = 1
    for i in range(0, len(words), words_per_cue):
        chunk = words[i : i + words_per_cue]
        start = format_srt_timestamp(chunk[0]["start"])
        end = format_srt_timestamp(chunk[-1]["end"])
        text = " ".join(w["word"] for w in chunk).strip()
        lines.append(f"{cue_idx}\n{start} --> {end}\n{text}\n")
        cue_idx += 1
    return "\n".join(lines)


def transcribe(
    audio_path: Path,
    model_size: str,
    language: str | None,
    device: str,
    compute_type: str,
) -> dict:
    model = WhisperModel(model_size, device=device, compute_type=compute_type)
    segments, info = model.transcribe(
        str(audio_path),
        language=language or None,
        word_timestamps=True,
        vad_filter=True,
    )

    all_words: list[dict] = []
    all_segments: list[dict] = []
    for seg in segments:
        seg_words = []
        for w in seg.words or []:
            word_text = (w.word or "").strip()
            if not word_text:
                continue
            entry = {
                "word": word_text,
                "start": round(float(w.start), 3),
                "end": round(float(w.end), 3),
            }
            all_words.append(entry)
            seg_words.append(entry)
        all_segments.append(
            {
                "start": round(float(seg.start), 3),
                "end": round(float(seg.end), 3),
                "text": (seg.text or "").strip(),
                "words": seg_words,
            }
        )

    return {
        "language": info.language,
        "duration": round(float(info.duration), 3),
        "model": model_size,
        "words": all_words,
        "segments": all_segments,
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Whisper word-level transcription")
    parser.add_argument("audio", type=Path, help="Input audio/video file")
    parser.add_argument("--model", default="small", help="Whisper model size (tiny, base, small, medium, large-v3)")
    parser.add_argument("--language", default="id", help="Language code (e.g., id, en, or 'auto')")
    parser.add_argument("--device", default="cpu", help="Device (cpu, cuda)")
    parser.add_argument("--compute-type", default="int8", help="Compute type (int8, float16, float32)")
    parser.add_argument("--output-json", type=Path, required=True, help="Output JSON transcript path")
    parser.add_argument("--output-srt", type=Path, help="Optional output SRT subtitle path")
    parser.add_argument("--words-per-cue", type=int, default=4, help="Words per SRT cue")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    if not args.audio.exists():
        print(f"Error: audio file not found: {args.audio}", file=sys.stderr)
        return 2

    lang = None if args.language.lower() == "auto" else args.language
    result = transcribe(
        audio_path=args.audio,
        model_size=args.model,
        language=lang,
        device=args.device,
        compute_type=args.compute_type,
    )

    args.output_json.parent.mkdir(parents=True, exist_ok=True)
    args.output_json.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved transcript JSON: {args.output_json} ({len(result['words'])} words)")

    if args.output_srt:
        args.output_srt.parent.mkdir(parents=True, exist_ok=True)
        args.output_srt.write_text(
            build_srt(result["words"], words_per_cue=args.words_per_cue),
            encoding="utf-8",
        )
        print(f"Saved SRT subtitles: {args.output_srt}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
