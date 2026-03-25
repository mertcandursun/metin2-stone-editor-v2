import { useState, useRef, useCallback, useEffect } from "react";
import { ProceduralMap } from "./ProceduralMap.jsx";
import styles from "./Editor.module.css";

const MAP_SIZE = 1280;
const STORAGE_PREFIX = "metin2_editor_";

const STONE_COLORS = [
  "#ff4444", "#44aaff", "#44dd44", "#ff44ff",
  "#ffaa00", "#00ddcc", "#ff6600", "#aa44ff",
  "#dddd00", "#ff7799", "#66ffaa", "#7788ff",
  "#cc6633", "#33cccc", "#ff3399", "#99ff33",
];

const makeStone = (idx) => ({
  id: Date.now() + idx,
  code: "",
  color: STONE_COLORS[idx % STONE_COLORS.length],
});

const defaultStones = () => [makeStone(0), makeStone(1), makeStone(2)];
const defaultConfig = () => ({ filename: "stone.txt", cap1: "10", cap2: "10", saniye: "60" });

function loadEditorState(mapId) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + mapId);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch { return null; }
}

function saveEditorState(mapId, markers, stoneTypes, config) {
  try {
    localStorage.setItem(STORAGE_PREFIX + mapId, JSON.stringify({ markers, stoneTypes, config }));
  } catch { /* quota exceeded — ignore */ }
}

