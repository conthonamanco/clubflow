import { useState } from "react";
import { PRESETS, createDemo } from "../data/demoData.js";
import { useCampaign } from "../state/CampaignProvider.jsx";
import { dateTime } from "../domain/utils.js";
import Icon from "./Icon.jsx";
import ConfirmationDialog from "./ConfirmationDialog.jsx";

const navigation = [
  ["/", "campaign", "Đợt tuyển", "01"],
  ["/review", "people", "Duyệt hồ sơ", "02"],
  ["/scheduling", "clock", "Lịch phỏng vấn", "03"],
];
export default function AppShell({ route, onAnchor, children }) {
  const { state, commit, notice, setNotice, storageError } = useCampaign();
  const [preset, setPreset] = useState(state.scenarioId),
    [restore, setRestore] = useState(false);
  return (
    <div className="app" onClickCapture={onAnchor}>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Đến nội dung chính
      </a>
      <aside className="sidebar">
        <a className="brand" href="#/" aria-label="ClubFlow · Trang đợt tuyển">
          <span className="brand-symbol">
            <Icon name="leaf" size={25} />
          </span>
          ClubFlow<span className="brand-period">.</span>
        </a>
        <p className="workspace-label">CLB SÁNG TẠO & KẾT NỐI</p>
        <nav className="main-nav" aria-label="Quy trình tuyển thành viên">
          {navigation.map(([path, icon, label, number]) => (
            <a
              href={`#${path}`}
              key={path}
              className={route === path ? "nav-link active" : "nav-link"}
              aria-current={route === path ? "page" : undefined}
            >
              <Icon name={icon} />
              <span>{label}</span>
              <span className="nav-number">{number}</span>
            </a>
          ))}
        </nav>
        <div className="sidebar-note">
          <Icon name="leaf" size={32} />
          <p>
            Một đội ngũ tốt
            <br />
            bắt đầu từ những
            <br />
            <em>kết nối đúng.</em>
          </p>
          <span>MÙA TUYỂN THÀNH VIÊN 2026</span>
        </div>
        <div className="profile">
          <span className="avatar avatar-dark">MH</span>
          <div>
            <strong>Minh Hiển</strong>
            <span>Ban tuyển dụng</span>
          </div>
          <span className="profile-dot" title="Phiên Executive mô phỏng" />
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <p>
            Chiến dịch <span>/</span> <strong>Thu 2026</strong>
          </p>
          <span className="role-label">
            <span className="status-dot" />
            Executive workspace
          </span>
        </header>
        <main id="main-content" tabIndex="-1" className="main-content">
          {storageError && (
            <div className="alert alert-danger" role="alert">
              {storageError}
            </div>
          )}
          {notice && (
            <div className="notice" role="status">
              <Icon name="check" />
              <p>{notice}</p>
              <button
                type="button"
                className="icon-button"
                aria-label="Đóng thông báo"
                onClick={() => setNotice("")}
              >
                <Icon name="close" />
              </button>
            </div>
          )}
          {children}
          <section className="demo-panel" aria-labelledby="demo-title">
            <h2 id="demo-title" className="sr-only">
              Dữ liệu mô phỏng
            </h2>
            <div className="demo-caption">
              <span className="demo-dot" />
              <p>
                Dữ liệu mô phỏng{" "}
                <span>· Thời điểm {dateTime(state.referenceNow)} (UTC+07)</span>
              </p>
            </div>
            <details>
              <summary>Đổi tình huống kiểm tra</summary>
              <div className="demo-controls">
                <label htmlFor="demo-preset">Bộ dữ liệu</label>
                <select
                  id="demo-preset"
                  value={
                    PRESETS.some(([id]) => id === preset)
                      ? preset
                      : state.scenarioId
                  }
                  onChange={(event) => setPreset(event.target.value)}
                >
                  {PRESETS.map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="button button-small"
                  onClick={() => setRestore(true)}
                >
                  Khôi phục bộ dữ liệu
                </button>
              </div>
              <p className="field-hint">
                Khôi phục thay toàn bộ đợt tuyển và các thay đổi trong phiên.
                Dùng bộ 01 để thử tạo nháp, bộ 02 để mô phỏng hồ sơ đã nhận.
              </p>
            </details>
          </section>
        </main>
        <footer className="footer">
          <span>
            <strong>ClubFlow</strong> · Cùng nhau, làm nên điều đáng nhớ.
          </span>
          <span>PA#2 · 24127037 & 24127191</span>
        </footer>
      </div>
      {restore && (
        <ConfirmationDialog
          title="Khôi phục dữ liệu mô phỏng?"
          onClose={() => setRestore(false)}
          actions={
            <>
              <button
                className="button"
                type="button"
                onClick={() => setRestore(false)}
              >
                Giữ dữ liệu hiện tại
              </button>
              <button
                className="button button-primary"
                type="button"
                onClick={() => {
                  commit(
                    () => createDemo(preset),
                    "Đã khôi phục toàn bộ bộ dữ liệu mô phỏng.",
                    true,
                  );
                  setRestore(false);
                }}
              >
                Khôi phục
              </button>
            </>
          }
        >
          <p>
            Mọi thay đổi đã lưu và chưa lưu của tình huống hiện tại sẽ được thay
            bằng <strong>{PRESETS.find(([id]) => id === preset)?.[1]}</strong>.
          </p>
        </ConfirmationDialog>
      )}
    </div>
  );
}
