#!/usr/bin/env python3
"""Generate narration audio with Edge TTS (no API key required)."""

from __future__ import annotations

import argparse
import asyncio
import json
import sys
from pathlib import Path

import edge_tts


async def list_voices(locale_prefix: str | None) -> None:
    voices = await edge_tts.list_voices()
    for v in voices:
        if locale_prefix and not v.get("Locale", "").lower().startswith(locale_prefix.lower()):
            continue
        print(f"{v['ShortName']}\t{v['Gender']}\t{v['Locale']}")


async def synthesize(
    text: str,
    voice: str,
    output_audio: Path,
    output_boundaries: Path | None = None,
    rate: str = "+0%",
    pitch: str = "+0Hz",
    volume: str = "+0%",
) -> None:
    output_audio.parent.mkdir(parents=True, exist_ok=True)
    communicate = edge_tts.Communicate(
        text=text,
        voice=voice,
        rate=rate,
        pitch=pitch,
        volume=volume,
        boundary="WordBoundary",
    )

    boundaries: list[dict] = []
    with output_audio.open("wb") as audio_file:
        async for chunk in communicate.stream():
            chunk_type = chunk.get("type")
            if chunk_type == "audio":
                audio_file.write(chunk["data"])
            elif chunk_type == "WordBoundary":
                offset_sec = chunk["offset"] / 10_000_000
                dur_sec = chunk["duration"] / 10_000_000
                boundaries.append(
                    {
                        "word": chunk["text"],
                        "start": round(offset_sec, 3),
                        "end": round(offset_sec + dur_sec, 3),
                    }
                )

    if output_boundaries is not None:
        output_boundaries.parent.mkdir(parents=True, exist_ok=True)
        output_boundaries.write_text(
            json.dumps(boundaries, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Edge TTS voiceover generator")
    parser.add_argument("--list-voices", action="store_true", help="List available voices")
    parser.add_argument("--locale", default="id-", help="Locale filter for --list-voices (e.g., id-, en-)")
    parser.add_argument("--text", help="Direct narration text")
    parser.add_argument("--text-file", type=Path, help="Path to text file containing narration script")
    parser.add_argument("--voice", default="id-ID-ArdiNeural", help="Edge TTS voice short name")
    parser.add_argument("--rate", default="+0%", help="Speech rate (e.g., +10%%, -5%%)")
    parser.add_argument("--pitch", default="+0Hz", help="Speech pitch (e.g., +2Hz, -2Hz)")
    parser.add_argument("--volume", default="+0%", help="Speech volume (e.g., +10%%)")
    parser.add_argument("--output", type=Path, help="Output MP3 file path")
    parser.add_argument("--boundaries", type=Path, help="Optional JSON output for Edge word boundaries")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    if args.list_voices:
        asyncio.run(list_voices(args.locale or None))
        return 0

    if args.text_file:
        text = args.text_file.read_text(encoding="utf-8").strip()
    elif args.text:
        text = args.text.strip()
    else:
        print("Error: provide --text or --text-file", file=sys.stderr)
        return 2

    if not text:
        print("Error: narration text is empty", file=sys.stderr)
        return 2

    if not args.output:
        print("Error: --output is required", file=sys.stderr)
        return 2

    asyncio.run(
        synthesize(
            text=text,
            voice=args.voice,
            output_audio=args.output,
            output_boundaries=args.boundaries,
            rate=args.rate,
            pitch=args.pitch,
            volume=args.volume,
        )
    )
    print(f"Generated voiceover: {args.output} (voice={args.voice})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
