import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { Icon } from "@iconify/react";
import { usePageTransition } from "./PageTransitionContext";

import HomeParaArt from "./HomeParaArt";
import HomeParaGame from "./HomeParaGame";
import HomeParaUI from "./HomeParaUI";

const MASK_MID =
  "linear-gradient(to right, transparent, black 10%, black 90%, transparent)";
const MASK_LEFT = "linear-gradient(to right, black 85%, transparent)";
const MASK_RIGHT = "linear-gradient(to right, transparent, black 15%)";

// 格子外層的 style：start／size 是格子在容器中的起點與寬度（px）
function usePanelWindow(start, size, containerWidth, mask) {
  const clipPath = useTransform(
    [start, size, containerWidth],
    ([s, w, W]) =>
      `inset(0px ${Math.max(0, W - (s + w))}px 0px ${Math.max(0, s)}px)`,
  );
  const maskSize = useTransform(size, (w) => `${w}px 100%`);
  const maskPosition = useTransform(start, (s) => `${s}px 0px`);
  return {
    width: containerWidth,
    clipPath,
    WebkitClipPath: clipPath,
    WebkitMaskImage: mask,
    maskImage: mask,
    WebkitMaskSize: maskSize,
    maskSize,
    WebkitMaskPosition: maskPosition,
    maskPosition,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
  };
}

