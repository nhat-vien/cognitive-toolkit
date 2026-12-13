"""Build a 60-minute 1080p YouTube Sleep Meditation MP4 for Haven.

Pipeline:
  1. Audio master (--stage audio): Mixes Vietnamese guided voice WAV with seamless
     looped forest brook + subtle warm 432Hz harmonic pad up to 60:00 (3600s),
     with gentle 5s fade-in and 25s fade-out, encoded as 48kHz stereo AAC 192kbps.
  2. Visual & Mux (--stage video): Composites crisp dark-sleep 1920x1080 frame with
     Vietnamese Haven typography + YouTube thumbnail PNG, renders a seamless 16-second
     24fps breathing-glow/moonlight loop, and stream-loop muxes it with the 60-minute
     audio master into a YouTube-ready 1080p MP4 (+faststart).
"""

import argparse
import math
import os
import subprocess
import sys

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VIDEO_DIR = os.path.join(REPO_ROOT, "voice", "video")

VOICE_WAV = os.path.join(
    REPO_ROOT, "voice", "chirp3", "thien_tinh_giac_giua_dem_haven_full_Neural2A_080.wav"
)
BROOK_WAV = os.path.join(
    REPO_ROOT, "apps", "mobile-flutter", "assets", "audio", "brook_432hz_loop.wav"
)
FREQ432_WAV = os.path.join(
    REPO_ROOT, "apps", "mobile-flutter", "assets", "audio", "freq_432hz_loop.wav"
)
RAW_BG_PNG = os.path.join(VIDEO_DIR, "haven_night_lake_raw.png")
MASTER_AUDIO_M4A = os.path.join(VIDEO_DIR, "thien_tinh_giac_giua_dem_60p_master.m4a")
THUMBNAIL_PNG = os.path.join(VIDEO_DIR, "Haven_Thien_Tinh_Giac_Giua_Dem_Thumbnail.png")
LOOP_VIDEO_MP4 = os.path.join(VIDEO_DIR, "haven_breathing_loop_16s.mp4")
FINAL_MP4 = os.path.join(VIDEO_DIR, "Haven_Thien_Tinh_Giac_Giua_Dem_60_Phut.mp4")

TOTAL_DURATION_SEC = 3600  # 60 minutes


def get_ffmpeg() -> str:
    return imageio_ffmpeg.get_ffmpeg_exe()


def build_audio_master(total_seconds: int = TOTAL_DURATION_SEC) -> None:
    os.makedirs(VIDEO_DIR, exist_ok=True)
    ffmpeg = get_ffmpeg()
    fade_out_start = max(0, total_seconds - 25)

    # Voice starts at 4.0s, warm gentle treble roll-off, clean level
    # Brook loops seamlessly, lowpassed to 2100Hz so it's silky night stream (zero harsh hiss)
    # 432Hz pad loops seamlessly, lowpassed to 460Hz at subtle 7% undertone
    filter_complex = (
        f"[0:a]aresample=48000,aformat=channel_layouts=stereo,"
        f"adelay=4000|4000,treble=g=-1.5:f=5000,volume=1.0,apad=whole_dur={total_seconds}[v];"
        f"[1:a]aresample=48000,aformat=channel_layouts=stereo,"
        f"lowpass=f=2100,volume=0.22,atrim=0:{total_seconds},"
        f"afade=t=in:st=0:d=5,afade=t=out:st={fade_out_start}:d=25[b];"
        f"[2:a]aresample=48000,aformat=channel_layouts=stereo,"
        f"lowpass=f=460,volume=0.07,atrim=0:{total_seconds},"
        f"afade=t=in:st=0:d=6,afade=t=out:st={fade_out_start}:d=25[h];"
        f"[v][b][h]amix=inputs=3:duration=longest:normalize=0,"
        f"alimiter=limit=0.92,atrim=0:{total_seconds}[out]"
    )

    cmd = [
        ffmpeg,
        "-y",
        "-i",
        VOICE_WAV,
        "-stream_loop",
        "-1",
        "-i",
        BROOK_WAV,
        "-stream_loop",
        "-1",
        "-i",
        FREQ432_WAV,
        "-filter_complex",
        filter_complex,
        "-map",
        "[out]",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-ar",
        "48000",
        "-ac",
        "2",
        MASTER_AUDIO_M4A,
    ]
    print(f"Mixing {total_seconds // 60}-minute master audio -> {MASTER_AUDIO_M4A}...")
    subprocess.run(cmd, check=True)
    size_mb = os.path.getsize(MASTER_AUDIO_M4A) / (1024 * 1024)
    print(f"Audio master ready: {MASTER_AUDIO_M4A} ({size_mb:.2f} MB)")


