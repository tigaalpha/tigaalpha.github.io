// This is a quality gate on the image, not model confidence or a clinical measurement.
// The same inset is drawn on the preview. Reject the whole sample if either hand clips.
export const GUIDE_INSET = 0.055;
export function handCheck(hands, light) {
  if (!Number.isFinite(light) || light < 38 || light > 238) return "light";
  if (!hands?.length) return "frame";
  for (const points of hands) {
    if (
      points?.length !== 21 ||
      points.some(
        (p) =>
          !p ||
          !Number.isFinite(p.x) ||
          !Number.isFinite(p.y) ||
          Math.min(p.x, p.y, 1 - p.x, 1 - p.y) < GUIDE_INSET
      )
    )
      return "frame";
    const span = (a, b) =>
      Math.hypot(points[a].x - points[b].x, points[a].y - points[b].y);
    // A distant hand or foreshortened palm cannot support the wrist / curl heuristics.
    if (span(0, 12) < 0.12 || span(5, 17) < 0.045 || span(0, 9) < 0.055)
      return "angle";
  }
  return "ready";
}
export function sampleBrightness(video, context) {
  try {
    context.drawImage(video, 0, 0, 16, 12);
    const rgba = context.getImageData(0, 0, 16, 12).data;
    let sum = 0;
    for (let i = 0; i < rgba.length; i += 4)
      sum += rgba[i] * 0.2126 + rgba[i + 1] * 0.7152 + rgba[i + 2] * 0.0722;
    return sum / (rgba.length / 4);
  } catch {
    return null;
  }
}

// A comparison starts with 2s to put the hand back on the piano. Require
// uninterrupted, fresh frames throughout the same five-beat exercise.
export function newHandPass(before = null) {
  return {
    before,
    after: null,
    phase: "play",
    beat: -2,
    started: null,
    last: null,
    total: 0,
    aligned: 0,
  };
}
export function sampleHandPass(pass, now, ready, wristOk) {
  if (!pass || pass.phase !== "play") return;
  if (!ready || (pass.last !== null && now - pass.last > 450)) {
    Object.assign(pass, newHandPass(pass.before));
    return;
  }
  pass.last = now;
  if (pass.started === null) pass.started = now;
  pass.beat = Math.floor((now - pass.started) / 1000) - 2;
  if (pass.beat < 0) return;
  if (pass.beat < 5) {
    pass.total++;
    if (wristOk) pass.aligned++;
    return;
  }
  if (pass.total < 15) {
    Object.assign(pass, newHandPass(pass.before));
    return;
  }
  const ratio = Math.round((100 * pass.aligned) / pass.total);
  if (pass.before === null) pass.before = ratio;
  else pass.after = ratio;
  pass.phase = "result";
}