export default function HomeCanvas() {
  const [isLeaving, setIsLeaving] = useState(false);
  const [showSeeMore, setShowSeeMore] = useState(false);
  const { playTransition } = usePageTransition();
  const containerRef = useRef(null);
  // 容器寬度存成 motion value：resize 時只更新樣式，不會讓整個首頁重新渲染
  const containerWidth = useMotionValue(0);
  const hoverLock = useRef(false);

  const left = useSpring(0.33, { stiffness: 300, damping: 25, mass: 1.2 });
  const right = useSpring(0.66, { stiffness: 300, damping: 25, mass: 1.2 });

  // 三格的「視窗」：每格外層固定為容器大小，伸縮時不改任何元素的尺寸，
  // 只更新 clip-path 與遮罩的位置／大小。
  // - clip-path: inset() 裁出格子的可見範圍，也同時裁切點擊範圍
  // - 遮罩圖片用 mask-size／mask-position 放到格子的位置與寬度，
  //   mask-repeat: no-repeat 讓遮罩以外的區域透明，所以漸層比例與原本的百分比遮罩相同
  // 原本每幀改外層寬度，手機上每幀都要重新配置被遮罩的圖層，伸縮時畫面會閃爍。
  //
  // 中間：start = l*W - 200、size = (r-l)*W + 400
  const midX = useTransform([left, containerWidth], ([l, W]) => l * W - 200);
  const midW = useTransform(
    [left, right, containerWidth],
    ([l, r, W]) => (r - l) * W + 400,
  );
  // 左邊：start = 0、size = l*W
  const leftX = useMotionValue(0);
  const leftW = useTransform([left, containerWidth], ([l, W]) => l * W);
  // 右邊：start = r*W、size = (1-r)*W
  const rightX = useTransform([right, containerWidth], ([r, W]) => r * W);
  const rightW = useTransform([right, containerWidth], ([r, W]) => (1 - r) * W);

  const midWindow = usePanelWindow(midX, midW, containerWidth, MASK_MID);
  const leftWindow = usePanelWindow(leftX, leftW, containerWidth, MASK_LEFT);
  const rightWindow = usePanelWindow(
    rightX,
    rightW,
    containerWidth,
    MASK_RIGHT,
  );

  const TitleClicked = () => {
    if (!isLeaving) {
      setIsLeaving(true);
      playTransition("/Works");
    }
  };
  const BottomClicked = () => {
    if (!isLeaving) {
      setIsLeaving(true);
      playTransition("/About");
    }
  };

  // 首頁停留期間，讓瀏覽器不把手指拖動當成捲動頁面：
  // - touch-action: none → 不觸發捲動／網址列收合（DuckDuckGo 的網址列不會上下跳）
  // - overscroll-behavior: none → 關掉 iPad/iOS 的橡皮筋回彈
  // 觸控事件本身照常觸發，所以視差拖動不受影響；離開首頁時還原。
  useEffect(() => {
    const targets = [document.documentElement, document.body];
    const saved = targets.map((el) => [
      el.style.touchAction,
      el.style.overscrollBehavior,
    ]);
    targets.forEach((el) => {
      el.style.touchAction = "none";
      el.style.overscrollBehavior = "none";
    });
    return () => {
      targets.forEach((el, i) => {
        el.style.touchAction = saved[i][0];
        el.style.overscrollBehavior = saved[i][1];
      });
    };
  }, []);

  // 量測容器寬度（掛載時與視窗 resize 時）
  useEffect(() => {
    const measure = () => {
      if (containerRef.current) {
        containerWidth.set(containerRef.current.getBoundingClientRect().width);
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [containerWidth]);

  useEffect(() => {
    setIsLeaving(false);

    // Scroll to leave page
    const handleWheel = (e) => {
      // 往下滾
      if (e.deltaY > 0 && !isLeaving) {
        setIsLeaving(true);
        playTransition("/About");
      }
    };

    // handleWheel 不會呼叫 preventDefault，設為 passive 讓瀏覽器不必等待它
    window.addEventListener("wheel", handleWheel, { passive: true });
    return () => {
      window.removeEventListener("wheel", handleWheel, { passive: true });
    };
  }, [isLeaving]);

  const handleMotionDivEntering = (div) => {
    hoverLock.current = true;
    if (div === "left") {
      left.set(0.8);
      right.set(0.95);
    } else if (div === "right") {
      left.set(0.05);
      right.set(0.2);
    } else {
      left.set(0.1);
      right.set(0.9);
    }
  };

  const handleMotionDivLeaving = () => {
    hoverLock.current = false;
  };

  //
  // 首次手機使用提示
  //
  const MOBILE_HINT_KEY = "mobile-view-hint-dismissed";

  const [showMobileHint, setShowMobileHint] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem(MOBILE_HINT_KEY);

    // md 以下才顯示
    const isSmallScreen = window.innerWidth < 768;

    if (!dismissed && isSmallScreen) {
      setShowMobileHint(true);
    }
  }, []);

  const handleMobileHintDismiss = () => {
    localStorage.setItem(MOBILE_HINT_KEY, "true");
    setShowMobileHint(false);
  };

  //
  // 首次NAVBAR使用提示
  //
  const NAVBAR_HINT_KEY = "navbar-view-hint-dismissed";

  const [showNavbarHint, setShowNavbarHint] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem(NAVBAR_HINT_KEY);

    if (!dismissed) {
      setShowNavbarHint(true);
    }
  }, []);

  const handleNavbarHintDismiss = () => {
    localStorage.setItem(NAVBAR_HINT_KEY, "true");
    setShowNavbarHint(false);
  };

  return (
    <>
      {/* 手機提示 */}
      {showMobileHint && (
        <div className="fixed inset-0 z-[999] ml-14 flex items-center justify-center bg-black/70">
          <div className="mx-4 flex max-w-sm flex-col items-center gap-6 rounded-xl border bg-[#0f0f0f] p-8 text-center shadow-xl">
            <Icon icon="mdi:phone-rotate-landscape" className="h-10 w-10" />
            <p className="text-white">推薦使用電腦或橫向手機觀看網頁。</p>

            <button
              onClick={handleMobileHintDismiss}
              className="rounded-md border px-4 py-2 text-white hover:bg-white hover:text-[#0f0f0f]"
            >
              我知道了
            </button>
          </div>
        </div>
      )}

      {/* 導航提示 */}
      {showNavbarHint && (
        <div className="fixed inset-0 z-[888] ml-14 flex items-center justify-start bg-black/70">
          <div className="mx-4 flex max-w-sm flex-col items-center gap-6 rounded-xl border bg-[#0f0f0f] p-6 text-center shadow-xl">
            <Icon icon="ix:navigation-left-hide" className="h-10 w-10" />
            <p className="text-white">您可以透過左側導覽列隨時切換頁面。</p>

            <button
              onClick={handleNavbarHintDismiss}
              className="rounded-md border px-4 py-2 text-white hover:bg-white hover:text-[#0f0f0f]"
            >
              我知道了
            </button>
          </div>
        </div>
      )}

      {/* 首頁內容 */}
      <div
        ref={containerRef}
        className="home-no-select relative min-h-dvh overflow-hidden"
        style={{
          left: "3.5rem",
          width: "calc(100vw - 3.5rem)",
        }}
      >
        {/* Middle Part */}
        <motion.div
          onPointerEnter={() => {
            handleMotionDivEntering("middle");
          }}
          onPointerLeave={handleMotionDivLeaving}
          onPointerDown={() => {
            handleMotionDivEntering("middle");
          }}
          onPointerUp={handleMotionDivLeaving}
          className="absolute left-0 top-0 h-full overflow-hidden"
          style={midWindow}
        >
          <motion.div
            className="absolute left-0 top-0 h-dvh"
            style={{ width: containerWidth, backgroundColor: "#FFF" }}
          >
            <div
              className="group absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center"
              onClick={TitleClicked}
            >
              <h2 className="flex w-full justify-between font-gugi text-2xl font-bold text-orange-600 transition duration-75 group-hover:text-orange-900">
                {"UI/UX   Design".split("").map((c, i) => (
                  <span key={i}>{c}</span>
                ))}
              </h2>
              <h1 className="border-b border-orange-600 pb-3 font-gugi text-4xl font-bold tracking-wide text-orange-600 transition duration-75 group-hover:border-orange-900 group-hover:text-orange-900 lg:text-5xl">
                PORTFOLIO
              </h1>
              <span className="mt-3 font-bold tracking-widest text-orange-600 transition duration-75 group-hover:text-orange-900">
                查看作品列表
              </span>
            </div>

            {/* Guide */}
            <div className="absolute bottom-0 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 text-orange-600 transition duration-75 hover:text-orange-900">
              <button
                className="flex animate-bounce flex-col items-center gap-2"
                onClick={BottomClicked}
              >
                <Icon icon="lineicons:scroll-down-2" className="h-10 w-10" />
                <span className="font-bold tracking-widest">關於我</span>
              </button>
            </div>

            <HomeParaUI />
          </motion.div>
        </motion.div>

        {/* Left Part */}
        <motion.div
          onPointerEnter={() => {
            handleMotionDivEntering("left");
          }}
          onPointerLeave={handleMotionDivLeaving}
          onPointerDown={() => {
            handleMotionDivEntering("left");
          }}
          onPointerUp={handleMotionDivLeaving}
          className="absolute left-0 top-0 h-full overflow-hidden"
          style={leftWindow}
        >
          <motion.div
            className="absolute left-0 top-0 h-dvh"
            style={{ width: containerWidth }}
          >
            <div
              className="group absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center"
              onClick={TitleClicked}
            >
              <h2 className="flex w-full justify-between font-gugi text-2xl font-bold text-cyan-200 transition duration-75 group-hover:text-emerald-400">
                {"Game       Dev".split("").map((c, i) => (
                  <span key={i}>{c}</span>
                ))}
              </h2>
              <h1 className="border-b border-cyan-200 pb-3 font-gugi text-4xl font-bold tracking-wide text-cyan-200 transition duration-75 group-hover:border-emerald-400 group-hover:text-emerald-400 lg:text-5xl">
                PORTFOLIO
              </h1>
              <span className="mt-3 font-bold tracking-widest text-cyan-200 transition duration-75 group-hover:text-emerald-400">
                查看作品列表
              </span>
            </div>

            {/* Guide */}
            <div className="absolute bottom-0 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 text-cyan-200 transition duration-75 hover:text-emerald-400">
              <button
                className="flex animate-bounce flex-col items-center gap-2"
                onClick={BottomClicked}
              >
                <Icon icon="lineicons:scroll-down-2" className="h-10 w-10" />
                <span className="font-bold tracking-widest">關於我</span>
              </button>
            </div>

            <HomeParaGame />
          </motion.div>
        </motion.div>

        {/* Right Part */}
        <motion.div
          onPointerEnter={() => {
            handleMotionDivEntering("right");
          }}
          onPointerLeave={handleMotionDivLeaving}
          onPointerDown={() => {
            handleMotionDivEntering("right");
          }}
          onPointerUp={handleMotionDivLeaving}
          className="absolute left-0 top-0 h-full overflow-hidden"
          style={rightWindow}
        >
          <motion.div
            className="absolute left-0 top-0 h-dvh"
            style={{ width: containerWidth }}
          >
            <div
              className="group absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center"
              onClick={TitleClicked}
            >
              <h2 className="flex w-full justify-between font-gugi text-2xl font-normal text-white transition duration-75 group-hover:text-violet-300">
                {"Illustration".split("").map((c, i) => (
                  <span key={i}>{c}</span>
                ))}
              </h2>
              <h1 className="border-b pb-3 font-gugi text-4xl font-bold tracking-wide text-white transition duration-75 group-hover:border-violet-300 group-hover:text-violet-300 lg:text-5xl">
                PORTFOLIO
              </h1>
              <span className="mt-3 font-bold tracking-widest transition duration-75 group-hover:text-violet-300">
                查看作品列表
              </span>
            </div>

            {/* Guide */}
            <div className="absolute bottom-0 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 transition duration-75 hover:text-violet-300">
              <button
                className="flex animate-bounce flex-col items-center gap-2"
                onClick={BottomClicked}
              >
                <Icon icon="lineicons:scroll-down-2" className="h-10 w-10" />
                <span className="font-bold tracking-widest">關於我</span>
              </button>
            </div>

            <HomeParaArt />
          </motion.div>
        </motion.div>
      </div>
    </>
  );
}
