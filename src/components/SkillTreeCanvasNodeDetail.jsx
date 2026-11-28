import { FloatingPortal } from "@floating-ui/react";
import { Icon } from "@iconify/react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { forwardRef } from "react";

function getMasteryInfo(mastery) {
  if (mastery >= 80) {
    return {
      masterText: "特級",
      textColor: "text-amber-400",
      barColor: "bg-amber-400",
    };
  } else if (mastery >= 60) {
    return {
      masterText: "高級",
      textColor: "text-purple-400",
      barColor: "bg-purple-400",
    };
  } else if (mastery >= 40) {
    return {
      masterText: "中級",
      textColor: "text-blue-400",
      barColor: "bg-blue-400",
    };
  } else if (mastery >= 20) {
    return {
      masterText: "初級",
      textColor: "text-green-400",
      barColor: "bg-green-400",
    };
  } else {
    return {
      masterText: "入門",
      textColor: "text-gray-400",
      barColor: "bg-gray-400",
    };
  }
}

const SkillTreeCanvasNodeDetail = forwardRef(
  (
    {
      style = {},
      variant = "floating", // "floating"：跟著節點的浮動卡；"sheet"：手機底部面板
      onClose,
      icon,
      title,
      type,
      description,
      works = [],
      mastery,
      masteryDescriptions = [],
      isSelected = false,
      onSelect,
      ...props
    },
    ref,
  ) => {
    const { masterText, textColor, barColor } = getMasteryInfo(mastery);
    const isSheet = variant === "sheet";

    const wrapperStyle = isSheet
      ? {
          position: "fixed",
          left: 56, // 側邊欄寬度 (w-14)
          right: 0,
          bottom: 0,
          zIndex: 9999,
        }
      : { ...style, zIndex: 9999 };

    return (
      <FloatingPortal>
        <div
          ref={ref}
          style={wrapperStyle}
          {...props}
        >
          <motion.div
            initial={isSheet ? { opacity: 0, y: 40 } : { opacity: 0, scale: 0.8 }}
            animate={isSheet ? { opacity: 1, y: 0 } : { opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            // 捲動放在做縮放動畫的這層：外層不裁切，彈簧動畫超出原尺寸時
            // 不會冒出捲軸，白色外框也會跟著一起縮放
            style={{
              maxHeight: isSheet ? "60dvh" : "var(--detail-max-height, none)",
              overflowX: "hidden",
              overflowY: "auto",
              overscrollBehavior: "contain",
            }}
            className={
              isSheet
                ? "flex w-full flex-col rounded-t-lg border border-b-0 border-white bg-[rgba(0,0,0,0.8)] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-sm shadow-lg backdrop-blur-sm"
                : "flex w-56 flex-col rounded border border-white bg-[rgba(0,0,0,0.5)] p-3 text-sm shadow-lg backdrop-blur-sm"
            }
          >
            {/* 頭部 */}
            <div className="flex items-center gap-3">
              <div className="rounded border p-3">
                <Icon icon={icon} width="24" height="24" />
              </div>
              <div>
                <h4 className={`font-bold ${textColor}`}>{title}</h4>
                <p className="text-xs text-gray-400">{type}</p>
              </div>
              {isSheet && (
                <button
                  type="button"
                  aria-label="關閉技能說明"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClose && onClose();
                  }}
                  className="ml-auto flex h-10 w-10 items-center justify-center rounded text-gray-300 hover:text-white"
                >
                  <Icon icon="material-symbols:close" width="24" height="24" />
                </button>
              )}
            </div>

            <hr className="my-2 border-gray-600" />

            {/* 技能說明 */}
            <p className="mb-1 text-white">技能說明：</p>
            <p className="text-gray-400">{description}</p>

            {/* 相關作品（動態可隱藏） */}
            {works.length > 0 && (
              <>
                <hr className="my-2 border-gray-600" />
                <p className="mb-1 text-white">相關作品：</p>
                {works.map((w, i) => {
                  const text = typeof w === "string" ? w : w.text;
                  const link = typeof w === "string" ? null : w.link;
                  return (
                    <p key={i} className="text-gray-400">
                      {link ? (
                        <Link
                          to={link}
                          className="underline hover:text-gray-200"
                        >
                          {text}
                        </Link>
                      ) : (
                        <span className="underline">{text}</span>
                      )}
                    </p>
                  );
                })}
                <div className="mt-2 flex items-center gap-2">
                  <Icon
                    icon="material-symbols:list"
                    className="text-xs text-gray-400"
                    width="16"
                    height="16"
                  />
                  <p className="text-xs text-gray-400">點擊可查看相關作品集</p>
                </div>
              </>
            )}

            {/* 熟練度 */}
            <hr className="my-2 border-gray-600" />

            <p className={`${textColor} mb-1`}>熟練度: {masterText}</p>
            {masteryDescriptions.map((w, i) => (
              <p key={i} className="text-gray-400">
                {w}
              </p>
            ))}
            <p className="mt-2 text-xs text-gray-400">
              EXP {mastery * 10} / 1000
            </p>

            <div className="h-1.5 w-full rounded-full bg-gray-700">
              <div
                className={`${barColor} h-1.5 rounded-full`}
                style={{ width: `${mastery}%` }}
              />
            </div>

            <div className="mt-2 flex items-center gap-2">
              <Icon
                icon={
                  mastery < 20
                    ? "material-symbols:lock-outline"
                    : "material-symbols:lock-open-right-outline-rounded"
                }
                className={
                  mastery < 20
                    ? "text-xs text-gray-500"
                    : "text-xs text-white hover:text-amber-300"
                }
                width="16"
                height="16"
              />
              {isSelected ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect && onSelect();
                  }}
                  className="py-2 text-left text-xs text-amber-500"
                >
                  已選取，再次點擊取消選擇
                </button>
              ) : (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect && onSelect();
                  }}
                  disabled={mastery < 20}
                  className={
                    mastery < 20
                      ? "py-2 text-left text-xs text-gray-500"
                      : "py-2 text-left text-xs text-white hover:text-amber-300"
                  }
                >
                  {mastery < 20 ? "未解鎖" : "已解鎖，點擊選擇此技能"}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </FloatingPortal>
    );
  },
);

export default SkillTreeCanvasNodeDetail;