export function Editor({ map, onBack }) {
  const saved = loadEditorState(map.id);
  const [markers, setMarkers] = useState(saved?.markers || []);
  const [stoneTypes, setStoneTypes] = useState(saved?.stoneTypes || defaultStones());
  const [activeStoneIdx, setActiveStoneIdx] = useState(0);
  const [config, setConfig] = useState(saved?.config || defaultConfig());
  const [imgError, setImgError] = useState(false);
  const [exported, setExported] = useState(null);
  const mapRef = useRef(null);

  useEffect(() => {
    saveEditorState(map.id, markers, stoneTypes, config);
  }, [map.id, markers, stoneTypes, config]);

  const src = map.imageUrl || (map.image ? `/maps/${map.image}` : null);
  const hasImage = src && !imgError;

  const cfg = (key) => (e) => setConfig(p => ({ ...p, [key]: e.target.value }));

  const handleMapClick = useCallback((e) => {
    const rect = mapRef.current.getBoundingClientRect();
    const x = Math.round((e.clientX - rect.left) * (MAP_SIZE / rect.width));
    const y = Math.round((e.clientY - rect.top)  * (MAP_SIZE / rect.height));
    setMarkers(prev => [...prev, { x, y, id: Date.now(), stoneTypeId: stoneTypes[activeStoneIdx].id }]);
    setExported(null);
  }, [stoneTypes, activeStoneIdx]);

  const handleMapContextMenu = useCallback((e) => {
    e.preventDefault();
    if (!markers.length) return;
    const rect = mapRef.current.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) * (MAP_SIZE / rect.width);
    const clickY = (e.clientY - rect.top)  * (MAP_SIZE / rect.height);
    let closest = null;
    let minDist = Infinity;
    for (const m of markers) {
      const d = Math.hypot(m.x - clickX, m.y - clickY);
      if (d < minDist) { minDist = d; closest = m; }
    }
    if (closest && minDist < 30) {
      removeMarker(closest.id);
    }
  }, [markers]);

  const removeMarker = (id) => { setMarkers(prev => prev.filter(m => m.id !== id)); setExported(null); };
  const undo = () => { setMarkers(prev => prev.slice(0, -1)); setExported(null); };
  const clearAll = () => {
    if (!markers.length) return;
    if (window.confirm(`Remove all ${markers.length} markers?`)) { setMarkers([]); setExported(null); }
  };

  const addStoneType = () => {
    setStoneTypes(prev => [...prev, makeStone(prev.length)]);
  };

  const removeStoneType = (idx) => {
    if (stoneTypes.length <= 3) return;
    const removedId = stoneTypes[idx].id;
    setStoneTypes(prev => prev.filter((_, i) => i !== idx));
    setMarkers(prev => prev.filter(m => m.stoneTypeId !== removedId));
    if (activeStoneIdx >= stoneTypes.length - 1) setActiveStoneIdx(Math.max(0, stoneTypes.length - 2));
    setExported(null);
  };

  const updateStoneCode = (idx, code) => {
    setStoneTypes(prev => prev.map((s, i) => i === idx ? { ...s, code } : s));
  };

  const stoneMap = Object.fromEntries(stoneTypes.map(s => [s.id, s]));

  const exportTxt = () => {
    if (!markers.length) return;
    const sec = config.saniye.replace(/s$/i, "");
    const content = markers.map(m => {
      const st = stoneMap[m.stoneTypeId];
      const code = st?.code || "0";
      return `m\t${m.x}\t${m.y}\t${config.cap1}\t${config.cap2}\t0\t0\t${sec}s\t100\t1\t${code}`;
    }).join("\n");
    setExported(content);
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = config.filename || "stone.txt"; a.click();
    URL.revokeObjectURL(url);
  };

  const getStoneColor = (stoneTypeId) => stoneMap[stoneTypeId]?.color || "#ff4444";

  return (
    <div className={styles.root}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarScroll}>

          <div className={styles.backRow}>
            <button className={styles.backBtn} onClick={onBack}>← Maps</button>
            <span className={styles.markerCount}>{markers.length} markers</span>
          </div>

          <div className={styles.mapNameLabel}>{map.name}</div>

          <Section title="Stone Types">
            <div className={styles.stoneTypeList}>
              {stoneTypes.map((st, idx) => (
                <div
                  key={st.id}
                  className={`${styles.stoneTypeRow} ${activeStoneIdx === idx ? styles.stoneTypeActive : ""}`}
                  onClick={() => setActiveStoneIdx(idx)}
                >
                  <div className={styles.stoneColorDot} style={{ background: st.color }} />
                  <input
                    className={styles.stoneInput}
                    value={st.code}
                    onChange={(e) => updateStoneCode(idx, e.target.value)}
                    placeholder={`Stone ${idx + 1} code`}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <span className={styles.stoneCount}>
                    {markers.filter(m => m.stoneTypeId === st.id).length}
                  </span>
                  {stoneTypes.length > 3 && (
                    <button
                      className={styles.stoneRemoveBtn}
                      onClick={(e) => { e.stopPropagation(); removeStoneType(idx); }}
                      title="Remove stone type"
                    >✕</button>
                  )}
                </div>
              ))}
            </div>
            <button className={styles.addStoneBtn} onClick={addStoneType}>+ Add Stone Type</button>
            <div className={styles.stoneHint}>
              Click a stone type to select it, then click the map to place.
            </div>
          </Section>

          <Section title="Settings">
            <Field label="Output Filename">
              <input className={styles.input} value={config.filename} onChange={cfg("filename")} />
            </Field>
            <div className={styles.twoCol}>
              <Field label="Radius 1">
                <input className={styles.input} value={config.cap1} onChange={cfg("cap1")} />
              </Field>
              <Field label="Radius 2">
                <input className={styles.input} value={config.cap2} onChange={cfg("cap2")} />
              </Field>
            </div>
            <Field label="Respawn Seconds">
              <input className={styles.input} value={config.saniye} onChange={cfg("saniye")} />
            </Field>
          </Section>

          <Section title="Actions">
            <Btn variant="success" onClick={exportTxt} disabled={!markers.length}>Export stone.txt</Btn>
            <Btn variant="normal"  onClick={undo}      disabled={!markers.length}>Undo Last</Btn>
            <Btn variant="danger"  onClick={clearAll}  disabled={!markers.length}>Clear All</Btn>
          </Section>

          {exported && (
            <Section title="Exported">
              <div className={styles.exportNote}>
                {markers.length} spawn points → <strong>{config.filename}</strong>
              </div>
              <textarea className={styles.exportBox} readOnly value={exported} rows={5} />
            </Section>
          )}

          <Section title="How to Use">
            <div className={styles.helpText}>
              <p>Select a stone type from the list above.</p>
              <p>Left-click the map to place that stone.</p>
              <p>Right-click the map to remove that stone.</p>
              <p>Click a dot on the map to remove it.</p>
              <p>Set codes + settings, then Export.</p>
            </div>
          </Section>

          {markers.length > 0 && (
            <Section title={`Coordinates (${markers.length})`}>
              <div className={styles.coordList}>
                {markers.slice(-30).map((m, i) => {
                  const idx = markers.length - Math.min(30, markers.length) + i;
                  const color = getStoneColor(m.stoneTypeId);
                  return (
                    <div key={m.id} className={styles.coordRow}>
                      <div className={styles.coordColorDot} style={{ background: color }} />
                      <span className={styles.coordNum}>#{idx + 1}</span>
                      <span className={styles.coordXY}>x:{m.x} y:{m.y}</span>
                      <button className={styles.coordRemove} onClick={() => removeMarker(m.id)}>✕</button>
                    </div>
                  );
                })}
              </div>
            </Section>
          )}

        </div>
      </aside>

      <main className={styles.mapArea}>
        <div
          ref={mapRef}
          className={styles.mapCanvas}
          onClick={handleMapClick}
          onContextMenu={handleMapContextMenu}
        >
          {hasImage ? (
            <img src={src} alt={map.name} className={styles.mapImage} onError={() => setImgError(true)} draggable={false} />
          ) : (
            <ProceduralMap mapId={map.id} color={map.color} size={MAP_SIZE} className={styles.mapImage} />
          )}

          {markers.map((m, idx) => {
            const color = getStoneColor(m.stoneTypeId);
            return (
              <div
                key={m.id}
                className={styles.markerDot}
                style={{
                  left: `${(m.x / MAP_SIZE) * 100}%`,
                  top: `${(m.y / MAP_SIZE) * 100}%`,
                  "--marker-color": color,
                }}
              />
            );
          })}

          <div className={styles.watermark}>{map.name.toUpperCase()}</div>
        </div>
      </main>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className={styles.section}>
      <div className={styles.sectionTitle}>{title}</div>
      <div className={styles.sectionBody}>{children}</div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className={styles.field}>
      <label className={styles.fieldLabel}>{label}</label>
      {children}
    </div>
  );
}

function Btn({ children, onClick, variant = "normal", disabled }) {
  const vars = {
    normal:  { bg: "rgba(100,70,15,0.25)", fg: "var(--gold)",   bd: "var(--gold-border)" },
    success: { bg: "rgba(20,70,30,0.5)",   fg: "var(--green)",  bd: "#1a4a2a" },
    danger:  { bg: "rgba(100,15,15,0.4)",  fg: "#ff8080",       bd: "#4a1a1a" },
  };
  const v = vars[variant];
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={styles.btn}
      style={{
        background: disabled ? "rgba(30,30,30,0.4)" : v.bg,
        color:      disabled ? "rgba(100,80,40,0.4)" : v.fg,
        borderColor: disabled ? "#1a1a1a" : v.bd,
      }}
      onMouseEnter={e => !disabled && (e.currentTarget.style.filter = "brightness(1.3)")}
      onMouseLeave={e => (e.currentTarget.style.filter = "")}
    >
      {children}
    </button>
  );
}
