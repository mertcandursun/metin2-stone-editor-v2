import { useState } from "react";
import { MapSelect } from "./MapSelect.jsx";
import { Editor } from "./Editor.jsx";
import { useMapStore } from "./useMapStore.js";
import styles from "./App.module.css";

export default function App() {
  const [activeMap, setActiveMap] = useState(null);
  const { allMaps, addMap, updateMap, deleteMap } = useMapStore();

  return (
    <div className={styles.root}>
      <header className={styles.topbar}>
        <div className={styles.topbarLeft}>
          <span className={styles.topbarIcon}>⚔</span>
          <div>
            <div className={styles.topbarTitle}>METIN2HUB STONE SPAWN EDITOR</div>
            <div className={styles.topbarSub}>
              {activeMap ? activeMap.name : "Select a map to begin"}
            </div>
          </div>
        </div>
        {activeMap && (
          <button className={styles.backBtn} onClick={() => setActiveMap(null)}>
            ← All Maps
          </button>
        )}
      </header>

      <div className={styles.divider} />

      <div className={styles.content}>
        {activeMap ? (
          <Editor map={activeMap} onBack={() => setActiveMap(null)} />
        ) : (
          <MapSelect
            maps={allMaps}
            onSelect={setActiveMap}
            onAddMap={addMap}
            onUpdateMap={updateMap}
            onDeleteMap={deleteMap}
          />
        )}
      </div>
    </div>
  );
}
