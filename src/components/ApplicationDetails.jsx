import { useEffect, useRef } from "react";
import { dateTime, initials } from "../domain/utils.js";
import StatusBadge from "./StatusBadge.jsx";
import Icon from "./Icon.jsx";

export default function ApplicationDetails({
  application,
  person,
  position,
  note,
  setNote,
  locked,
  noteDirty,
  onSaveNote,
  onDiscardNote,
  onDecision,
  onClose,
}) {
  const heading = useRef(null);
  useEffect(() => {
    heading.current?.focus();
  }, [application.id]);
  return (
    <section
      className="card application-details"
      aria-labelledby="application-detail-title"
    >
      <div className="detail-top">
        <p className="eyebrow">HỒ SƠ {application.id}</p>
        <button
          type="button"
          className="icon-button"
          aria-label="Đóng chi tiết hồ sơ"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>
      <div className="detail-body">
        <div className="candidate-profile">
          <span className="avatar avatar-large">{initials(person.name)}</span>
          <h2 id="application-detail-title" tabIndex="-1" ref={heading}>
            {person.name}
          </h2>
          <p>
            {person.studentId} · Năm {person.year}
          </p>
          <StatusBadge status={application.cvStatus} />
        </div>
        <dl className="candidate-facts">
          <div>
            <dt>Ngành học</dt>
            <dd>{person.major}</dd>
          </div>
          <div>
            <dt>GPA</dt>
            <dd>{person.gpa} / 4.0</dd>
          </div>
          <div>
            <dt>Email mô phỏng</dt>
            <dd>{person.email}</dd>
          </div>
          <div>
            <dt>Vị trí ứng tuyển</dt>
            <dd>{position.title}</dd>
          </div>
        </dl>
        <div className="detail-section">
          <h3>Lời nhắn từ ứng viên</h3>
          <blockquote>{application.sop}</blockquote>
        </div>
        <div className="detail-section">
          <h3>CV đính kèm</h3>
          <div className="attachment">
            <span className="file-symbol">
              <Icon name="file" />
            </span>
            <div>
              <strong>Hồ sơ năng lực · PDF</strong>
              <p>CV mẫu, không có dữ liệu cá nhân thật</p>
            </div>
          </div>
          <a
            href={application.cvPath}
            target="_blank"
            rel="noreferrer"
            className="button button-full"
          >
            Mở CV mẫu
            <Icon name="arrow" size={16} />
            <span className="sr-only"> (mở tab mới)</span>
          </a>
        </div>
        <div className="detail-section">
          <label htmlFor="review-note" className="standalone-label">
            Ghi chú nội bộ
          </label>
          <p className="field-hint" id="review-note-hint">
            Chỉ phục vụ Ban tuyển dụng; không đưa vào CSV.
          </p>
          <textarea
            id="review-note"
            rows="4"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            readOnly={locked}
            aria-describedby="review-note-hint"
          />
          {!locked && (
            <div className="inline-actions">
              <button
                type="button"
                className="button button-small"
                onClick={onSaveNote}
                disabled={!noteDirty}
              >
                Lưu ghi chú
              </button>
              {noteDirty && (
                <button
                  type="button"
                  className="button button-text"
                  onClick={onDiscardNote}
                >
                  Bỏ thay đổi
                </button>
              )}
            </div>
          )}
        </div>
        <div className="detail-section">
          <h3>Các mốc hồ sơ</h3>
          <ol className="timeline">
            <li>
              <strong>Đã nộp hồ sơ</strong>
              <span>{dateTime(application.submittedAt)}</span>
            </li>
            <li>
              <strong>
                {application.reviewedAt
                  ? "Đã ghi nhận quyết định CV"
                  : "Đang chờ duyệt CV"}
              </strong>
              <span>
                {application.reviewedAt
                  ? dateTime(application.reviewedAt)
                  : "Chưa có quyết định"}
              </span>
            </li>
          </ol>
        </div>
        {locked ? (
          <p className="readonly-note">
            <Icon name="lock" size={16} />
            Đã khóa sau xác nhận lịch
          </p>
        ) : (
          <div className="decision-actions">
            <button
              type="button"
              className="button button-danger"
              onClick={() => onDecision("Rejected")}
            >
              Loại hồ sơ
            </button>
            <button
              type="button"
              className="button button-primary"
              onClick={() => onDecision("Shortlisted")}
            >
              <Icon name="check" size={18} />
              Qua vòng CV
            </button>
          </div>
        )}
        <p className="field-hint">
          Qua vòng CV là kết quả sàng lọc, chưa phải kết quả trúng tuyển.
        </p>
      </div>
    </section>
  );
}
