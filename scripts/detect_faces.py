#!/usr/bin/env python3
"""Detect faces through a video (YuNet) so on-screen text can avoid them.
Writes JSON: [{"t": seconds, "faces": [[x, y, w, h], ...]}] in the video's pixel coords.
Usage: python3 scripts/detect_faces.py in.mp4 out.json [--fps 6]
"""
import argparse, json, cv2
p = argparse.ArgumentParser(); p.add_argument('input'); p.add_argument('output'); p.add_argument('--fps', type=float, default=6)
a = p.parse_args()
cap = cv2.VideoCapture(a.input)
src_fps = cap.get(cv2.CAP_PROP_FPS); W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)); H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
s = 0.5; dw, dh = int(W * s), int(H * s)
det = cv2.FaceDetectorYN.create('assets/models/face_detection_yunet_2023mar.onnx', '', (dw, dh), 0.6, 0.3, 50)
step = max(1, round(src_fps / a.fps)); out = []; i = 0
while True:
    ok = cap.grab()
    if not ok: break
    if i % step == 0:
        _, fr = cap.retrieve()
        _, faces = det.detect(cv2.resize(fr, (dw, dh)))
        boxes = [] if faces is None else [[round(f[0] / s), round(f[1] / s), round(f[2] / s), round(f[3] / s)] for f in faces if f[14] > 0.6]
        out.append({'t': round(i / src_fps, 3), 'faces': boxes})
    i += 1
json.dump({'width': W, 'height': H, 'frames': out}, open(a.output, 'w'))
print(len(out), 'samples,', sum(1 for o in out if o['faces']), 'with faces')
