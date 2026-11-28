import { useEffect, useState } from "react";
import SkillTreeCanvas from "../components/SkillTreeCanvas";
import SkillTreeTopBar from "../components/SkillTreeTopBar";
import "../index.css";

function Tree() {
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [currentProfession, setCurrentProfession] = useState("（無）");

  // 此頁禁止選取／高亮；掛在 body 才能涵蓋 Portal 出去的元素，離開頁面時移除
  useEffect(() => {
    document.body.classList.add("tree-no-select");
    return () => document.body.classList.remove("tree-no-select");
  }, []);

  // 強制覆寫選取（由 TopBar 呼叫）
  const applySelection = (ids = []) => {
    setSelectedIds(() => new Set(ids));
  };

  return (
    <>
      <SkillTreeTopBar
        applySelection={applySelection}
        setCurrentProfession={setCurrentProfession}
      />
      <SkillTreeCanvas
        selectedIds={selectedIds}
        setSelectedIds={setSelectedIds}
        currentProfession={currentProfession}
        onManualChange={(ids) =>
          setCurrentProfession(ids.size === 0 ? "（無）" : "自訂")
        }
      />
    </>
  );
}

export default Tree;
