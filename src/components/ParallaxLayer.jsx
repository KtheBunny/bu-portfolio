import { useEffect, useRef } from "react";
import { registerParallaxLayer } from "../utils/parallaxController";

// 取代 react-just-parallax 的 <MouseParallax isAbsolutelyPositioned ...>。
// DOM 結構與 inline style 與原套件輸出相同（外層 span 不接收指標事件、
// 內層 span 做 transform），只是位移改由共用的 parallaxController 驅動。
export default function ParallaxLayer({ strength, zIndex, children }) {
  const innerRef = useRef(null);

  useEffect(() => {
    if (!innerRef.current) return;
    return registerParallaxLayer(innerRef.current, strength);
  }, [strength]);

  return (
    <span
      style={{
        width: "100%",
        height: "100%",
        display: "inline-block",
        userSelect: "none",
        pointerEvents: "none",
        position: "absolute",
        top: 0,
        left: 0,
        zIndex: zIndex || "initial",
      }}
    >
      <span
        ref={innerRef}
        style={{
          backfaceVisibility: "hidden",
          position: "relative",
          width: "100%",
          height: "100%",
          display: "inline-block",
          pointerEvents: "initial",
          willChange: "transform",
        }}
      >
        {children}
      </span>
    </span>
  );
}
