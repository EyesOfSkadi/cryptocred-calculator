import { useState, useMemo } from "react";

const TABS = [
  { id: "pos", label: "Position Size", icon: "⚖️" },
  { id: "rr", label: "Risk / Reward", icon: "🎯" },
  { id: "fib", label: "Fibonacci", icon: "🔢" },
  { id: "dd", label: "Drawdown", icon: "📉" },
  { id: "liq", label: "Liquidation", icon: "💀" },
  { id: "wr", label: "Win Rate", icon: "🏆" },
  { id: "evr", label: "Evolving R", icon: "📊" },
];

// ─── Shared UI Components ───
const fontLink = "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap";

const Field = ({ label, value, onChange, suffix, hint, min, step = "any" }) => (
  <div style={{ marginBottom: 16 }}>
    <label style={{ display: "block", fontSize: 11, fontFamily: "'DM Sans'", fontWeight: 600, color: "#8a8f98", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>
      {label}
    </label>
    <div style={{ position: "relative" }}>
      <input
        type="number"
        value={value}
        onChange={e => onChange(e.target.value === "" ? "" : Number(e.target.value))}
        min={min}
        step={step}
        style={{
          width: "100%", boxSizing: "border-box", padding: "10px 14px",
          paddingRight: suffix ? 50 : 14,
          background: "#1a1e2e", border: "1px solid #2a2f42", borderRadius: 8,
          color: "#e8eaed", fontSize: 15, fontFamily: "'JetBrains Mono'", fontWeight: 500,
          outline: "none", transition: "border-color 0.2s",
        }}
        onFocus={e => e.target.style.borderColor = "#4a9eff"}
        onBlur={e => e.target.style.borderColor = "#2a2f42"}
      />
      {suffix && (
        <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 12, color: "#5a6070", fontFamily: "'JetBrains Mono'", fontWeight: 600 }}>
          {suffix}
        </span>
      )}
    </div>
    {hint && <div style={{ fontSize: 11, color: "#555a66", marginTop: 4, fontFamily: "'DM Sans'" }}>{hint}</div>}
  </div>
);

