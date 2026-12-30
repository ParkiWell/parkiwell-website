"""Prepare the Motion Coach demonstration: clips, posters, and body positions.

The clips are public domain footage from the National Institute on Aging, NIH,
which the app uses as well. This script separates the instructor from the
studio set, tones the picture in the site's blues, and writes the body
positions that the app's pose model found in each clip.

Setup and use:
    python3 -m venv .venv && .venv/bin/pip install onnxruntime \
        opencv-python-headless numpy pillow
    .venv/bin/python scripts/art/instructor.py MOTION_DIR MODEL OUT_DIR EXERCISE

MOTION_DIR is `assets/motion` in the app repository. MODEL is the file
`rvm_mobilenetv3_fp32.onnx` from the Robust Video Matting releases. ffmpeg has
to be on the PATH.
"""

import json
import pathlib
import subprocess
import sys

import cv2
import numpy as np
import onnxruntime
from PIL import Image

WIDTH, HEIGHT = 864, 720
SOURCE = np.array([648, 480])

# Exercise, crop center and width in source pixels, and the top of the crop.
EXERCISES = {
    "arm-raise": ("seated_bilateral_lateral_arm_raise", 328, 576, 0),
    "elbow-bends": ("seated_bilateral_elbow_flexion", 324, 576, 0),
    "sit-to-stand": ("sit_to_stand", 336, 480, 44),
}

# Joints to draw, in the order the site expects: shoulders, elbows, wrists,
# hips, knees, ankles, left before right.
DRAWN = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]


def color(code):
    return np.array([int(code[i : i + 2], 16) for i in (1, 3, 5)], float)


def tone(light, stops):
    positions = [p for p, _ in stops]
    return np.stack([np.interp(light, positions, [color(c)[k] for _, c in stops]) for k in range(3)], -1)


def body_area(points, index):
    """Return a soft mask around the skeleton.

    The matting model mistakes parts of the bright backdrop for skin. Nothing
    farther from a bone than a limb is thick can belong to the person.
    """
    mask = np.zeros((SOURCE[1], SOURCE[0]), np.uint8)
    at = lambda joint: points[index[joint]]
    scale = np.hypot(*(at(11) - at(12)))
    limbs = [
        (11, 13, 0.17), (13, 15, 0.15), (12, 14, 0.17), (14, 16, 0.15), (11, 12, 0.16),
        (11, 23, 0.15), (12, 24, 0.15), (23, 24, 0.26), (23, 25, 0.34), (24, 26, 0.34),
        (25, 27, 0.26), (26, 28, 0.26), (27, 31, 0.24), (28, 32, 0.24),
    ]
    for a, b, thickness in limbs:
        cv2.line(mask, at(a).astype(int).tolist(), at(b).astype(int).tolist(), 255, max(1, int(2 * thickness * scale)))
    for wrist, elbow in ((15, 13), (16, 14)):
        hand = at(wrist) + (at(wrist) - at(elbow)) * 0.32
        cv2.circle(mask, hand.astype(int).tolist(), int(0.3 * scale), 255, -1)
    cv2.fillPoly(mask, [np.array([at(j) for j in (11, 12, 24, 23)], int)], 255)
    neck = (at(11) + at(12)) / 2
    head = at(0) + (at(0) - neck) * 0.12
    cv2.circle(mask, head.astype(int).tolist(), int(0.6 * scale), 255, -1)
    cv2.line(mask, at(0).astype(int).tolist(), neck.astype(int).tolist(), 255, int(0.5 * scale))
    return cv2.GaussianBlur(mask.astype(np.float32) / 255, (0, 0), 3.2)


def brightness(rgb, smoothing):
    gray = ((rgb @ np.array([0.38, 0.5, 0.12])) / 255).astype(np.float32)
    return cv2.bilateralFilter(gray, 5, smoothing, 3)


def picture(rgb, foreground, matte):
    """Light the person in blues and leave the room nearly dark.

    `foreground` is the model's estimate of the person without the backdrop,
    which is bright enough to show as an outline around hair and arms.
    """
    # Move the edge inward, because the outermost pixels are mostly backdrop.
    alpha = np.clip((matte - 0.32) / 0.5, 0, 1)
    alpha = cv2.GaussianBlur(alpha * alpha * (3 - 2 * alpha), (0, 0), 0.8)[..., None]
    # Darken toward the edge, as light from the front does on a round form.
    rim = cv2.GaussianBlur(matte, (0, 0), 3.5)
    rim = np.clip((rim - 0.36) / 0.5, 0, 1)
    light = brightness(foreground, 0.05) * (0.45 + 0.55 * rim)
    person = tone(
        np.clip((light - 0.03) * 1.2, 0, 1) ** 0.8,
        [(0, "#0B1838"), (0.25, "#1F4295"), (0.5, "#477BDD"), (0.75, "#93BDF8"), (1, "#E8F3FF")],
    )
    room = tone(np.clip(brightness(rgb, 0.08), 0, 1), [(0, "#081126"), (0.5, "#0D1C40"), (1, "#142D62")])
    room = cv2.GaussianBlur(room.astype(np.float32), (0, 0), 2.2)
    return person * alpha + room * (1 - alpha)


