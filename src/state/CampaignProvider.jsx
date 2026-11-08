import { createContext, useContext, useEffect, useRef, useState } from "react";
import { createDemo } from "../data/demoData.js";
import { STORAGE_KEY, validateSnapshot } from "../domain/model.js";

const Context = createContext(null);
export function CampaignProvider({ children, initialState }) {
  const [storageError, setStorageError] = useState("");
  const [state, setState] = useState(() => {
    if (initialState) return initialState;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (validateSnapshot(parsed)) return parsed;
      }
    } catch {
      /* Explain storage problems after mounting. */
    }
    return createDemo();
  });
  const [notice, setNotice] = useState("");
  const [resetToken, setResetToken] = useState(0);
  const guard = useRef(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      let damaged = false;
      if (raw) {
        try {
          damaged = !validateSnapshot(JSON.parse(raw));
        } catch {
          damaged = true;
        }
      }
      if (damaged)
        setNotice(
          "Dữ liệu lưu không phù hợp phiên bản này. Đã mở bộ mặc định; bạn có thể khôi phục bộ demo bên dưới.",
        );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateRef.current));
    } catch {
      setStorageError(
        "Không truy cập được dữ liệu lưu. Các thay đổi chỉ giữ trong phiên này.",
      );
    }
  }, []);
  function commit(transform, message = "Đã lưu thay đổi.", resetUi = false) {
    try {
      const next = transform(stateRef.current);
      if (!validateSnapshot(next))
        throw new Error("Dữ liệu cập nhật không hợp lệ.");
      let persisted = true;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setStorageError("");
      } catch {
        persisted = false;
        setStorageError(
          "Không ghi được dữ liệu. Thay đổi chỉ giữ trong phiên; chưa lưu thành công.",
        );
      }
      stateRef.current = next;
      setState(next);
      setNotice(
        persisted
          ? message
          : "Thay đổi đang giữ trong phiên này; chưa lưu được khi tải lại.",
      );
      if (resetUi) {
        guard.current = null;
        setResetToken((old) => old + 1);
      }
      return true;
    } catch (error) {
      setNotice(error.message);
      return false;
    }
  }
  const value = {
    state,
    commit,
    notice,
    setNotice,
    storageError,
    guard,
    resetToken,
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useCampaign = () => useContext(Context);

export function useUnsaved(dirty, save, discard) {
  const { guard } = useCampaign();
  useEffect(() => {
    if (!dirty) return;
    const entry = { save, discard };
    guard.current = entry;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      if (guard.current === entry) guard.current = null;
      window.removeEventListener("beforeunload", warn);
    };
  }, [dirty, save, discard, guard]);
}
