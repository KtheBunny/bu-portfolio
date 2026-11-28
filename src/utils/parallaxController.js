// 首頁共用的滑鼠／觸控視差控制器。
//
// 取代每個圖層各自一個 react-just-parallax 的 <MouseParallax>：
// 原本 19 個實例各自註冊一組 window 事件、各自在每一幀寫一次 transform。
// 由於所有圖層的 lerpEase（0.06）相同、又同時掛載，它們的插值位置永遠相同，
// 因此這裡只保留一份位置、一組事件監聽、一個 rAF 迴圈，
// 並在位置收斂後停止迴圈，直到下一次指標移動才重新啟動。
//
// 數學與原套件（react-just-parallax 3.1.x 的 MouseParallax）一致：
// - 目標位置 = 指標 clientX / innerWidth * 2 - 1（Y 同理）
// - 每幀 pos = pos + (target - pos) * 0.06 * r，r = delta / 16.67（>= 1 時四捨五入），
//   delta 夾在 1～40ms；兩軸差距都 < 0.001 時視為收斂
// - 位移 = pos * innerWidth * 0.5 * strength（Y 同理）

const LERP_EASE = 0.06;
const FRAME_MS = 16.666666666666668;

const layers = new Set();

let windowWidth = 0;
let windowHeight = 0;
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;
let currentX = 0;
let currentY = 0;

let rafId = null;
let lastTimestamp = null;
let lastDelta = FRAME_MS;
let resizeTimer = null;

function renderLayer(layer) {
  let w = windowWidth;
  let h = windowHeight;
  w *= 0.5;
  h *= 0.5;
  w *= layer.strength;
  h *= layer.strength;
  const value = `translate3d(${currentX * w}px, ${currentY * h}px, 0px)`;
  if (value !== layer.last) {
    layer.last = value;
    layer.el.style.transform = value;
  }
}

function renderAll() {
  layers.forEach(renderLayer);
}

function step(timestamp) {
  const delta =
    lastTimestamp === null
      ? lastDelta
      : Math.max(Math.min(timestamp - lastTimestamp, 40), 1);
  lastTimestamp = timestamp;
  lastDelta = delta;

  if (
    Math.abs(targetX - currentX) < 0.001 &&
    Math.abs(targetY - currentY) < 0.001
  ) {
    // 已收斂：停止迴圈，等下一次指標事件再喚醒
    rafId = null;
    lastTimestamp = null;
    return;
  }

  let r = delta / FRAME_MS;
  const rounded = Math.round(r);
  if (rounded >= 1) r = rounded;

  currentX = currentX + (targetX - currentX) * (LERP_EASE * r);
  currentY = currentY + (targetY - currentY) * (LERP_EASE * r);
  renderAll();

  rafId = requestAnimationFrame(step);
}

function wake() {
  if (rafId === null && !document.hidden) {
    rafId = requestAnimationFrame(step);
  }
}

function updateTarget() {
  if (!windowWidth || !windowHeight) return;
  targetX = (mouseX / windowWidth) * 2 - 1;
  targetY = (mouseY / windowHeight) * 2 - 1;
  wake();
}

function readPoint(e) {
  const p = "touches" in e ? e.touches[0] : e;
  if (!p) return;
  mouseX = p.clientX;
  mouseY = p.clientY;
}

function onPointerEvent(e) {
  readPoint(e);
  updateTarget();
}

function onRelease() {
  updateTarget();
}

function measureWindow() {
  windowWidth = window.innerWidth;
  windowHeight = window.innerHeight;
}

function onResize() {
  // 與原套件相同：視窗尺寸以 100ms debounce 更新
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    measureWindow();
    renderAll();
  }, 100);
}

function onVisibilityChange() {
  if (document.hidden) {
    if (rafId !== null) cancelAnimationFrame(rafId);
    rafId = null;
    lastTimestamp = null;
  } else {
    wake();
  }
}

const passive = { passive: true };

function attach() {
  measureWindow();
  window.addEventListener("mousedown", onPointerEvent);
  window.addEventListener("mousemove", onPointerEvent, passive);
  window.addEventListener("mouseup", onRelease);
  window.addEventListener("touchstart", onPointerEvent, passive);
  window.addEventListener("touchmove", onPointerEvent, passive);
  window.addEventListener("touchend", onRelease);
  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", onVisibilityChange);
}

function detach() {
  window.removeEventListener("mousedown", onPointerEvent);
  window.removeEventListener("mousemove", onPointerEvent, passive);
  window.removeEventListener("mouseup", onRelease);
  window.removeEventListener("touchstart", onPointerEvent, passive);
  window.removeEventListener("touchmove", onPointerEvent, passive);
  window.removeEventListener("touchend", onRelease);
  window.removeEventListener("resize", onResize);
  document.removeEventListener("visibilitychange", onVisibilityChange);
  if (rafId !== null) cancelAnimationFrame(rafId);
  clearTimeout(resizeTimer);
  // 與原套件每次重新掛載時一樣，從置中狀態重新開始
  rafId = null;
  lastTimestamp = null;
  mouseX = mouseY = 0;
  targetX = targetY = 0;
  currentX = currentY = 0;
}

export function registerParallaxLayer(el, strength) {
  if (layers.size === 0) attach();
  const layer = { el, strength, last: null };
  layers.add(layer);
  renderLayer(layer);
  return () => {
    layers.delete(layer);
    if (layers.size === 0) detach();
  };
}
