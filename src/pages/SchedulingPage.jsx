import { useEffect, useState } from "react";
import { useCampaign, useUnsaved } from "../state/CampaignProvider.jsx";
import {
  confirmationIssues,
  confirmSchedule,
  isLocked,
  saveSchedule,
} from "../domain/model.js";
import {
  analyzeSchedule,
  eligibleApplications,
  generateSchedule,
} from "../domain/scheduling.js";
import { validateCampaign } from "../domain/campaignValidation.js";
import {
  copy,
  date,
  dateTime,
  downloadCsv,
  fromInput,
  initials,
  localInput,
  time,
} from "../domain/utils.js";
import { ErrorSummary, Field, PageHeading } from "../components/Fields.jsx";
import ConfirmationDialog from "../components/ConfirmationDialog.jsx";
import Icon from "../components/Icon.jsx";
import StatusBadge, { statusLabels } from "../components/StatusBadge.jsx";

const editableParts = (s) => [
  s.campaign,
  s.interviewers,
  s.schedule.assignments,
];
export default function SchedulingPage() {
  const { state, commit, setNotice } = useCampaign();
  const [working, setWorking] = useState(() => copy(state));
  const [errors, setErrors] = useState([]),
    [modal, setModal] = useState(null),
    [editor, setEditor] = useState(null),
    [editorError, setEditorError] = useState("");
  const [query, setQuery] = useState(""),
    [status, setStatus] = useState("");
  useEffect(() => {
    setWorking(copy(state));
    setErrors([]);
    setModal(null);
    setEditor(null);
  }, [state]);
  const locked = isLocked(state),
    dirty =
      JSON.stringify(editableParts(working)) !==
      JSON.stringify(editableParts(state));
  const { rows, counts } = analyzeSchedule(working),
    eligible = eligibleApplications(working);
  const issues = confirmationIssues(working);
  const setCampaign = (key, value) =>
    setWorking((old) => ({
      ...old,
      campaign: { ...old.campaign, [key]: value },
    }));
  const setInterviewer = (id, transform) =>
    setWorking((old) => ({
      ...old,
      interviewers: old.interviewers.map((i) =>
        i.id === id ? transform(i) : i,
      ),
    }));
  function save() {
    const validation = validateCampaign(working.campaign, state.positions);
    setErrors(validation);
    if (validation.length) return false;
    return commit(
      (s) => saveSchedule(s, working),
      "Đã lưu lịch nháp và cấu hình. Lịch chưa được xác nhận.",
    );
  }
  useUnsaved(dirty, save, () => setWorking(copy(state)));
  function generate() {
    const validation = validateCampaign(working.campaign, working.positions);
    setErrors(validation);
    if (validation.length) {
      setModal(null);
      return;
    }
    setWorking((old) => ({
      ...old,
      schedule: { ...old.schedule, assignments: generateSchedule(old) },
    }));
    setModal(null);
    setNotice(
      "Đã tạo đề xuất mới. Kiểm tra kết quả và Lưu thay đổi để giữ bản nháp.",
    );
  }
  function openEditor(row) {
    const qualified = working.interviewers.find((i) =>
      i.positionIds.includes(row.application.positionId),
    );
    setEditor({
      applicationId: row.application.id,
      interviewerId: row.assignment?.interviewerId || qualified?.id || "",
      roomId: row.assignment?.roomId || working.campaign.activeRoomIds[0] || "",
      startAt: row.assignment?.startAt || working.campaign.interviewStartAt,
    });
    setEditorError("");
  }
  function applyEditor(event) {
    event.preventDefault();
    if (
      !editor.interviewerId ||
      !editor.roomId ||
      !editor.startAt ||
      !Number.isFinite(new Date(editor.startAt).getTime())
    ) {
      setEditorError(
        "Chọn người phỏng vấn, phòng và thời điểm bắt đầu hợp lệ.",
      );
      return;
    }
    const assignment = {
      ...editor,
      endAt: new Date(
        new Date(editor.startAt).getTime() +
          working.campaign.durationMinutes * 60000,
      ).toISOString(),
    };
    setWorking((old) => ({
      ...old,
      schedule: {
        ...old.schedule,
        assignments: [
          ...old.schedule.assignments.filter(
            (a) => a.applicationId !== editor.applicationId,
          ),
          assignment,
        ],
      },
    }));
    setEditor(null);
    setNotice(
      "Đã cập nhật bản đang sửa và kiểm tra lại xung đột. Chọn Lưu thay đổi để giữ bản nháp.",
    );
  }
  function requestConfirmation() {
    if (dirty) {
      setErrors([
        {
          field: "save",
          message: "Hãy lưu hoặc bỏ các thay đổi đang sửa trước khi xác nhận.",
        },
      ]);
      return;
    }
    if (issues.length) {
      setErrors(issues.map((message) => ({ message })));
      return;
    }
    setErrors([]);
    setModal("confirm");
  }
  function exportSchedule() {
    downloadCsv("clubflow-interviews.csv", [
      [
        "Hồ sơ",
        "Ứng viên",
        "Vị trí",
        "Bắt đầu",
        "Kết thúc",
        "Người phỏng vấn",
        "Phòng",
        "Trạng thái",
      ],
      ...rows.map((row) => [
        row.application.id,
        working.applicants.find((p) => p.id === row.application.applicantId)
          .name,
        working.positions.find((p) => p.id === row.application.positionId)
          .title,
        row.assignment?.startAt || "",
        row.assignment?.endAt || "",
        working.interviewers.find((i) => i.id === row.assignment?.interviewerId)
          ?.name || "",
        working.rooms.find((r) => r.id === row.assignment?.roomId)?.name || "",
        statusLabels[row.status],
      ]),
    ]);
    setNotice(
      dirty
        ? "Đã xuất lịch đang sửa. Các thay đổi này chưa được lưu."
        : "Đã xuất bảng lịch hiện tại.",
    );
  }
  const queryText = query.trim().toLocaleLowerCase("vi");
  const visible = rows.filter(
    (row) =>
      (!status || row.status === status) &&
      (!queryText ||
        [
          working.applicants.find((p) => p.id === row.application.applicantId)
            .name,
          row.application.id,
          working.interviewers.find(
            (i) => i.id === row.assignment?.interviewerId,
          )?.name || "",
        ]
          .join(" ")
          .toLocaleLowerCase("vi")
          .includes(queryText)),
  );
  return (
    <>
      <PageHeading
        step="03 / INTERVIEWS"
        title="Sắp xếp những cuộc gặp"
        description="Một khung giờ phù hợp cho mỗi hồ sơ. Một lịch hẹn rõ ràng cho tất cả."
      >
        <button type="button" className="button" onClick={exportSchedule}>
          <Icon name="download" />
          Xuất lịch
        </button>
        <StatusBadge status={locked ? "Confirmed" : "Draft"} />
      </PageHeading>
      <ErrorSummary errors={errors} />
      <div
        className="stats-grid"
        role="group"
        aria-label="Thống kê lịch của toàn đợt"
      >
        {[
          ["Qua vòng CV", eligible.length, "Hồ sơ cần phỏng vấn", "people"],
          [
            locked ? "Đã xác nhận" : "Đề xuất hợp lệ",
            locked ? counts.Confirmed : counts.Proposed,
            locked ? "Lịch hẹn đã có hiệu lực" : "Phân công hợp lệ trong nháp",
            "check",
          ],
          ["Xung đột", counts.Conflict, "Phân công cần điều chỉnh", "warning"],
          ["Chưa xếp", counts.Unassigned, "Hồ sơ cần phân công", "clock"],
        ].map(([label, number, hint, icon]) => (
          <div
            className={`stat-card ${label === "Xung đột" && number ? "stat-danger" : ""}`}
            key={label}
          >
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
      {!eligible.length ? (
        <section className="card empty-state">
          <span className="empty-icon">
            <Icon name="clock" size={36} />
          </span>
          <h2>
            {state.applications.length
              ? "Không có hồ sơ cần phỏng vấn"
              : "Chưa có đầu vào cho lịch hẹn"}
          </h2>
          <p>
            {state.applications.length
              ? "Không có hồ sơ qua vòng CV. Bỏ qua bước xác nhận lịch phỏng vấn."
              : "Sau khi nhận và duyệt hồ sơ, những hồ sơ qua vòng CV sẽ xuất hiện tại đây."}
          </p>
          <a href="#/review" className="button">
            Về danh sách hồ sơ
            <Icon name="arrow" />
          </a>
        </section>
      ) : (
        <>
          {locked ? (
            <div className="confirmation-banner">
              <span className="confirmation-icon">
                <Icon name="check" size={28} />
              </span>
              <div>
                <h2>Lịch đã sẵn sàng cho những cuộc gặp mới.</h2>
                <p>
                  Đã xác nhận{" "}
                  {state.schedule.confirmedAt &&
                    dateTime(state.schedule.confirmedAt)}
                  . Cấu hình, quyết định CV và lịch hiện chỉ được xem. Đây chưa
                  phải kết quả tuyển cuối.
                </p>
              </div>
              <Icon name="lock" size={24} />
            </div>
          ) : (
            issues.length > 0 && (
              <section
                className="schedule-alert"
                aria-labelledby="schedule-issues-title"
              >
                <Icon name="warning" size={24} />
                <div>
                  <h2 id="schedule-issues-title">Còn một chút cần xử lý</h2>
                  <ul>
                    {issues.map((issue) => (
                      <li key={issue}>{issue}</li>
                    ))}
                  </ul>
                  <p>
                    Nháp được phép lưu khi còn lỗi; xác nhận chỉ thực hiện khi
                    tất cả điều kiện đều đạt.
                  </p>
                </div>
              </section>
            )
          )}
          <section
            className="card schedule-config"
            aria-labelledby="schedule-config-title"
          >
            <div className="section-heading">
              <span className="section-index">01</span>
              <div>
                <h2 id="schedule-config-title">Thiết kế lịch hẹn</h2>
                <p>Khung giờ chung, phòng và người đồng hành cùng ứng viên.</p>
              </div>
              {!locked && (
                <button
                  type="button"
                  className="button"
                  onClick={() =>
                    working.schedule.assignments.length
                      ? setModal("regenerate")
                      : generate()
                  }
                >
                  <Icon name="plus" size={18} />
                  {working.schedule.assignments.length
                    ? "Tạo lại lịch"
                    : "Tạo lịch đề xuất"}
                </button>
              )}
            </div>
            <div className="card-body">
              <fieldset className="fieldset-reset" disabled={locked}>
                <legend className="sr-only">Cấu hình lịch phỏng vấn</legend>
                <div className="schedule-window">
                  <Field
                    label="Bắt đầu khung phỏng vấn"
                    id="schedule-start"
                    type="datetime-local"
                    value={
                      working.campaign.interviewStartAt
                        ? localInput(working.campaign.interviewStartAt)
                        : ""
                    }
                    onChange={(e) =>
                      setCampaign("interviewStartAt", fromInput(e.target.value))
                    }
                  />
                  <Field
                    label="Kết thúc khung phỏng vấn"
                    id="schedule-end"
                    type="datetime-local"
                    value={
                      working.campaign.interviewEndAt
                        ? localInput(working.campaign.interviewEndAt)
                        : ""
                    }
                    onChange={(e) =>
                      setCampaign("interviewEndAt", fromInput(e.target.value))
                    }
                  />
                  <Field label="Thời lượng mỗi buổi" id="schedule-duration">
                    {(id) => (
                      <select
                        id={id}
                        value={working.campaign.durationMinutes}
                        onChange={(e) =>
                          setCampaign("durationMinutes", Number(e.target.value))
                        }
                      >
                        {[15, 20, 30].map((n) => (
                          <option value={n} key={n}>
                            {n} phút
                          </option>
                        ))}
                      </select>
                    )}
                  </Field>
                </div>
                <fieldset className="room-fieldset">
                  <legend>Phòng phỏng vấn</legend>
                  <div className="room-options">
                    {working.rooms.map((room) => (
                      <label className="checkbox-line" key={room.id}>
                        <input
                          type="checkbox"
                          checked={working.campaign.activeRoomIds.includes(
                            room.id,
                          )}
                          onChange={(e) =>
                            setCampaign(
                              "activeRoomIds",
                              e.target.checked
                                ? [...working.campaign.activeRoomIds, room.id]
                                : working.campaign.activeRoomIds.filter(
                                    (id) => id !== room.id,
                                  ),
                            )
                          }
                        />
                        {room.name}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <details className="interviewer-details">
                  <summary>
                    Người phỏng vấn & thời gian rảnh{" "}
                    <span>({working.interviewers.length} người)</span>
                  </summary>
                  <div className="interviewer-grid">
                    {working.interviewers.map((interviewer) => (
                      <section
                        key={interviewer.id}
                        className="interviewer-card"
                        aria-labelledby={`interviewer-${interviewer.id}`}
                      >
                        <h3 id={`interviewer-${interviewer.id}`}>
                          <span className="avatar">
                            {initials(interviewer.name)}
                          </span>
                          {interviewer.name}
                        </h3>
                        <fieldset className="assignment-fieldset">
                          <legend>Phụ trách vị trí</legend>
                          {working.positions.map((p) => (
                            <label className="checkbox-line" key={p.id}>
                              <input
                                type="checkbox"
                                checked={interviewer.positionIds.includes(p.id)}
                                onChange={(e) =>
                                  setInterviewer(interviewer.id, (i) => ({
                                    ...i,
                                    positionIds: e.target.checked
                                      ? [...i.positionIds, p.id]
                                      : i.positionIds.filter(
                                          (id) => id !== p.id,
                                        ),
                                  }))
                                }
                              />
                              {p.title}
                            </label>
                          ))}
                        </fieldset>
                        <h4>Khung giờ rảnh</h4>
                        {interviewer.availability.map((slot, index) => (
                          <div className="availability-slot" key={index}>
                            <Field
                              label={`Từ · khung ${index + 1}`}
                              type="datetime-local"
                              value={
                                slot.startAt ? localInput(slot.startAt) : ""
                              }
                              onChange={(e) =>
                                setInterviewer(interviewer.id, (i) => ({
                                  ...i,
                                  availability: i.availability.map((a, n) =>
                                    n === index
                                      ? {
                                          ...a,
                                          startAt: fromInput(e.target.value),
                                        }
                                      : a,
                                  ),
                                }))
                              }
                            />
                            <Field
                              label={`Đến · khung ${index + 1}`}
                              type="datetime-local"
                              value={slot.endAt ? localInput(slot.endAt) : ""}
                              onChange={(e) =>
                                setInterviewer(interviewer.id, (i) => ({
                                  ...i,
                                  availability: i.availability.map((a, n) =>
                                    n === index
                                      ? {
                                          ...a,
                                          endAt: fromInput(e.target.value),
                                        }
                                      : a,
                                  ),
                                }))
                              }
                            />
                            {!locked && (
                              <button
                                type="button"
                                className="button button-text"
                                onClick={() =>
                                  setInterviewer(interviewer.id, (i) => ({
                                    ...i,
                                    availability: i.availability.filter(
                                      (_, n) => n !== index,
                                    ),
                                  }))
                                }
                                aria-label={`Xóa khung giờ ${index + 1} của ${interviewer.name}`}
                              >
                                Xóa khung giờ
                              </button>
                            )}
                          </div>
                        ))}
                        {!locked && (
                          <button
                            type="button"
                            className="button button-small"
                            onClick={() =>
                              setInterviewer(interviewer.id, (i) => ({
                                ...i,
                                availability: [
                                  ...i.availability,
                                  {
                                    startAt: working.campaign.interviewStartAt,
                                    endAt: working.campaign.interviewEndAt,
                                  },
                                ],
                              }))
                            }
                          >
                            <Icon name="plus" size={16} />
                            Thêm giờ rảnh
                          </button>
                        )}
                      </section>
                    ))}
                  </div>
                </details>
              </fieldset>
            </div>
          </section>
          <section
            className="card schedule-list"
            aria-labelledby="schedule-list-title"
          >
            <div className="section-heading">
              <span className="section-index">02</span>
              <div>
                <h2 id="schedule-list-title">
                  Lịch phỏng vấn {locked ? "đã xác nhận" : "dự kiến"}
                </h2>
                <p>
                  {dirty ? "Bản đang sửa · chưa lưu" : "Bản đã lưu"} ·{" "}
                  {date(working.campaign.interviewStartAt)} ·{" "}
                  {working.campaign.durationMinutes} phút / buổi
                </p>
              </div>
              {!locked && (
                <button
                  type="button"
                  className="button button-primary"
                  onClick={save}
                  disabled={!dirty}
                >
                  Lưu thay đổi
                </button>
              )}
            </div>
            <div className="schedule-filters">
              <div className="filter-field">
                <label htmlFor="schedule-search">
                  Tìm hồ sơ / người phỏng vấn
                </label>
                <div className="input-icon">
                  <Icon name="search" size={18} />
                  <input
                    id="schedule-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Tên hoặc mã hồ sơ"
                  />
                </div>
              </div>
              <div className="filter-field">
                <label htmlFor="schedule-status">Trạng thái lịch</label>
                <select
                  id="schedule-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="">Tất cả trạng thái</option>
                  {(locked
                    ? ["Confirmed"]
                    : ["Proposed", "Conflict", "Unassigned"]
                  ).map((s) => (
                    <option value={s} key={s}>
                      {statusLabels[s]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p id="table-scroll-hint" className="table-scroll-hint">
              Trên màn hình nhỏ, vuốt ngang trong bảng để xem đầy đủ lịch.
            </p>
            <div
              className="table-scroll"
              tabIndex="0"
              role="region"
              aria-label="Bảng lịch phỏng vấn, có thể cuộn ngang"
              aria-describedby="table-scroll-hint"
            >
              <table className="schedule-table">
                <caption className="sr-only">
                  Lịch cho các hồ sơ qua vòng CV của đợt tuyển hiện tại
                </caption>
                <colgroup>
                  <col style={{ width: "26%" }} />
                  <col style={{ width: "17%" }} />
                  <col style={{ width: "15%" }} />
                  <col style={{ width: "15%" }} />
                  <col style={{ width: "15%" }} />
                  <col style={{ width: "12%" }} />
                </colgroup>
                <thead>
                  <tr>
                    <th scope="col">Ứng viên & vị trí</th>
                    <th scope="col">Khung giờ</th>
                    <th scope="col">Người phỏng vấn</th>
                    <th scope="col">Phòng</th>
                    <th scope="col">Trạng thái</th>
                    <th scope="col">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((row) => {
                    const person = working.applicants.find(
                        (p) => p.id === row.application.applicantId,
                      ),
                      position = working.positions.find(
                        (p) => p.id === row.application.positionId,
                      );
                    const editLabel =
                      row.status === "Unassigned"
                        ? "Xếp lịch"
                        : row.status === "Conflict"
                          ? "Xử lý"
                          : "Sửa lịch";
                    return (
                      <tr
                        key={row.application.id}
                        className={
                          row.status === "Conflict" ? "conflict-row" : ""
                        }
                      >
                        <th scope="row">
                          <div className="table-person">
                            <span className="avatar">
                              {initials(person.name)}
                            </span>
                            <div>
                              <strong>{person.name}</strong>
                              <span>
                                {row.application.id} · {position.title}
                              </span>
                            </div>
                          </div>
                        </th>
                        <td>
                          {row.assignment ? (
                            <>
                              <strong>
                                {time(row.assignment.startAt)} –{" "}
                                {time(row.assignment.endAt)}
                              </strong>
                              <span className="table-subtext">
                                {date(row.assignment.startAt)}
                              </span>
                            </>
                          ) : (
                            <span className="muted">Chưa phân công</span>
                          )}
                        </td>
                        <td>
                          {working.interviewers.find(
                            (i) => i.id === row.assignment?.interviewerId,
                          )?.name || "Chưa phân công"}
                        </td>
                        <td>
                          {working.rooms.find(
                            (r) => r.id === row.assignment?.roomId,
                          )?.name || "Chưa chọn phòng"}
                        </td>
                        <td>
                          <StatusBadge status={row.status} />
                          {!!row.reasons.length && (
                            <ul className="row-reasons">
                              {row.reasons.map((reason) => (
                                <li key={reason}>{reason}</li>
                              ))}
                            </ul>
                          )}
                        </td>
                        <td>
                          {locked ? (
                            <span className="readonly-note">
                              <Icon name="lock" size={16} />
                              Đã khóa
                            </span>
                          ) : (
                            <button
                              className={`button button-small ${row.status === "Conflict" ? "button-danger" : ""}`}
                              type="button"
                              aria-label={`${editLabel} hồ sơ ${row.application.id}`}
                              onClick={() => openEditor(row)}
                            >
                              {editLabel}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!visible.length && (
                <p className="empty-inline">
                  Không có hồ sơ khớp bộ lọc lịch hiện tại.
                </p>
              )}
            </div>
            <div className="schedule-table-footer">
              <p>
                {visible.length} / {rows.length} hồ sơ · Số liệu thống kê tính
                toàn bộ lịch
              </p>
              <div>
                <span>{counts.Proposed} đề xuất</span>
                <span>{counts.Conflict} xung đột</span>
                <span>{counts.Unassigned} chưa xếp</span>
                {locked && <span>{counts.Confirmed} đã xác nhận</span>}
              </div>
            </div>
          </section>
          <div className="next-step">
            <div>
              <span className="eyebrow">
                {locked ? "HOÀN TẤT LẬP LỊCH" : "KHI MỌI THỨ ĐÃ SẴN SÀNG"}
              </span>
              <p>
                {locked
                  ? "Hẹn gặp những đồng đội tương lai."
                  : "Kiểm tra lần cuối, rồi xác nhận những cuộc hẹn."}
              </p>
            </div>
            {!locked && (
              <button
                type="button"
                className="button button-primary"
                onClick={requestConfirmation}
              >
                <Icon name="check" />
                Duyệt & xác nhận lịch
              </button>
            )}
          </div>
        </>
      )}
      {modal === "regenerate" && (
        <ConfirmationDialog
          title="Thay thế lịch nháp hiện tại?"
          onClose={() => setModal(null)}
          actions={
            <>
              <button
                type="button"
                className="button"
                onClick={() => setModal(null)}
              >
                Giữ lịch hiện tại
              </button>
              <button
                type="button"
                className="button button-primary"
                onClick={generate}
              >
                Tạo lại lịch
              </button>
            </>
          }
        >
          <p>
            Các phân công đã chỉnh thủ công sẽ được thay bằng đề xuất mới từ cấu
            hình và giờ rảnh đang hiển thị. Kết quả chỉ được lưu khi chọn Lưu
            thay đổi.
          </p>
        </ConfirmationDialog>
      )}
      {modal === "confirm" && (
        <ConfirmationDialog
          title="Xác nhận lịch phỏng vấn"
          onClose={() => setModal(null)}
          actions={
            <>
              <button
                type="button"
                className="button"
                onClick={() => setModal(null)}
              >
                Kiểm tra thêm
              </button>
              <button
                type="button"
                className="button button-primary"
                onClick={() => {
                  if (
                    commit(
                      confirmSchedule,
                      "Đã xác nhận lịch phỏng vấn. Các dữ liệu liên quan đã được khóa.",
                    )
                  )
                    setModal(null);
                }}
              >
                Xác nhận {eligible.length} cuộc hẹn
              </button>
            </>
          }
        >
          <p>
            <strong>{state.campaign.name}</strong>
          </p>
          <dl className="confirmation-summary">
            <div>
              <dt>Ngày phỏng vấn</dt>
              <dd>{date(state.campaign.interviewStartAt)}</dd>
            </div>
            <div>
              <dt>Khung giờ</dt>
              <dd>
                {time(state.campaign.interviewStartAt)} –{" "}
                {time(state.campaign.interviewEndAt)}
              </dd>
            </div>
            <div>
              <dt>Phân công hợp lệ</dt>
              <dd>
                {counts.Proposed} / {eligible.length}
              </dd>
            </div>
            <div>
              <dt>Cần xử lý</dt>
              <dd>
                {counts.Conflict} xung đột · {counts.Unassigned} chưa xếp
              </dd>
            </div>
          </dl>
          <p>
            Sau xác nhận, cấu hình đợt tuyển, hồ sơ, quyết định CV và lịch sẽ
            chỉ được xem. Xác nhận lịch chưa phải công bố kết quả trúng tuyển.
          </p>
        </ConfirmationDialog>
      )}
      {editor && (
        <ConfirmationDialog
          title={`Chỉnh lịch · ${editor.applicationId}`}
          onClose={() => setEditor(null)}
          actions={
            <>
              <button
                type="button"
                className="button"
                onClick={() => setEditor(null)}
              >
                Hủy
              </button>
              {working.schedule.assignments.some(
                (a) => a.applicationId === editor.applicationId,
              ) && (
                <button
                  type="button"
                  className="button button-danger"
                  onClick={() => {
                    setWorking((old) => ({
                      ...old,
                      schedule: {
                        ...old.schedule,
                        assignments: old.schedule.assignments.filter(
                          (a) => a.applicationId !== editor.applicationId,
                        ),
                      },
                    }));
                    setEditor(null);
                  }}
                >
                  Bỏ phân công
                </button>
              )}
              <button
                type="submit"
                form="assignment-form"
                className="button button-primary"
              >
                Áp dụng vào nháp
              </button>
            </>
          }
        >
          <form id="assignment-form" onSubmit={applyEditor} noValidate>
            {editorError && (
              <div className="alert alert-danger" role="alert">
                {editorError}
              </div>
            )}
            <Field
              label="Bắt đầu buổi phỏng vấn"
              id="slot-start"
              type="datetime-local"
              value={editor.startAt ? localInput(editor.startAt) : ""}
              onChange={(e) =>
                setEditor((old) => ({
                  ...old,
                  startAt: fromInput(e.target.value),
                }))
              }
            />
            <p className="field-hint">
              Kết thúc sau {working.campaign.durationMinutes} phút. Các ràng
              buộc được kiểm tra ngay sau khi áp dụng.
            </p>
            <Field label="Người phỏng vấn" id="slot-interviewer">
              {(id) => (
                <select
                  id={id}
                  value={editor.interviewerId}
                  onChange={(e) =>
                    setEditor((old) => ({
                      ...old,
                      interviewerId: e.target.value,
                    }))
                  }
                >
                  <option value="">Chọn người phụ trách</option>
                  {working.interviewers
                    .filter((i) =>
                      i.positionIds.includes(
                        working.applications.find(
                          (a) => a.id === editor.applicationId,
                        ).positionId,
                      ),
                    )
                    .map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name}
                      </option>
                    ))}
                </select>
              )}
            </Field>
            <Field label="Phòng" id="slot-room">
              {(id) => (
                <select
                  id={id}
                  value={editor.roomId}
                  onChange={(e) =>
                    setEditor((old) => ({ ...old, roomId: e.target.value }))
                  }
                >
                  <option value="">Chọn phòng</option>
                  {working.rooms
                    .filter((r) =>
                      working.campaign.activeRoomIds.includes(r.id),
                    )
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                </select>
              )}
            </Field>
          </form>
        </ConfirmationDialog>
      )}
    </>
  );
}
