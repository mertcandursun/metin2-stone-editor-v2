/**
 * useMapStore
 * -----------
 * Manages the full list of maps (built-in + user-added) with localStorage persistence.
 * User maps are stored under the key "metin2_user_maps".
 */

import { useState, useCallback } from "react";
import { MAPS as BUILTIN_MAPS } from "./maps.js";

const STORAGE_KEY = "metin2_user_maps";

function loadUserMaps() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveUserMaps(maps) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(maps));
  } catch {
    // storage full or unavailable — silently ignore
  }
}

export function useMapStore() {
  const [userMaps, setUserMaps] = useState(() => loadUserMaps());

  // All maps: built-ins first, then user maps
  const allMaps = [...BUILTIN_MAPS, ...userMaps];

  const addMap = useCallback((mapData) => {
    const newMap = {
      ...mapData,
      id: `user_${Date.now()}`,
      _user: true,
    };
    setUserMaps(prev => {
      const updated = [...prev, newMap];
      saveUserMaps(updated);
      return updated;
    });
    return newMap;
  }, []);

  const updateMap = useCallback((id, changes) => {
    setUserMaps(prev => {
      const updated = prev.map(m => m.id === id ? { ...m, ...changes } : m);
      saveUserMaps(updated);
      return updated;
    });
  }, []);

  const deleteMap = useCallback((id) => {
    setUserMaps(prev => {
      const updated = prev.filter(m => m.id !== id);
      saveUserMaps(updated);
      return updated;
    });
  }, []);

  return { allMaps, userMaps, addMap, updateMap, deleteMap };
}
