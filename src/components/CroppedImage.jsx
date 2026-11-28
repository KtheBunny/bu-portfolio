// 顯示「裁掉透明區域」後的圖層，位置與原本整張圖用 object-cover + object-center 時完全相同。
//
// 原圖大部分是透明的，但瀏覽器仍會把整張圖解碼成點陣圖佔用記憶體；
// 裁切後只解碼有內容的區域。
//
// 結構：
// - 外層盒子：沿用原本 <img> 的 className（尺寸、位置、scale），並設為 size container
// - cover 盒子：重現 object-cover 的計算 → 寬 = max(盒寬, 盒高 × 長寬比)，高同理，置中
// - 裁切圖：用「在原圖中的位置 ÷ 原圖尺寸」的百分比放回 cover 盒子內
//
// meta 由 homeCrops.json 提供：{ iw, ih, x, y, w, h }（原圖尺寸與裁切範圍，單位 px）
export default function CroppedImage({ src, meta, className = "", style }) {
  const { iw, ih, x, y, w, h } = meta;
  const ratio = iw / ih;
  const coverW = `max(100cqw, calc(100cqh * ${ratio}))`;
  const coverH = `max(100cqh, calc(100cqw / ${ratio}))`;

  return (
    // maxWidth 100%：重現 Tailwind preflight 對 <img> 的 max-width: 100%，
    // 原本 w-[115%] 的 <img> 實際寬度會被它限制在 100%
    <div
      className={className}
      style={{ containerType: "size", maxWidth: "100%", ...style }}
    >
      <div
        style={{
          position: "absolute",
          width: coverW,
          height: coverH,
          left: `calc((100cqw - ${coverW}) / 2)`,
          top: `calc((100cqh - ${coverH}) / 2)`,
        }}
      >
        <img
          src={src}
          alt=""
          style={{
            position: "absolute",
            left: `${(x / iw) * 100}%`,
            top: `${(y / ih) * 100}%`,
            width: `${(w / iw) * 100}%`,
            height: `${(h / ih) * 100}%`,
            maxWidth: "none",
          }}
        />
      </div>
    </div>
  );
}
