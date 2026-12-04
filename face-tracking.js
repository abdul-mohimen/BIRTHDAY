/*
 * Real-time face tracking for Animated ASCII Portrait.
 * The MediaPipe model runs in the browser. Webcam frames are never uploaded
 * by this script; only the model/WASM assets are downloaded from their CDNs.
 */
import {
  FaceLandmarker,
  FilesetResolver,
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm";

const WASM_ROOT = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

let landmarker = null;
let lastVideoTime = -1;
let lastState = null;
let initialization = null;

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const average = (...points) => ({
  x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
  y: points.reduce((sum, point) => sum + point.y, 0) / points.length,
});

async function initialize() {
  if (landmarker) return true;
  if (initialization) return initialization;
  initialization = (async () => {
    const fileset = await FilesetResolver.forVisionTasks(WASM_ROOT);
    try {
      landmarker = await FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
        runningMode: "VIDEO",
        numFaces: 1,
        outputFaceBlendshapes: true,
      });
    } catch (gpuError) {
      console.warn("GPU face tracking unavailable; falling back to CPU:", gpuError);
      landmarker = await FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: "CPU" },
        runningMode: "VIDEO",
        numFaces: 1,
        outputFaceBlendshapes: true,
      });
    }
    return true;
  })();
  try {
    return await initialization;
  } catch (error) {
    initialization = null;
    throw error;
  }
}

function detect(video, timestamp) {
  if (!landmarker || !video || video.readyState < 2) return null;
  if (video.currentTime === lastVideoTime) return lastState;
  lastVideoTime = video.currentTime;

  const result = landmarker.detectForVideo(video, timestamp);
  const points = result.faceLandmarks && result.faceLandmarks[0];
  if (!points || points.length < 455) {
    lastState = { found: false };
    return lastState;
  }

  // Face contour, forehead and chin anchors.
  const contourA = points[234];
  const contourB = points[454];
  const forehead = points[10];
  const chin = points[152];
  const faceLeft = Math.min(contourA.x, contourB.x);
  const faceRight = Math.max(contourA.x, contourB.x);
  const faceTop = Math.min(forehead.y, chin.y);
  const faceBottom = Math.max(forehead.y, chin.y);
  const faceWidth = Math.max(0.08, faceRight - faceLeft);
  const faceHeight = Math.max(0.12, faceBottom - faceTop);
  const faceCenterX = (faceLeft + faceRight) / 2;

  // A portrait-shaped crop follows the user's head while leaving room for hair
  // and shoulders. It is clamped to the camera image edges.
  let cropH = clamp(faceHeight * 1.72, 0.66, 0.98);
  let cropW = cropH * 0.80;
  if (cropW > 0.98) { cropW = 0.98; cropH = cropW / 0.80; }
  let cropX = clamp(faceCenterX - cropW / 2, 0, 1 - cropW);
  let cropY = clamp(faceTop - faceHeight * 0.20, 0, 1 - cropH);
  // Keep the face close to the vertical centre if the crop hits an edge.
  cropX = clamp(cropX, 0, 1 - cropW);
  cropY = clamp(cropY, 0, 1 - cropH);
  const crop = { x: cropX, y: cropY, w: cropW, h: cropH };

  // The rendered webcam is mirrored. Convert source landmarks into mirrored,
  // crop-relative coordinates used by the ASCII renderer.
  const displayPoint = (point) => ({
    x: clamp(1 - (point.x - crop.x) / crop.w, 0, 1),
    y: clamp((point.y - crop.y) / crop.h, 0, 1),
  });
  const eyeOne = average(points[33], points[133]);
  const eyeTwo = average(points[362], points[263]);
  const eyes = [displayPoint(eyeOne), displayPoint(eyeTwo)].sort((a, b) => a.x - b.x);
  const eyeSeparation = Math.max(0.035, Math.abs(eyes[1].x - eyes[0].x));
  const eyeW = clamp(eyeSeparation * 0.30, 0.035, 0.12);
  const eyeH = eyeW * 0.46;
  const faceMid = displayPoint({ x: faceCenterX, y: (faceTop + faceBottom) / 2 });
  const mouthCenter = displayPoint(average(points[13], points[14]));
  const mouthCorners = [displayPoint(points[61]), displayPoint(points[291])];
  const mouthWidth = Math.max(0.035, Math.abs(mouthCorners[0].x - mouthCorners[1].x));

  let smile = 0;
  const blend = result.faceBlendshapes && result.faceBlendshapes[0];
  if (blend && blend.categories) {
    for (const category of blend.categories) {
      if (category.categoryName === "mouthSmileLeft" || category.categoryName === "mouthSmileRight") {
        smile += category.score / 2;
      }
    }
  }

  const settings = {
    eyes: eyes.map((eye) => ({ x: eye.x, y: eye.y, w: eyeW, h: eyeH })),
    face: {
      x: faceMid.x,
      y: faceMid.y,
      w: clamp((faceWidth / crop.w) * 0.62, 0.13, 0.38),
      h: clamp((faceHeight / crop.h) * 0.62, 0.20, 0.46),
    },
    mouth: {
      x: mouthCenter.x,
      y: mouthCenter.y,
      w: clamp(mouthWidth, 0.05, 0.22),
      h: 0.018,
    },
  };

  lastState = { found: true, crop, settings, smile };
  return lastState;
}

window.ASCII_FACE_TRACKER = { initialize, detect };
