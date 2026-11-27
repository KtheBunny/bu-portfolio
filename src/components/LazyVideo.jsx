import { useEffect, useRef } from "react";

// 進入畫面附近才開始下載並播放的循環影片，離開畫面時暫停。
// 用來取代 <video autoPlay muted loop playsInline>：autoPlay 會讓瀏覽器
// 一進頁面就下載影片，而 preload="none" + 手動 play() 可以延後到需要時。
//
// sources: [{ src, type }]，順序即瀏覽器挑選的優先順序（例如 webm 在前、mp4 在後）
export default function LazyVideo({ sources, rootMargin = "200px", ...props }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // play() 會在需要時自動開始下載；被瀏覽器擋下時忽略即可
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { rootMargin },
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [rootMargin]);

  return (
    <video ref={videoRef} muted loop playsInline preload="none" {...props}>
      {sources.map(({ src, type }) => (
        <source key={src} src={src} type={type} />
      ))}
    </video>
  );
}