def load_font(name: str, size: int) -> ImageFont.FreeTypeFont:
    font_path = os.path.join("C:\\Windows\\Fonts", name)
    if os.path.exists(font_path):
        return ImageFont.truetype(font_path, size)
    return ImageFont.load_default()


def fit_cover_1080p(img: Image.Image) -> Image.Image:
    target_w, target_h = 1920, 1080
    src_w, src_h = img.size
    scale = max(target_w / src_w, target_h / src_h)
    new_w, new_h = int(round(src_w * scale)), int(round(src_h * scale))
    resized = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
    left = (new_w - target_w) // 2
    top = (new_h - target_h) // 2
    return resized.crop((left, top, left + target_w, top + target_h)).convert("RGBA")


def create_overlay_layer(for_thumbnail: bool = False) -> Image.Image:
    w, h = 1920, 1080
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)

    # Subtle dark top-left radial vignette so typography is ultra-legible yet sleep-friendly
    vignette = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    vdraw = ImageDraw.Draw(vignette)
    for r in range(950, 0, -25):
        alpha = int(115 * (1 - r / 950) ** 1.4)
        vdraw.ellipse((40 - r, 20 - r, 40 + r, 20 + r), fill=(6, 12, 20, alpha))
    layer = Image.alpha_composite(layer, vignette)
    draw = ImageDraw.Draw(layer)

    if for_thumbnail:
        font_brand = load_font("segoeuib.ttf", 38)
        font_title = load_font("segoeuib.ttf", 92)
        font_sub = load_font("segoeuisl.ttf", 48)
        font_badge = load_font("segoeuib.ttf", 34)

        draw.text((100, 92), "HAVEN", font=font_brand, fill=(158, 226, 212, 235))
        draw.text((100, 165), "Thiền Ngủ Ngon", font=font_title, fill=(242, 249, 248, 250))
        draw.text((100, 275), "Tỉnh Giấc Giữa Đêm", font=font_title, fill=(186, 235, 224, 248))
        draw.text(
            (100, 405),
            "Thả lỏng cơ thể · Buông lo âu · Ngủ lại thật êm",
            font=font_sub,
            fill=(212, 229, 227, 235),
        )
        # Duration pill
        draw.rounded_rectangle(
            (100, 495, 365, 562),
            radius=32,
            fill=(24, 56, 62, 210),
            outline=(138, 212, 198, 200),
            width=2,
        )
        draw.text((138, 507), "60 PHÚT", font=font_badge, fill=(235, 252, 248, 255))
    else:
        # Subtle, calm, non-glaring typography for the actual 60-min dark sleep video
        font_brand = load_font("segoeuib.ttf", 28)
        font_title = load_font("segoeuisl.ttf", 58)
        font_sub = load_font("segoeuil.ttf", 30)

        draw.text((92, 78), "HAVEN", font=font_brand, fill=(152, 216, 204, 195))
        draw.text(
            (92, 122),
            "Thiền Ngủ Ngon · Tỉnh Giấc Giữa Đêm",
            font=font_title,
            fill=(232, 244, 242, 210),
        )
        draw.text(
            (92, 200),
            "60 Phút · Buông Thư & Hồi Phục",
            font=font_sub,
            fill=(182, 209, 206, 175),
        )

    return layer


