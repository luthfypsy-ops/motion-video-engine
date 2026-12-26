#!/usr/bin/env python3
"""FFmpeg / FFprobe helpers for duration probing, loudness normalization, and BGM ducking."""

from __future__ import annotations

import json
import subprocess
from pathlib import Path


def probe_duration(media_path: Path) -> float:
    """Return media duration in seconds using ffprobe."""
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "json",
        str(media_path),
    ]
    proc = subprocess.run(cmd, check=True, capture_output=True, text=True)
    data = json.loads(proc.stdout)
    return float(data["format"]["duration"])


def normalize_audio(input_path: Path, output_path: Path, target_lufs: float = -14.0) -> Path:
    """Normalize speech loudness using FFmpeg loudnorm filter."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(input_path),
        "-af",
        f"loudnorm=I={target_lufs}:TP=-1.5:LRA=11",
        "-ar",
        "44100",
        "-c:a",
        "libmp3lame",
        "-b:a",
        "192k",
        str(output_path),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    return output_path


def mix_with_bgm(
    voice_path: Path,
    bgm_path: Path,
    output_path: Path,
    bgm_volume: float = 0.16,
) -> Path:
    """Mix background music beneath voiceover with sidechain ducking."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    duration = probe_duration(voice_path)
    filter_complex = (
        f"[1:a]volume={bgm_volume},aloop=loop=-1:size=2e+09,atrim=0:{duration:.3f},"
        f"afade=t=out:st={max(0.0, duration - 1.5):.3f}:d=1.5[bgm];"
        "[bgm][0:a]sidechaincompress=threshold=0.05:ratio=6:attack=20:release=300[ducked];"
        "[0:a][ducked]amix=inputs=2:duration=first:dropout_transition=2[out]"
    )
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(voice_path),
        "-i",
        str(bgm_path),
        "-filter_complex",
        filter_complex,
        "-map",
        "[out]",
        "-ar",
        "44100",
        "-c:a",
        "libmp3lame",
        "-b:a",
        "192k",
        str(output_path),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    return output_path
