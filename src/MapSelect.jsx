import { useState } from "react";
import { ProceduralMap } from "./ProceduralMap.jsx";
import { MapModal } from "./MapModal.jsx";
import styles from "./MapSelect.module.css";

function MapCard({ map, onSelect, onEdit }) {
  const [imgError, setImgError] = useState(false);
  const src = map.imageUrl || (map.image ? `/maps/${map.image}` : null);
  const hasImage = src && !imgError;

  return (
    <div className={styles.card}>
      {map._user && (
        <button
          className={styles.editBtn}
          onClick={(e) => { e.stopPropagation(); onEdit(map); }}
          title="Edit map"
        >✎</button>
      )}
      <div className={styles.thumb} onClick={() => onSelect(map)}>
        {hasImage ? (
          <img src={src} alt={map.name} className={styles.thumbImg} onError={() => setImgError(true)} />
        ) : (
          <ProceduralMap mapId={map.id} color={map.color} size={190} className={styles.thumbImg} />
        )}
        <div className={styles.thumbOverlay} />
        {map._user && <div className={styles.userBadge}>Custom</div>}
      </div>
      <div className={styles.name} onClick={() => onSelect(map)}>{map.name}</div>
    </div>
  );
}

export function MapSelect({ maps, onSelect, onAddMap, onUpdateMap, onDeleteMap }) {
  const [modal, setModal] = useState(null);

  const handleSave = (data) => {
    if (modal === "add") { onAddMap(data); }
    else { onUpdateMap(modal.id, data); }
    setModal(null);
  };

  const builtIn = maps.filter(m => !m._user);
  const custom  = maps.filter(m => m._user);

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <div className={styles.headerRight}>
          <span className={styles.headerCount}>{maps.length} maps</span>
          <button className={styles.addBtn} onClick={() => setModal("add")}>➕ Add Map</button>
        </div>
      </div>

      <div className={styles.scroll}>
        {custom.length > 0 && (
          <>
            <div className={styles.sectionLabel}>Custom Maps ({custom.length})</div>
            <div className={styles.grid}>
              {custom.map(map => (
                <MapCard key={map.id} map={map} onSelect={onSelect} onEdit={setModal} />
              ))}
              <div className={styles.addCard} onClick={() => setModal("add")}>
                <div className={styles.addCardIcon}>➕</div>
                <div className={styles.addCardLabel}>Add New Map</div>
              </div>
            </div>
          </>
        )}

        <div className={styles.sectionLabel}>
          {custom.length > 0 ? `Built-in Maps (${builtIn.length})` : "All Maps"}
        </div>
        <div className={styles.grid}>
          {builtIn.map(map => (
            <MapCard key={map.id} map={map} onSelect={onSelect} onEdit={() => {}} />
          ))}
          {custom.length === 0 && (
            <div className={styles.addCard} onClick={() => setModal("add")}>
              <div className={styles.addCardIcon}>➕</div>
              <div className={styles.addCardLabel}>Add New Map</div>
            </div>
          )}
        </div>
      </div>

      {modal && (
        <MapModal
          map={modal === "add" ? null : modal}
          onSave={handleSave}
          onDelete={(id) => { onDeleteMap(id); setModal(null); }}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
