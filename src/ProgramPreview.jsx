import React, { useEffect, useState } from "react";
import Program from "./Program";
import ProgramSoft from "./ProgramSoft";
import ProgramScene from "./ProgramScene";

// Лише для прев'ю: перемикач варіантів програми
const VARIANTS = [["Нинішній", Program], ["Жива сцена", ProgramScene], ["Ніжний", ProgramSoft]];
export default function ProgramPreview(props) {
  const [i, setI] = useState(1);
  useEffect(() => {
    const id = setTimeout(() => document.getElementById("program").scrollIntoView(), 700);
    return () => clearTimeout(id);
  }, []);
  const View = VARIANTS[i][1];
  const pick = (n) => {
    setI(n);
    requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById("program").scrollIntoView()));
  };
  return (
    <>
      <View key={i} {...props} />
      <div id="pv-switch" style={{ position: "sticky", bottom: 74, zIndex: 50, display: "flex", justifyContent: "center", pointerEvents: "none", height: 0 }}>
        <div style={{ pointerEvents: "auto", transform: "translateY(-100%)", height: 46, background: "#2C352B", borderRadius: 99, padding: 4, display: "flex", boxShadow: "0 6px 20px #0005" }}>
          {VARIANTS.map(([name], n) => (
            <button key={name} type="button" onClick={() => pick(n)} style={{ padding: "0 14px", borderRadius: 99, fontSize: 14, whiteSpace: "nowrap", color: n === i ? "#2C352B" : "#fff", background: n === i ? "#fff" : "none" }}>
              {n + 1}. {name}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
