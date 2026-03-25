import { useState, useEffect, useRef } from "react";
import { ProceduralMap } from "./ProceduralMap.jsx";
import styles from "./MapModal.module.css";

const PRESET_COLORS = [
  "#2d4a1e", "#6b5a1e", "#3a3a4a", "#1e4a3a",
  "#4a1e1e", "#4a2a1e", "#1e3a2a", "#2a3a1e",
  "#1e2a4a", "#1a1a2a", "#3a2a1e", "#2a4a2a",
  "#4a3a1e", "#2a1e4a", "#1e4a4a", "#2a3a4a",
];

export function MapModal({ map, onSave, onDelete, onClose }) {
  const isEdit = !!map;
  const fileRef = useRef(null);

  const [name, setName]   = useState(map?.name  ?? "");
  const [color, setColor] = useState(map?.color ?? "#2d4a1e");
  const [imageUrl, setImageUrl] = useState(map?.imageUrl ?? "");   // base64 or URL
  const [imageFilename, setImageFilename] = useState(map?.imageFilename ?? "");
  const [previewError, setPreviewError] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Reset preview error when imageUrl changes
  useEffect(() => { setPreviewError(false); }, [imageUrl]);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFilename(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImageUrl(ev.target.result); // base64
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      color,
      imageUrl:      imageUrl || "",
      imageFilename: imageFilename || "",
      image: "",  // legacy field — not used for user maps
    });
  };

  const hasPreview = imageUrl && !previewError;
  const previewId  = map?.id ?? `preview_${color}`;

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>

        {/* Header */}
        <div className={styles.header}>
          <span>{isEdit ? "Edit Map" : "Add New Map"}</span>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div className={styles.body}>
          {/* Preview */}
          <div className={styles.previewBox}>
            {hasPreview ? (
              <img
                src={imageUrl}
                alt="preview"
                className={styles.previewImg}
                onError={() => setPreviewError(true)}
              />
            ) : (
              <ProceduralMap
                mapId={previewId}
                color={color}
                size={220}
                className={styles.previewImg}
              />
            )}
            <div className={styles.previewLabel}>{name || "Map Preview"}</div>
          </div>

          {/* Fields */}
          <div className={styles.fields}>

            <Field label="Map Name *">
              <input
                className={styles.input}
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Thunder Mountains"
                autoFocus
              />
            </Field>

            {/* Image upload */}
            <Field label="Map Image (optional)">
              <div className={styles.uploadRow}>
                <button
                  className={styles.uploadBtn}
                  onClick={() => fileRef.current?.click()}
                >
                  📁 Choose Image
                </button>
                <span className={styles.uploadName}>
                  {imageFilename || "No file chosen"}
                </span>
                {imageUrl && (
                  <button
                    className={styles.clearImg}
                    onClick={() => { setImageUrl(""); setImageFilename(""); }}
                    title="Remove image"
                  >✕</button>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleFile}
              />
              <div className={styles.uploadHint}>
                PNG, JPG — stored in your browser (localStorage)
              </div>
            </Field>

          </div>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          {isEdit && (
            confirmDelete ? (
              <div className={styles.confirmRow}>
                <span className={styles.confirmText}>Delete this map?</span>
                <button className={`${styles.btn} ${styles.btnDanger}`} onClick={() => onDelete(map.id)}>
                  Yes, Delete
                </button>
                <button className={`${styles.btn} ${styles.btnNormal}`} onClick={() => setConfirmDelete(false)}>
                  Cancel
                </button>
              </div>
            ) : (
              <button className={`${styles.btn} ${styles.btnDanger}`} onClick={() => setConfirmDelete(true)}>
                🗑 Delete Map
              </button>
            )
          )}
          <div style={{ flex: 1 }} />
          <button className={`${styles.btn} ${styles.btnNormal}`} onClick={onClose}>
            Cancel
          </button>
          <button
            className={`${styles.btn} ${styles.btnSuccess}`}
            onClick={handleSave}
            disabled={!name.trim()}
          >
            {isEdit ? "💾 Save Changes" : "➕ Add Map"}
          </button>
        </div>

      </div>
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
