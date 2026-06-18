import { useState, useEffect } from "react";

let _uploadId: string | null = null;
const listeners = new Set<() => void>();

export function setUploadId(id: string) {
  _uploadId = id;
  listeners.forEach((fn) => fn());
}

export function getUploadId() {
  return _uploadId;
}

export function useUploadId() {
  const [id, setId] = useState(_uploadId);
  useEffect(() => {
    const update = () => setId(_uploadId);
    listeners.add(update);
    return () => { listeners.delete(update); };
  }, []);
  return id;
}