def angle(a, b, c):
    u, v = a - b, c - b
    cosine = (u * v).sum(-1) / (np.linalg.norm(u, axis=-1) * np.linalg.norm(v, axis=-1) + 1e-6)
    return np.degrees(np.arccos(np.clip(cosine, -1, 1)))


def effort(name, points, index):
    """Return how far through the movement each frame is, from 0 to 1."""
    at = lambda joint: points[:, index[joint]]
    if name == "arm-raise":
        value = (angle(at(23), at(11), at(15)) + angle(at(24), at(12), at(16))) / 2
    elif name == "elbow-bends":
        value = 180 - (angle(at(11), at(13), at(15)) + angle(at(12), at(14), at(16))) / 2
    else:
        value = -(at(23)[:, 1] + at(24)[:, 1]) / 2
    low, high = np.percentile(value, 4), np.percentile(value, 96)
    return np.clip((value - low) / (high - low), 0, 1)


def repetitions(range_of_motion):
    """Count a repetition when the movement goes out and comes back."""
    frames, out = [], False
    for frame, value in enumerate(range_of_motion):
        if value > 0.75:
            out = True
        elif out and value < 0.25:
            out = False
            frames.append(frame)
    return frames


def main():
    motion, model, out, name = pathlib.Path(sys.argv[1]), sys.argv[2], pathlib.Path(sys.argv[3]), sys.argv[4]
    exercise, center, width, top = EXERCISES[name]
    height = round(width * HEIGHT / WIDTH)
    left = max(0, min(SOURCE[0] - width, center - width // 2))
    track = json.loads((motion / "tracks" / f"{exercise}.clip-track.v1.json").read_text())
    index = {joint: k for k, joint in enumerate(track["joints"])}
    points = np.array(track["points"]).reshape(-1, len(index), 2) / 1e4 * SOURCE
    out.mkdir(parents=True, exist_ok=True)

    progress = effort(name, points, index)
    # The poster shows the first repetition at full range, and playback starts there.
    poster = int(np.argmax(progress[: repetitions(progress)[0]]))
    drawn = points[:, [index[j] for j in DRAWN]]
    drawn = (drawn - [left, top]) / [width, height] * 1000
    (out / f"{name}.json").write_text(
        json.dumps(
            {
                "step": round(track["frame_interval_ms"] / 1000, 5),
                "poster": poster,
                "range": [round(float(v) * 100) for v in progress],
                "repetitions": repetitions(progress),
                "points": [[int(round(v)) for v in frame.ravel()] for frame in drawn],
            },
            separators=(",", ":"),
        )
    )

    session = onnxruntime.InferenceSession(model, providers=["CPUExecutionProvider"])
    memory = [np.zeros([1, 1, 1, 1], np.float32)] * 4
    video = cv2.VideoCapture(str(motion / "videos" / f"{exercise}.demo.mp4"))
    encoder = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{WIDTH}x{HEIGHT}", "-r", "30",
         "-i", "-", "-c:v", "libx264", "-preset", "veryslow", "-crf", "28", "-pix_fmt", "yuv420p",
         "-movflags", "+faststart", "-an", str(out / f"{name}.mp4")],
        stdin=subprocess.PIPE,
    )
    across, down = np.meshgrid(np.arange(WIDTH) / WIDTH - 0.5, np.arange(HEIGHT) / HEIGHT - 0.5)
    corner = np.clip((np.hypot(across, down) - 0.42) * 1.3, 0, 0.55)[..., None]
    frame = 0
    while True:
        ok, image = video.read()
        if not ok:
            break
        rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        inputs = {f"r{k + 1}i": m for k, m in enumerate(memory)}
        inputs["src"] = (rgb.astype(np.float32) / 255).transpose(2, 0, 1)[None]
        inputs["downsample_ratio"] = np.array([1.0], np.float32)
        result = session.run(None, inputs)
        memory = result[2:]
        joints = points[min(len(points) - 1, frame // 2)]
        foreground = result[0][0].transpose(1, 2, 0) * 255
        matte = result[1][0, 0] * body_area(joints, index)
        toned = picture(rgb, foreground, matte)[top : top + height, left : left + width]
        large = cv2.resize(toned.astype(np.float32), (WIDTH, HEIGHT), interpolation=cv2.INTER_LANCZOS4)
        large += (large - cv2.GaussianBlur(large, (0, 0), 2)) * 0.45
        large = large * (1 - corner) + color("#081126") * corner
        final = np.clip(large, 0, 255).astype(np.uint8)
        encoder.stdin.write(final.tobytes())
        if frame == poster * 2:
            Image.fromarray(final).save(out / f"{name}.png")
        frame += 1
    encoder.stdin.close()
    encoder.wait()
    print(name, frame, "frames,", len(repetitions(progress)), "repetitions")


if __name__ == "__main__":
    main()
