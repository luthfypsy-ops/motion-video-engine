$ErrorActionPreference = "Stop"

Write-Host "=== Motion Video Engine Setup (Windows PowerShell) ===" -ForegroundColor Cyan

# 1. Check Node.js >= 22
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw "Node.js >= 22.19.0 diperlukan. Instal via winget install OpenJS.NodeJS.LTS"
}
$nodeMajor = [int](node -p "process.versions.node.split('.')[0]")
if ($nodeMajor -lt 22) {
    throw "Node.js >= 22 diperlukan (ditemukan $(node -v))."
}
Write-Host "[OK] Node.js $(node -v)" -ForegroundColor Green

# 2. Check FFmpeg
if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue) -or -not (Get-Command ffprobe -ErrorAction SilentlyContinue)) {
    if (Get-Command winget -ErrorAction SilentlyContinue) {
        Write-Host "[..] Menginstal FFmpeg via winget..."
        winget install --id Gyan.FFmpeg -e --accept-source-agreements --accept-package-agreements
        Write-Host "Restart terminal jika ffmpeg belum terdeteksi di PATH." -ForegroundColor Yellow
    } else {
        throw "FFmpeg tidak ditemukan. Instal FFmpeg dan tambahkan ke PATH."
    }
}
Write-Host "[OK] FFmpeg terdeteksi" -ForegroundColor Green

# 3. Install Node dependencies
Write-Host "[..] Menginstal HyperFrames & GSAP..."
npm install

# 4. Download Chrome Headless Shell
Write-Host "[..] Menyiapkan Chrome Headless Shell..."
npx hyperframes browser ensure

# 5. Python virtual environment + Edge TTS + faster-whisper
if (-not (Test-Path ".venv")) {
    Write-Host "[..] Membuat .venv Python..."
    python -m venv .venv
}
Write-Host "[..] Menginstal edge-tts dan faster-whisper..."
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt

Write-Host "`n=== Setup selesai! ===" -ForegroundColor Green
Write-Host "Contoh buat proyek: .\.venv\Scripts\python.exe scripts\build_project.py --template vertical-9x16 --script examples\sample-id.txt --name demo-9x16"
Write-Host "Contoh render MP4:  npx hyperframes render -c projects\demo-9x16 -o outputs\demo-9x16.mp4"