const Result = ({ label, value, color = "#4a9eff", big = false }) => (
  <div style={{
    padding: big ? "16px 20px" : "12px 16px",
    background: `${color}11`, borderLeft: `3px solid ${color}`,
    borderRadius: "0 8px 8px 0", marginBottom: 10,
  }}>
    <div style={{ fontSize: 11, color: "#8a8f98", fontFamily: "'DM Sans'", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</div>
    <div style={{ fontSize: big ? 26 : 20, fontWeight: 700, fontFamily: "'JetBrains Mono'", color, marginTop: 2 }}>{value}</div>
  </div>
);

const Select = ({ label, value, onChange, options }) => (
  <div style={{ marginBottom: 16 }}>
    <label style={{ display: "block", fontSize: 11, fontFamily: "'DM Sans'", fontWeight: 600, color: "#8a8f98", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>{label}</label>
    <select value={value} onChange={e => onChange(e.target.value)} style={{
      width: "100%", padding: "10px 14px", background: "#1a1e2e", border: "1px solid #2a2f42",
      borderRadius: 8, color: "#e8eaed", fontSize: 14, fontFamily: "'DM Sans'", fontWeight: 500, outline: "none", cursor: "pointer",
    }}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

const InfoBox = ({ text }) => (
  <div style={{
    padding: "12px 16px", background: "#1a1e2e", borderRadius: 8, border: "1px solid #2a2f42",
    fontSize: 12, color: "#6b7280", fontFamily: "'DM Sans'", lineHeight: 1.6, marginTop: 16,
  }}>
    💡 {text}
  </div>
);

// ═══════════════════════════════════════════════
// 1. POSITION SIZE CALCULATOR (Bài 10 - Risk Mgmt)
// ═══════════════════════════════════════════════
const PositionSize = () => {
  const [capital, setCapital] = useState(10000);
  const [riskPct, setRiskPct] = useState(2);
  const [entry, setEntry] = useState(4500);
  const [sl, setSl] = useState(4300);

  const riskAmt = capital * (riskPct / 100);
  const slPct = entry > 0 ? Math.abs(entry - sl) / entry * 100 : 0;
  const posSize = slPct > 0 ? riskAmt / (slPct / 100) : 0;
  const qty = entry > 0 ? posSize / entry : 0;
  const leverage = capital > 0 ? posSize / capital : 0;

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Tổng vốn" value={capital} onChange={setCapital} suffix="$" />
        <Field label="Rủi ro mỗi lệnh" value={riskPct} onChange={setRiskPct} suffix="%" hint="Khuyến nghị: 1-3%" />
        <Field label="Giá vào lệnh (Entry)" value={entry} onChange={setEntry} suffix="$" />
        <Field label="Giá Stop Loss" value={sl} onChange={setSl} suffix="$" />
      </div>
      <div style={{ marginTop: 20 }}>
        <Result label="Số tiền rủi ro" value={`$${riskAmt.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} color="#f59e0b" />
        <Result label="% Stop Loss từ entry" value={`${slPct.toFixed(2)}%`} color={slPct > 10 ? "#ef4444" : "#6366f1"} />
        <Result label="POSITION SIZE" value={`$${posSize.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} color="#10b981" big />
        <Result label="Số lượng (Quantity)" value={qty.toFixed(4)} color="#8b5cf6" />
        <Result label="Đòn bẩy tương đương" value={`${leverage.toFixed(2)}x`} color={leverage > 10 ? "#ef4444" : "#4a9eff"} />
      </div>
      <InfoBox text="Công thức CryptoCred: Position Size = (Vốn × %Rủi ro) ÷ %Stop Loss. Size phải TÍNH DỰA TRÊN stop loss, không phải ngược lại. (Bài 10 - Risk Management)" />
    </div>
  );
};

// ═══════════════════════════════════════════════
// 2. RISK/REWARD CALCULATOR (Bài 10)
// ═══════════════════════════════════════════════
const RiskReward = () => {
  const [side, setSide] = useState("long");
  const [entry, setEntry] = useState(4500);
  const [sl, setSl] = useState(4300);
  const [tp, setTp] = useState(5000);
  const [capital, setCapital] = useState(10000);
  const [riskPct, setRiskPct] = useState(2);

  const isLong = side === "long";
  const risk = isLong ? entry - sl : sl - entry;
  const reward = isLong ? tp - entry : entry - tp;
  const rr = risk > 0 ? reward / risk : 0;
  const riskPercent = entry > 0 ? (risk / entry) * 100 : 0;
  const rewardPercent = entry > 0 ? (reward / entry) * 100 : 0;
  const riskAmt = capital * (riskPct / 100);
  const posSize = riskPercent > 0 ? riskAmt / (riskPercent / 100) : 0;
  const potentialProfit = posSize * (rewardPercent / 100);
  const rInUnits = riskAmt > 0 ? potentialProfit / riskAmt : 0;
  const breakevenWR = rr > 0 ? (1 / (1 + rr)) * 100 : 0;

  return (
    <div>
      <Select label="Hướng lệnh" value={side} onChange={setSide} options={[
        { value: "long", label: "🟢 LONG (Mua)" },
        { value: "short", label: "🔴 SHORT (Bán)" },
      ]} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Giá Entry" value={entry} onChange={setEntry} suffix="$" />
        <Field label="Stop Loss" value={sl} onChange={setSl} suffix="$" />
        <Field label="Take Profit" value={tp} onChange={setTp} suffix="$" />
        <Field label="Tổng vốn" value={capital} onChange={setCapital} suffix="$" />
      </div>
      <Field label="% Rủi ro mỗi lệnh" value={riskPct} onChange={setRiskPct} suffix="%" />
      <div style={{ marginTop: 16 }}>
        <Result label="RISK : REWARD" value={`1 : ${rr.toFixed(2)}`} color={rr >= 2 ? "#10b981" : rr >= 1 ? "#f59e0b" : "#ef4444"} big />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <Result label="Risk (%)" value={`${riskPercent.toFixed(2)}%`} color="#ef4444" />
          <Result label="Reward (%)" value={`${rewardPercent.toFixed(2)}%`} color="#10b981" />
          <Result label="Rủi ro ($)" value={`$${riskAmt.toFixed(2)}`} color="#ef4444" />
          <Result label="Lợi nhuận tiềm năng" value={`$${potentialProfit.toFixed(2)}`} color="#10b981" />
        </div>
        <Result label="R đạt được nếu TP hit" value={`+${rInUnits.toFixed(2)}R`} color="#8b5cf6" />
        <Result label="Win Rate tối thiểu để hòa vốn" value={`${breakevenWR.toFixed(1)}%`} color="#f59e0b" />
      </div>
      <InfoBox text="CryptoCred: R = đơn vị rủi ro chuẩn hóa. Rủi ro $100 = 1R, lời $300 = +3R. Bạn KHÔNG cần win rate cao nếu R:R thuận lợi. (Bài 10)" />
    </div>
  );
};

// ═══════════════════════════════════════════════
// 3. FIBONACCI RETRACEMENT (Bài 16)
// ═══════════════════════════════════════════════
const Fibonacci = () => {
  const [mode, setMode] = useState("up");
  const [high, setHigh] = useState(5000);
  const [low, setLow] = useState(4000);
  const [showExt, setShowExt] = useState(false);

  const range = high - low;
  const isUp = mode === "up";

  const retraceLevels = [
    { pct: 0, label: "0% (Đỉnh)" },
    { pct: 0.236, label: "23.6%" },
    { pct: 0.382, label: "38.2%" },
    { pct: 0.5, label: "50%" },
    { pct: 0.618, label: "61.8% — Golden Ratio" },
    { pct: 0.786, label: "78.6%" },
    { pct: 1, label: "100% (Đáy)" },
  ];

  const extLevels = [
    { pct: -0.272, label: "127.2% Extension" },
    { pct: -0.618, label: "161.8% Extension" },
    { pct: -1, label: "200% Extension" },
    { pct: -1.618, label: "261.8% Extension" },
  ];

  const calcPrice = (pct) => isUp ? high - pct * range : low + pct * range;
  const calcExtPrice = (pct) => isUp ? high - pct * range : low + pct * range;

  const oteMin = isUp ? calcPrice(0.618) : calcPrice(0.618);
  const oteMax = isUp ? calcPrice(0.786) : calcPrice(0.786);

  return (
    <div>
      <Select label="Hướng Swing" value={mode} onChange={setMode} options={[
        { value: "up", label: "📈 Swing Up (Tìm hỗ trợ khi pullback)" },
        { value: "down", label: "📉 Swing Down (Tìm kháng cự khi bounce)" },
      ]} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Swing High" value={high} onChange={setHigh} suffix="$" />
        <Field label="Swing Low" value={low} onChange={setLow} suffix="$" />
      </div>

      <div style={{ marginTop: 16 }}>
        <div style={{ fontSize: 12, color: "#8a8f98", fontFamily: "'DM Sans'", fontWeight: 600, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>
          Retracement Levels
        </div>
        {retraceLevels.map((lv, i) => {
          const price = calcPrice(lv.pct);
          const isOTE = lv.pct >= 0.618 && lv.pct <= 0.786;
          const color = lv.pct === 0.618 ? "#f59e0b" : lv.pct === 0.5 ? "#6366f1" : isOTE ? "#f59e0b" : "#4a9eff";
          return (
            <div key={i} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "8px 14px", background: isOTE ? "#f59e0b11" : i % 2 === 0 ? "#13162200" : "#1a1e2e55",
              borderRadius: 6, marginBottom: 3, borderLeft: isOTE ? "3px solid #f59e0b" : "3px solid transparent",
            }}>
              <span style={{ fontSize: 13, color: isOTE ? "#f59e0b" : "#8a8f98", fontFamily: "'DM Sans'", fontWeight: 500 }}>
                {lv.label} {isOTE && "⭐ OTE"}
              </span>
              <span style={{ fontSize: 15, fontWeight: 700, fontFamily: "'JetBrains Mono'", color }}>
                ${price.toFixed(2)}
              </span>
            </div>
          );
        })}
      </div>

      <div style={{
        marginTop: 14, padding: "12px 16px", background: "#f59e0b11",
        borderRadius: 8, border: "1px solid #f59e0b33",
      }}>
        <div style={{ fontSize: 11, color: "#f59e0b", fontFamily: "'DM Sans'", fontWeight: 700, textTransform: "uppercase" }}>
          ⭐ OTE Zone (Optimal Trade Entry)
        </div>
        <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'JetBrains Mono'", color: "#f59e0b", marginTop: 4 }}>
          ${Math.min(oteMin, oteMax).toFixed(2)} — ${Math.max(oteMin, oteMax).toFixed(2)}
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <button onClick={() => setShowExt(!showExt)} style={{
          background: "none", border: "1px solid #2a2f42", borderRadius: 6,
          color: "#6b7280", padding: "6px 14px", fontSize: 12, fontFamily: "'DM Sans'",
          cursor: "pointer", fontWeight: 500,
        }}>
          {showExt ? "▲ Ẩn" : "▼ Hiện"} Extension Levels
        </button>
        {showExt && (
          <div style={{ marginTop: 10 }}>
            {extLevels.map((lv, i) => (
              <div key={i} style={{
                display: "flex", justifyContent: "space-between", padding: "8px 14px",
                background: i % 2 === 0 ? "#1a1e2e55" : "transparent", borderRadius: 6, marginBottom: 3,
              }}>
                <span style={{ fontSize: 13, color: "#8a8f98", fontFamily: "'DM Sans'" }}>{lv.label}</span>
                <span style={{ fontSize: 15, fontWeight: 700, fontFamily: "'JetBrains Mono'", color: "#a78bfa" }}>
                  ${calcExtPrice(lv.pct).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
      <InfoBox text="QUY TẮC CỨNG CryptoCred: Luôn vẽ Fibonacci từ TRÁI sang PHẢI. OTE Zone (62%-79%) là vùng entry tối ưu theo ICT. (Bài 16 - Fibonacci)" />
    </div>
  );
};

// ═══════════════════════════════════════════════
// 4. DRAWDOWN RECOVERY TABLE (Bài 10)
// ═══════════════════════════════════════════════
const Drawdown = () => {
  const [capital, setCapital] = useState(10000);
  const [lossPct, setLossPct] = useState(25);
  const [streakLosses, setStreakLosses] = useState(5);
  const [riskPerTrade, setRiskPerTrade] = useState(2);

  const remaining = capital * (1 - lossPct / 100);
  const recoveryPct = lossPct > 0 ? ((capital / remaining) - 1) * 100 : 0;
  const lostAmt = capital - remaining;

  const ddTable = [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 90].map(loss => ({
    loss,
    recovery: ((1 / (1 - loss / 100)) - 1) * 100,
    remaining: capital * (1 - loss / 100),
  }));

  const streakCapital = capital * Math.pow(1 - riskPerTrade / 100, streakLosses);
  const streakLoss = ((capital - streakCapital) / capital) * 100;

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Tổng vốn ban đầu" value={capital} onChange={setCapital} suffix="$" />
        <Field label="% Drawdown hiện tại" value={lossPct} onChange={setLossPct} suffix="%" />
      </div>
      <div style={{ marginTop: 16 }}>
        <Result label="Vốn còn lại" value={`$${remaining.toLocaleString("en", { maximumFractionDigits: 2 })}`} color="#ef4444" big />
        <Result label="Số tiền đã mất" value={`-$${lostAmt.toLocaleString("en", { maximumFractionDigits: 2 })}`} color="#ef4444" />
        <Result label="% LÃI CẦN ĐỂ HỒI PHỤC" value={`+${recoveryPct.toFixed(1)}%`} color={recoveryPct > 100 ? "#ef4444" : "#f59e0b"} big />
      </div>

      <div style={{ marginTop: 20, fontSize: 12, color: "#8a8f98", fontFamily: "'DM Sans'", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
        Bảng Drawdown & Hồi phục
      </div>
      <div style={{ borderRadius: 8, overflow: "hidden", border: "1px solid #2a2f42" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", background: "#1a1e2e", padding: "8px 14px" }}>
          {["Thua %", "Còn lại", "Cần lãi %"].map(h => (
            <div key={h} style={{ fontSize: 11, fontFamily: "'DM Sans'", fontWeight: 700, color: "#6b7280", textTransform: "uppercase" }}>{h}</div>
          ))}
        </div>
        {ddTable.map((row, i) => (
          <div key={i} style={{
            display: "grid", gridTemplateColumns: "1fr 1fr 1fr",
            padding: "7px 14px", background: row.loss === lossPct ? "#4a9eff15" : i % 2 ? "#13162200" : "#1a1e2e33",
            borderLeft: row.loss === lossPct ? "3px solid #4a9eff" : "3px solid transparent",
          }}>
            <span style={{ fontSize: 13, fontFamily: "'JetBrains Mono'", color: "#ef4444", fontWeight: 600 }}>-{row.loss}%</span>
            <span style={{ fontSize: 13, fontFamily: "'JetBrains Mono'", color: "#8a8f98" }}>${row.remaining.toLocaleString("en", { maximumFractionDigits: 0 })}</span>
            <span style={{ fontSize: 13, fontFamily: "'JetBrains Mono'", color: row.recovery > 100 ? "#ef4444" : "#f59e0b", fontWeight: 700 }}>+{row.recovery.toFixed(1)}%</span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 24, padding: "16px", background: "#1a1e2e", borderRadius: 8, border: "1px solid #2a2f42" }}>
        <div style={{ fontSize: 12, color: "#8a8f98", fontFamily: "'DM Sans'", fontWeight: 700, textTransform: "uppercase", marginBottom: 12 }}>
          Mô phỏng chuỗi thua liên tiếp
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="% Rủi ro mỗi lệnh" value={riskPerTrade} onChange={setRiskPerTrade} suffix="%" />
          <Field label="Số lệnh thua liên tiếp" value={streakLosses} onChange={setStreakLosses} suffix="lệnh" />
        </div>
        <Result label={`Vốn sau ${streakLosses} lệnh thua liên tiếp`} value={`$${streakCapital.toFixed(2)} (-${streakLoss.toFixed(1)}%)`} color={streakLoss > 20 ? "#ef4444" : "#f59e0b"} />
      </div>
      <InfoBox text="CryptoCred: Thua 50% cần lãi 100% để hồi phục — tính bất đối xứng cực kỳ quan trọng! Chiến lược giảm % rủi ro trong chuỗi thua: 3% → 2% → 1%. (Bài 10)" />
    </div>
  );
};

// ═══════════════════════════════════════════════
// 5. LIQUIDATION PRICE CALCULATOR
// ═══════════════════════════════════════════════
const Liquidation = () => {
  const [side, setSide] = useState("long");
  const [entry, setEntry] = useState(4650);
  const [leverage, setLeverage] = useState(15);
  const [marginMode, setMarginMode] = useState("isolated");
  const [margin, setMargin] = useState(1500);
  const [mmr, setMmr] = useState(0.4);

  const isLong = side === "long";
  const posValue = margin * leverage;
  const qty = entry > 0 ? posValue / entry : 0;
  const maintenanceMargin = posValue * (mmr / 100);
  const liqFee = posValue * 0.0005;

  let liqPrice = 0;
  if (qty > 0) {
    if (isLong) {
      liqPrice = entry - (margin - maintenanceMargin - liqFee) / qty;
    } else {
      liqPrice = entry + (margin - maintenanceMargin - liqFee) / qty;
    }
  }
  const dropPct = entry > 0 ? Math.abs(entry - liqPrice) / entry * 100 : 0;

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Select label="Hướng lệnh" value={side} onChange={setSide} options={[
          { value: "long", label: "🟢 LONG" }, { value: "short", label: "🔴 SHORT" },
        ]} />
        <Select label="Margin Mode" value={marginMode} onChange={setMarginMode} options={[
          { value: "isolated", label: "🔒 Isolated" }, { value: "cross", label: "🔓 Cross" },
        ]} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Giá Entry" value={entry} onChange={setEntry} suffix="$" />
        <Field label="Đòn bẩy" value={leverage} onChange={setLeverage} suffix="x" />
        <Field label="Margin" value={margin} onChange={setMargin} suffix="$" />
        <Field label="Maintenance Margin Rate" value={mmr} onChange={setMmr} suffix="%" hint="OKX XAUUSDT ≈ 0.4%" />
      </div>
      <div style={{ marginTop: 20 }}>
        <Result label="GIÁ THANH LÝ (Liquidation Price)" value={`$${liqPrice.toFixed(2)}`} color="#ef4444" big />
        <Result label="% giá cần di chuyển để cháy" value={`${dropPct.toFixed(2)}%`} color={dropPct < 5 ? "#ef4444" : "#f59e0b"} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <Result label="Giá trị vị thế" value={`$${posValue.toLocaleString()}`} color="#4a9eff" />
          <Result label="Quantity" value={qty.toFixed(4)} color="#8b5cf6" />
        </div>
      </div>
      <InfoBox text="Giá thanh lý ước tính dựa trên MMR và phí taker 0.05% (OKX). Giá thực tế trên sàn có thể chênh nhẹ tùy tier. Kiểm tra lại trên app sau khi lệnh khớp." />
    </div>
  );
};

// ═══════════════════════════════════════════════
// 6. WIN RATE CALCULATOR (Bài 10)
// ═══════════════════════════════════════════════
const WinRate = () => {
  const [avgWin, setAvgWin] = useState(3);
  const [avgLoss, setAvgLoss] = useState(1);
  const [totalTrades, setTotalTrades] = useState(100);
  const [winPct, setWinPct] = useState(45);

  const rr = avgLoss > 0 ? avgWin / avgLoss : 0;
  const breakevenWR = rr > 0 ? (1 / (1 + rr)) * 100 : 0;
  const wins = Math.round(totalTrades * winPct / 100);
  const losses = totalTrades - wins;
  const totalProfit = wins * avgWin - losses * avgLoss;
  const expectancy = totalTrades > 0 ? totalProfit / totalTrades : 0;
  const profitFactor = (losses * avgLoss) > 0 ? (wins * avgWin) / (losses * avgLoss) : 0;

  const simData = useMemo(() => {
    const rrValues = [1, 1.5, 2, 2.5, 3, 4, 5];
    return rrValues.map(r => {
      const be = (1 / (1 + r)) * 100;
      return { rr: r, breakeven: be };
    });
  }, []);

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Trung bình thắng (R)" value={avgWin} onChange={setAvgWin} suffix="R" hint="VD: 3R = lãi gấp 3 rủi ro" />
        <Field label="Trung bình thua (R)" value={avgLoss} onChange={setAvgLoss} suffix="R" hint="Thường = 1R" />
        <Field label="Tổng số lệnh" value={totalTrades} onChange={setTotalTrades} />
        <Field label="Tỷ lệ thắng" value={winPct} onChange={setWinPct} suffix="%" />
      </div>
      <div style={{ marginTop: 16 }}>
        <Result label="Win Rate tối thiểu để hòa vốn" value={`${breakevenWR.toFixed(1)}%`} color="#f59e0b" big />
        <Result label={`Expectancy (kỳ vọng mỗi lệnh)`} value={`${expectancy >= 0 ? "+" : ""}${expectancy.toFixed(2)}R`} color={expectancy >= 0 ? "#10b981" : "#ef4444"} big />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <Result label="Profit Factor" value={profitFactor.toFixed(2)} color={profitFactor >= 1.5 ? "#10b981" : profitFactor >= 1 ? "#f59e0b" : "#ef4444"} />
          <Result label={`Tổng P&L (${totalTrades} lệnh)`} value={`${totalProfit >= 0 ? "+" : ""}${totalProfit.toFixed(1)}R`} color={totalProfit >= 0 ? "#10b981" : "#ef4444"} />
        </div>
      </div>

      <div style={{ marginTop: 20, fontSize: 12, color: "#8a8f98", fontFamily: "'DM Sans'", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
        Bảng R:R → Win Rate hòa vốn
      </div>
      <div style={{ borderRadius: 8, overflow: "hidden", border: "1px solid #2a2f42" }}>
        {simData.map((row, i) => (
          <div key={i} style={{
            display: "flex", justifyContent: "space-between",
            padding: "8px 14px", background: row.rr === rr ? "#4a9eff15" : i % 2 ? "transparent" : "#1a1e2e33",
            borderLeft: row.rr === rr ? "3px solid #4a9eff" : "3px solid transparent",
          }}>
            <span style={{ fontSize: 13, fontFamily: "'JetBrains Mono'", color: "#8a8f98" }}>1 : {row.rr}</span>
            <span style={{ fontSize: 13, fontFamily: "'JetBrains Mono'", color: "#f59e0b", fontWeight: 700 }}>
              WR ≥ {row.breakeven.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
      <InfoBox text="CryptoCred: Không cần win rate cao nếu R:R thuận lợi. Với R:R 1:3, chỉ cần thắng 25% để hòa vốn! Expectancy dương = hệ thống có lợi thế. (Bài 10)" />
    </div>
  );
};

// ═══════════════════════════════════════════════
// 7. EVOLVING R CALCULATOR (Bài 10 - Tom Dante)
// ═══════════════════════════════════════════════
const EvolvingR = () => {
  const [entry, setEntry] = useState(4500);
  const [sl, setSl] = useState(4300);
  const [currentPrice, setCurrentPrice] = useState(4800);
  const [riskAmt, setRiskAmt] = useState(200);
  const [side, setSide] = useState("long");
  const [newSl, setNewSl] = useState(4500);

  const isLong = side === "long";
  const initialRisk = Math.abs(entry - sl);
  const unrealizedPnl = isLong ? currentPrice - entry : entry - currentPrice;
  const unrealizedR = initialRisk > 0 ? unrealizedPnl / initialRisk : 0;
  const unrealizedPnlDollar = riskAmt > 0 ? unrealizedR * riskAmt : 0;

  // After moving SL
  const newRisk = isLong ? currentPrice - newSl : newSl - currentPrice;
  const newRiskR = initialRisk > 0 ? newRisk / initialRisk : 0;
  const newRiskDollar = riskAmt * newRiskR;
  const lockedProfit = isLong ? newSl - entry : entry - newSl;
  const lockedR = initialRisk > 0 ? lockedProfit / initialRisk : 0;
  const lockedDollar = riskAmt * lockedR;

  return (
    <div>
      <Select label="Hướng lệnh" value={side} onChange={setSide} options={[
        { value: "long", label: "🟢 LONG" }, { value: "short", label: "🔴 SHORT" },
      ]} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Giá Entry" value={entry} onChange={setEntry} suffix="$" />
        <Field label="Stop Loss ban đầu" value={sl} onChange={setSl} suffix="$" />
        <Field label="Giá hiện tại" value={currentPrice} onChange={setCurrentPrice} suffix="$" />
        <Field label="Số tiền rủi ro (1R)" value={riskAmt} onChange={setRiskAmt} suffix="$" />
      </div>
      <div style={{ marginTop: 16 }}>
        <Result label="P&L chưa thực hiện" value={`${unrealizedR >= 0 ? "+" : ""}${unrealizedR.toFixed(2)}R ($${unrealizedPnlDollar >= 0 ? "+" : ""}${unrealizedPnlDollar.toFixed(2)})`} color={unrealizedR >= 0 ? "#10b981" : "#ef4444"} big />
      </div>

      <div style={{ marginTop: 20, padding: "16px", background: "#1a1e2e", borderRadius: 8, border: "1px solid #2a2f42" }}>
        <div style={{ fontSize: 12, color: "#8a8f98", fontFamily: "'DM Sans'", fontWeight: 700, textTransform: "uppercase", marginBottom: 12 }}>
          Di chuyển Stop Loss → Evolving R
        </div>
        <Field label="Stop Loss mới (đã trailing)" value={newSl} onChange={setNewSl} suffix="$" hint="VD: Di chuyển về breakeven hoặc trailing" />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <Result label="Rủi ro thực tế mới" value={`${newRiskR.toFixed(2)}R ($${newRiskDollar.toFixed(2)})`} color={newRiskR <= 0 ? "#10b981" : "#f59e0b"} />
          <Result label="Lợi nhuận đã khóa" value={`${lockedR >= 0 ? "+" : ""}${lockedR.toFixed(2)}R ($${lockedDollar >= 0 ? "+" : ""}${lockedDollar.toFixed(2)})`} color={lockedR >= 0 ? "#10b981" : "#ef4444"} />
        </div>
        {lockedR > 0 && (
          <div style={{ marginTop: 8, padding: "8px 12px", background: "#10b98115", borderRadius: 6, fontSize: 12, color: "#10b981", fontFamily: "'DM Sans'" }}>
            ✅ Bạn đã khóa {lockedR.toFixed(2)}R lợi nhuận. Dù giá đảo chiều, bạn vẫn lãi ${lockedDollar.toFixed(2)}.
          </div>
        )}
        {lockedR === 0 && newSl === entry && (
          <div style={{ marginTop: 8, padding: "8px 12px", background: "#f59e0b15", borderRadius: 6, fontSize: 12, color: "#f59e0b", fontFamily: "'DM Sans'" }}>
            🔒 Stop tại breakeven. Lệnh này giờ là FREE TRADE — rủi ro = 0R.
          </div>
        )}
      </div>
      <InfoBox text="Evolving R (Tom Dante): R thay đổi trong suốt quá trình giao dịch. Khi di chuyển SL về breakeven, rủi ro thực = 0. Trailing SL khóa lợi nhuận dần dần. (Bài 10)" />
    </div>
  );
};

// ═══════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════
export default function App() {
  const [activeTab, setActiveTab] = useState("pos");

  const renderTab = () => {
    switch (activeTab) {
      case "pos": return <PositionSize />;
      case "rr": return <RiskReward />;
      case "fib": return <Fibonacci />;
      case "dd": return <Drawdown />;
      case "liq": return <Liquidation />;
      case "wr": return <WinRate />;
      case "evr": return <EvolvingR />;
      default: return null;
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0f1118", color: "#e8eaed", fontFamily: "'DM Sans', sans-serif" }}>
      <link href={fontLink} rel="stylesheet" />
      <style>{`
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; appearance: textfield; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #0f1118; }
        ::-webkit-scrollbar-thumb { background: #2a2f42; border-radius: 3px; }
        * { box-sizing: border-box; }
        select option { background: #1a1e2e; color: #e8eaed; }
      `}</style>

      {/* Header */}
      <div style={{
        padding: "20px 24px 0", borderBottom: "1px solid #1e2235",
        background: "linear-gradient(180deg, #131620 0%, #0f1118 100%)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #4a9eff, #6366f1)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, fontWeight: 700, color: "#fff",
          }}>C</div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.02em" }}>CryptoCred TA Calculator</div>
            <div style={{ fontSize: 11, color: "#555a66" }}>Công cụ tính toán từ Technical Analysis Series</div>
          </div>
        </div>

        {/* Tab bar */}
        <div style={{ display: "flex", gap: 2, overflowX: "auto", paddingBottom: 0 }}>
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: "10px 14px", border: "none", cursor: "pointer",
                background: activeTab === tab.id ? "#1a1e2e" : "transparent",
                color: activeTab === tab.id ? "#4a9eff" : "#555a66",
                fontSize: 12, fontFamily: "'DM Sans'", fontWeight: 600,
                borderRadius: "8px 8px 0 0", whiteSpace: "nowrap",
                borderBottom: activeTab === tab.id ? "2px solid #4a9eff" : "2px solid transparent",
                transition: "all 0.2s",
              }}
            >
              <span style={{ marginRight: 4 }}>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "24px", maxWidth: 640, margin: "0 auto" }}>
        {renderTab()}
      </div>

      {/* Footer */}
      <div style={{ padding: "20px 24px", borderTop: "1px solid #1e2235", textAlign: "center" }}>
        <div style={{ fontSize: 11, color: "#3a3f50" }}>
          Dựa trên CryptoCred Technical Analysis Series • Không phải lời khuyên tài chính
        </div>
      </div>
    </div>
  );
}
