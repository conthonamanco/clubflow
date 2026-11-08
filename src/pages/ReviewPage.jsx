import { useEffect, useMemo, useState } from "react";
import { useCampaign, useUnsaved } from "../state/CampaignProvider.jsx";
import { isLocked, saveDecision, saveNote } from "../domain/model.js";
import { applicationCsvRows, filteredApplications } from "../domain/review.js";
import { dateTime, downloadCsv, initials } from "../domain/utils.js";
import { PageHeading } from "../components/Fields.jsx";
import Icon from "../components/Icon.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import ApplicationDetails from "../components/ApplicationDetails.jsx";

export default function ReviewPage() {
  const { state, commit, setNotice } = useCampaign();
  const [query, setQuery] = useState(""),
    [position, setPosition] = useState(""),
    [status, setStatus] = useState(""),
    [sort, setSort] = useState("newest"),
    [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null),
    [note, setNote] = useState("");
  const selected = state.applications.find((a) => a.id === selectedId);
  const noteDirty = !!selected && note !== selected.internalNote;
  const locked = isLocked(state);
  useEffect(() => {
    setPage(1);
  }, [query, position, status, sort]);
  useEffect(() => {
    setNote(selected?.internalNote || "");
  }, [state, selectedId]);
  const filtered = useMemo(
    () => filteredApplications(state, { query, position, status, sort }),
    [state, query, position, status, sort],
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / 5)),
    currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * 5, currentPage * 5);
  const counts = { "Pending Review": 0, Shortlisted: 0, Rejected: 0 };
  state.applications.forEach((a) => counts[a.cvStatus]++);
  const save = () =>
    selected
      ? commit((s) => saveNote(s, selected.id, note), "Đã lưu ghi chú nội bộ.")
      : true;
  useUnsaved(noteDirty, save, () => setNote(selected?.internalNote || ""));
  function select(id) {
    if (noteDirty) {
      setNotice(
        "Ghi chú chưa lưu. Hãy lưu hoặc chọn Bỏ thay đổi trước khi đổi/đóng hồ sơ.",
      );
      return;
    }
    const previous = selectedId;
    setSelectedId(id);
    if (!id && previous) document.getElementById(`review-${previous}`)?.focus();
  }
  return (
    <>
      <PageHeading
        step="02 / APPLICATIONS"
        title="Duyệt hồ sơ ứng tuyển"
        description="Mỗi hồ sơ là một câu chuyện. Đọc kỹ, ghi chú và chọn bước tiếp theo."
      >
        <button
          className="button"
          type="button"
          onClick={() => {
            downloadCsv(
              "clubflow-applications.csv",
              applicationCsvRows(state, filtered),
            );
            setNotice(`Đã xuất ${filtered.length} hồ sơ theo bộ lọc hiện tại.`);
          }}
        >
          <Icon name="download" />
          Xuất CSV
        </button>
      </PageHeading>
      {locked && (
        <div className="alert">
          <Icon name="lock" />
          <p>
            Lịch đã xác nhận. Bạn có thể xem hồ sơ và xuất danh sách; quyết định
            CV đã được khóa.
          </p>
        </div>
      )}
      <div
        className="stats-grid"
        role="group"
        aria-label="Thống kê toàn đợt tuyển"
      >
        {[
          [
            "Tổng hồ sơ",
            state.applications.length,
            "Hồ sơ theo từng vị trí",
            "file",
          ],
          [
            "Ứng viên",
            new Set(state.applications.map((a) => a.applicantId)).size,
            "Sinh viên khác nhau",
            "people",
          ],
          [
            "Chờ duyệt",
            counts["Pending Review"],
            "Cần quyết định vòng CV",
            "clock",
          ],
          ["Qua vòng CV", counts.Shortlisted, "Đủ điều kiện lập lịch", "check"],
        ].map(([label, number, hint, icon]) => (
          <div className="stat-card" key={label}>
            <div className="stat-label">
              <span>{label}</span>
              <Icon name={icon} size={18} />
            </div>
            <strong className="stat-number">
              {String(number).padStart(2, "0")}
            </strong>
            <p>{hint}</p>
          </div>
        ))}
      </div>
      {!state.applications.length ? (
        <section className="card empty-state">
          <span className="empty-icon">
            <Icon name="people" size={36} />
          </span>
          <h2>Chờ những lời chào đầu tiên</h2>
          <p>
            {state.campaign.status === "Draft"
              ? "Đợt tuyển vẫn là bản nháp. Công bố trước khi tiếp nhận hồ sơ."
              : "Đợt tuyển đã công bố nhưng chưa có hồ sơ. Chuyển màn hình không tự tạo ứng viên."}
          </p>
          <a href="#/" className="button">
            Về cấu hình đợt tuyển
          </a>
          <p className="field-hint">
            Để thử giai đoạn đã nhận đơn, mở Dữ liệu mô phỏng và nạp bộ 02.
          </p>
        </section>
      ) : (
        <>
          <div className={`review-layout ${selected ? "with-details" : ""}`}>
            <section
              className="card application-list-card"
              aria-labelledby="application-list-title"
            >
              <div className="list-toolbar">
                <div className="toolbar-title">
                  <h2 id="application-list-title">Danh sách hồ sơ</h2>
                  <span className="count-pill">
                    {state.applications.length}
                  </span>
                </div>
                <div
                  className="filter-tabs"
                  role="group"
                  aria-label="Lọc theo trạng thái CV"
                >
                  {[
                    ["", "Tất cả"],
                    ["Pending Review", "Chờ duyệt"],
                    ["Shortlisted", "Qua vòng CV"],
                    ["Rejected", "Đã loại"],
                  ].map(([value, label]) => (
                    <button
                      type="button"
                      key={value}
                      className={`filter-tab ${status === value ? "selected" : ""}`}
                      aria-pressed={status === value}
                      onClick={() => setStatus(value)}
                    >
                      {label}
                      <span>
                        {value ? counts[value] : state.applications.length}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="review-filters">
                  <div className="filter-field search-field">
                    <label htmlFor="application-search">
                      Tìm ứng viên / hồ sơ
                    </label>
                    <div className="input-icon">
                      <Icon name="search" size={18} />
                      <input
                        id="application-search"
                        type="search"
                        value={query}
                        placeholder="Tên, MSSV hoặc mã hồ sơ"
                        onChange={(e) => setQuery(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="filter-field">
                    <label htmlFor="position-filter">Vị trí</label>
                    <select
                      id="position-filter"
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                    >
                      <option value="">Tất cả vị trí</option>
                      {state.positions.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="filter-field">
                    <label htmlFor="application-sort">Sắp xếp</label>
                    <select
                      id="application-sort"
                      value={sort}
                      onChange={(e) => setSort(e.target.value)}
                    >
                      <option value="newest">Nộp mới nhất</option>
                      <option value="oldest">Nộp sớm nhất</option>
                      <option value="name">Tên ứng viên A–Z</option>
                    </select>
                  </div>
                </div>
                <p className="filter-scope" role="status">
                  {filtered.length} hồ sơ khớp bộ lọc · Thống kê phía trên tính
                  toàn đợt tuyển
                </p>
              </div>
              <ul className="application-list">
                {visible.map((app) => {
                  const person = state.applicants.find(
                      (p) => p.id === app.applicantId,
                    ),
                    role = state.positions.find((p) => p.id === app.positionId);
                  return (
                    <li key={app.id}>
                      <article
                        className={`application-row ${app.id === selectedId ? "selected" : ""}`}
                        aria-label={`Hồ sơ ${app.id}`}
                      >
                        <div className="candidate-cell">
                          <span className="avatar">
                            {initials(person.name)}
                          </span>
                          <div>
                            <h3>{person.name}</h3>
                            <p>
                              {person.studentId} <span>· {app.id}</span>
                            </p>
                          </div>
                        </div>
                        <div className="application-position">
                          <p>{role.title}</p>
                          <span>{dateTime(app.submittedAt)}</span>
                        </div>
                        <div className="application-row-actions">
                          <StatusBadge status={app.cvStatus} />
                          <button
                            className="button button-small"
                            id={`review-${app.id}`}
                            type="button"
                            onClick={() => select(app.id)}
                            aria-expanded={app.id === selectedId}
                            aria-label={`Xem hồ sơ ${app.id} của ${person.name}`}
                          >
                            Xem hồ sơ
                            <Icon name="arrow" size={16} />
                          </button>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
              {!visible.length && (
                <div className="empty-state">
                  <h3>Chưa tìm thấy hồ sơ phù hợp</h3>
                  <p>Thử tên khác hoặc thay đổi bộ lọc.</p>
                  <button
                    type="button"
                    className="button"
                    onClick={() => {
                      setQuery("");
                      setPosition("");
                      setStatus("");
                    }}
                  >
                    Xóa bộ lọc
                  </button>
                </div>
              )}
              <div className="pagination">
                <p>
                  Trang {currentPage} / {pageCount} · {filtered.length} hồ sơ
                </p>
                <div>
                  <button
                    type="button"
                    className="button button-small"
                    disabled={currentPage === 1}
                    onClick={() => setPage(currentPage - 1)}
                  >
                    Trước
                  </button>
                  <button
                    type="button"
                    className="button button-small"
                    disabled={currentPage === pageCount}
                    onClick={() => setPage(currentPage + 1)}
                  >
                    Sau
                  </button>
                </div>
              </div>
            </section>
            {selected && (
              <ApplicationDetails
                application={selected}
                person={state.applicants.find(
                  (p) => p.id === selected.applicantId,
                )}
                position={state.positions.find(
                  (p) => p.id === selected.positionId,
                )}
                note={note}
                setNote={setNote}
                locked={locked}
                noteDirty={noteDirty}
                onSaveNote={save}
                onDiscardNote={() => setNote(selected.internalNote)}
                onClose={() => select(null)}
                onDecision={(decision) =>
                  commit(
                    (s) => saveDecision(s, selected.id, decision, note),
                    `Đã lưu quyết định cho riêng hồ sơ ${selected.id}.`,
                  )
                }
              />
            )}
          </div>
        </>
      )}
      <div className="next-step">
        <div>
          <span className="eyebrow">BƯỚC TIẾP THEO</span>
          <p>
            {counts.Shortlisted
              ? `${counts.Shortlisted} hồ sơ sẵn sàng cho cuộc hẹn tiếp theo.`
              : "Chọn hồ sơ qua vòng CV để bắt đầu lập lịch."}
          </p>
        </div>
        {counts.Shortlisted > 0 && (
          <a href="#/scheduling" className="button button-primary">
            Lập lịch phỏng vấn
            <Icon name="arrow" />
          </a>
        )}
      </div>
    </>
  );
}