def build_video_and_mux(total_seconds: int = TOTAL_DURATION_SEC) -> None:
    if not os.path.exists(RAW_BG_PNG):
        raise FileNotFoundError(f"Missing background artwork: {RAW_BG_PNG}")
    if not os.path.exists(MASTER_AUDIO_M4A):
        raise FileNotFoundError(f"Missing master audio: {MASTER_AUDIO_M4A}")

    ffmpeg = get_ffmpeg()
    raw_img = Image.open(RAW_BG_PNG)
    base_1080 = fit_cover_1080p(raw_img)

    # Save crisp YouTube thumbnail
    thumb_overlay = create_overlay_layer(for_thumbnail=True)
    thumb = Image.alpha_composite(base_1080, thumb_overlay).convert("RGB")
    thumb.save(THUMBNAIL_PNG, quality=95)
    print(f"Saved YouTube thumbnail -> {THUMBNAIL_PNG}")

    # Dim the video background slightly (82% brightness) so it's ultra-gentle in a dark bedroom
    base_arr = np.asarray(base_1080.convert("RGB"), dtype=np.float32) * 0.84
    overlay_img = create_overlay_layer(for_thumbnail=False)
    ov_arr = np.asarray(overlay_img, dtype=np.float32)
    ov_rgb = ov_arr[:, :, :3]
    ov_alpha = ov_arr[:, :, 3:4] / 255.0

    # Precompute a soft radial breathing-glow mask centered near the moon/water reflection
    h, w = 1080, 1920
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    cx, cy = w * 0.62, h * 0.44
    dist = np.sqrt(((xx - cx) / 720.0) ** 2 + ((yy - cy) / 480.0) ** 2)
    glow_mask = np.clip(1.0 - dist, 0.0, 1.0) ** 2.2
    glow_mask = glow_mask[:, :, None]  # (H, W, 1)

    # Render a seamless 16-second 24fps breathing-glow loop (384 frames) directly into ffmpeg stdin
    fps = 24
    loop_sec = 16
    total_frames = fps * loop_sec

    loop_cmd = [
        ffmpeg,
        "-y",
        "-f",
        "rawvideo",
        "-vcodec",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        f"{w}x{h}",
        "-r",
        str(fps),
        "-i",
        "-",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "19",
        "-pix_fmt",
        "yuv420p",
        "-g",
        str(fps * 4),
        LOOP_VIDEO_MP4,
    ]
    print(f"Rendering seamless {loop_sec}s 1080p breathing-glow loop ({total_frames} frames)...")
    proc = subprocess.Popen(loop_cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None

    # Pre-blend base with static typography once, then modulate with smooth sinusoidal breathing glow
    static_rgb = base_arr * (1.0 - ov_alpha) + ov_rgb * ov_alpha
    glow_color = np.array([[[16.0, 28.0, 34.0]]], dtype=np.float32)

    for frame_idx in range(total_frames):
        # Smooth 16s breath cycle (0 -> 1 -> 0 seamlessly)
        phase = 0.5 - 0.5 * math.cos(2.0 * math.pi * frame_idx / total_frames)
        # Subtle breathing shimmer (+0 to +10% gentle moonlight warmth + tiny global breath)
        frame = static_rgb * (0.96 + 0.05 * phase) + glow_mask * glow_color * phase
        frame_u8 = np.clip(frame, 0, 255).astype(np.uint8)
        proc.stdin.write(frame_u8.tobytes())

    proc.stdin.close()
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"ffmpeg loop render failed with code {ret}")
    print(f"Seamless 16s loop ready: {LOOP_VIDEO_MP4}")

    # Mux seamless loop with 60-minute master audio using stream copy (super fast!)
    mux_cmd = [
        ffmpeg,
        "-y",
        "-stream_loop",
        "-1",
        "-i",
        LOOP_VIDEO_MP4,
        "-i",
        MASTER_AUDIO_M4A,
        "-map",
        "0:v:0",
        "-map",
        "1:a:0",
        "-c:v",
        "copy",
        "-c:a",
        "copy",
        "-t",
        str(total_seconds),
        "-movflags",
        "+faststart",
        FINAL_MP4,
    ]
    print(f"Muxing final {total_seconds // 60}-minute 1080p YouTube MP4 -> {FINAL_MP4}...")
    subprocess.run(mux_cmd, check=True)
    size_mb = os.path.getsize(FINAL_MP4) / (1024 * 1024)
    print(f"DONE! Final MP4 ready: {FINAL_MP4} ({size_mb:.2f} MB)")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--stage", choices=["audio", "video", "all"], default="all")
    parser.add_argument("--duration", type=int, default=TOTAL_DURATION_SEC)
    args = parser.parse_args()

    if args.stage in ("audio", "all"):
        build_audio_master(args.duration)
    if args.stage in ("video", "all"):
        build_video_and_mux(args.duration)


if __name__ == "__main__":
    main()
