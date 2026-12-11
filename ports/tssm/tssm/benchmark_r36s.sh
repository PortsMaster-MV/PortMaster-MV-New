#!/bin/bash
set -u

GAMEDIR="$(cd "$(dirname "$0")" && pwd)"
cd "$GAMEDIR" || exit 1

DURATION=45
GPU_TEST=0

for arg in "$@"; do
    case "$arg" in
        --gpu) GPU_TEST=1 ;;
        [0-9]*) DURATION="$arg" ;;
        *) echo "Uso: $0 [segundos] [--gpu]"; exit 1 ;;
    esac
done

if [ ! -f "$GAMEDIR/disc/sys/main.dol" ]; then
    echo "ERRO: pasta 'disc' nao encontrada em $GAMEDIR/disc"
    exit 1
fi

LOG="$GAMEDIR/benchmark_log.txt"
: > "$LOG"

BIN="$GAMEDIR/tssm"
TMP_BIN=""

chmod +x "$BIN" 2>/dev/null || true
if [ ! -x "$BIN" ]; then
    TMP_BIN="/tmp/tssm_r36s"
    cp "$BIN" "$TMP_BIN" && chmod +x "$TMP_BIN"
    BIN="$TMP_BIN"
fi

GOV_PATH="/sys/devices/system/cpu/cpu0/cpufreq/scaling_governor"
ORIG_GOV=""
cleanup() {
    if [ -n "$ORIG_GOV" ] && [ -w "$GOV_PATH" ]; then
        echo "$ORIG_GOV" > "$GOV_PATH" 2>/dev/null || true
    fi
    if [ -n "$TMP_BIN" ] && [ -f "$TMP_BIN" ]; then
        rm -f "$TMP_BIN" 2>/dev/null || true
    fi
}
trap cleanup EXIT INT TERM

if [ -r "$GOV_PATH" ]; then
    ORIG_GOV="$(cat "$GOV_PATH" 2>/dev/null || true)"
    if [ -w "$GOV_PATH" ]; then
        echo performance > "$GOV_PATH" 2>/dev/null || true
    fi
fi

read_temp() {
    for z in /sys/class/thermal/thermal_zone*/temp; do
        if [ -r "$z" ]; then
            t="$(cat "$z" 2>/dev/null || echo 0)"
            if [ "$t" -gt 1000 ] 2>/dev/null; then
                echo "$((t / 1000))C"
            else
                echo "${t}C"
            fi
            return
        fi
    done
    echo "n/a"
}

{
    echo "=== R36S tssm-recomp benchmark ==="
    echo "Date: $(date 2>/dev/null || true)"
    echo "Binary: $BIN"
    echo "Duration: ${DURATION}s | GPU_TEST=${GPU_TEST} | TSSM_GX_THREADS=${TSSM_GX_THREADS:-2}"
    echo "Kernel: $(uname -a)"
    echo "ldd: $(ldd --version 2>&1 | head -n 1)"
    echo "CPU governor: $(cat "$GOV_PATH" 2>/dev/null || echo 'n/a') (orig: ${ORIG_GOV:-n/a})"
    echo "CPU cur freq kHz: $(cat /sys/devices/system/cpu/cpu0/cpufreq/scaling_cur_freq 2>/dev/null || echo 'n/a')"
    echo "Temp initial: $(read_temp)"
    echo "--- free -m ---"
    free -m 2>/dev/null || true
    echo "--- running tssm ---"
} | tee -a "$LOG"

export TSSM_HEADLESS=1
export TSSM_MUTE=1
export TSSM_SURVEY=1
export TSSM_TRACE_PERF=1
export TSSM_BOOT=BB01
export TSSM_FPS=60
export TSSM_GX_THREADS="${TSSM_GX_THREADS:-2}"

if [ "$GPU_TEST" -eq 1 ]; then
    export TSSM_SCREENSHOT=180
    export WGPU_BACKEND=gl
    mkdir -p "$GAMEDIR/screenshots"
fi

"$BIN" "$GAMEDIR/disc" >> "$LOG" 2>&1 &
PID=$!

# Fallback in case filesystem reports +x on stat but is mounted noexec
sleep 1
if ! kill -0 "$PID" 2>/dev/null && [ -z "$TMP_BIN" ]; then
    wait "$PID" 2>/dev/null || true
    TMP_BIN="/tmp/tssm_r36s"
    cp "$GAMEDIR/tssm" "$TMP_BIN" && chmod +x "$TMP_BIN"
    BIN="$TMP_BIN"
    echo "[info] Retrying from /tmp due to noexec mount..." | tee -a "$LOG"
    "$BIN" "$GAMEDIR/disc" >> "$LOG" 2>&1 &
    PID=$!
fi

PEAK_HWM_KB=0
PEAK_RSS_KB=0
ELAPSED=0

while kill -0 "$PID" 2>/dev/null; do
    if [ -r "/proc/$PID/status" ]; then
        RSS="$(awk '/^VmRSS:/ {print $2}' "/proc/$PID/status" 2>/dev/null || echo 0)"
        HWM="$(awk '/^VmHWM:/ {print $2}' "/proc/$PID/status" 2>/dev/null || echo 0)"
        [ -n "$RSS" ] && [ "$RSS" -gt "$PEAK_RSS_KB" ] 2>/dev/null && PEAK_RSS_KB="$RSS"
        [ -n "$HWM" ] && [ "$HWM" -gt "$PEAK_HWM_KB" ] 2>/dev/null && PEAK_HWM_KB="$HWM"
        LINE="[${ELAPSED}/${DURATION}s] RAM=${RSS:-0}kB (pico=${HWM:-0}kB) Temp=$(read_temp)"
        echo "$LINE"
        echo "[monitor] $LINE Freq=$(cat /sys/devices/system/cpu/cpu0/cpufreq/scaling_cur_freq 2>/dev/null || echo n/a)kHz" >> "$LOG"
    fi
    if [ "$ELAPSED" -ge "$DURATION" ]; then
        break
    fi
    sleep 2
    ELAPSED=$((ELAPSED + 2))
done

EXIT_STATUS="still_running"
if kill -0 "$PID" 2>/dev/null; then
    kill -TERM "$PID" 2>/dev/null || true
    sleep 1
    kill -KILL "$PID" 2>/dev/null || true
    wait "$PID" 2>/dev/null || true
else
    wait "$PID" 2>/dev/null
    EXIT_STATUS="exited_$?"
fi

{
    echo ""
    echo "=== SUMMARY ==="
    echo "Status at end: $EXIT_STATUS"
    echo "Peak VmRSS: $((PEAK_RSS_KB / 1024)) MB (${PEAK_RSS_KB} kB)"
    echo "Peak VmHWM: $((PEAK_HWM_KB / 1024)) MB (${PEAK_HWM_KB} kB)"
    echo "Temp final: $(read_temp)"
    echo "--- perf lines ---"
    grep -E '^\[perf\]|^\[vi\]|^\[scene\]|^\[watchdog\]|^\[render\]' "$LOG" || true
} | tee -a "$LOG"