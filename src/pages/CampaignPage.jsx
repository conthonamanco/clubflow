import { useEffect, useState } from "react";
import { useCampaign, useUnsaved } from "../state/CampaignProvider.jsx";
import { isLocked, saveCampaign } from "../domain/model.js";
import { validateCampaign } from "../domain/campaignValidation.js";
import { copy, dateTime, fromInput, localInput } from "../domain/utils.js";
import { ErrorSummary, Field, PageHeading } from "../components/Fields.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import ConfirmationDialog from "../components/ConfirmationDialog.jsx";
import Icon from "../components/Icon.jsx";

export default function CampaignPage() {
  const { state, commit, setNotice } = useCampaign();
  const [form, setForm] = useState(() => copy(state.campaign));
  const [positions, setPositions] = useState(() => copy(state.positions));
  const [errors, setErrors] = useState([]),
    [preview, setPreview] = useState(false);
  const locked = isLocked(state),
    dirty =
      JSON.stringify([form, positions]) !==
      JSON.stringify([state.campaign, state.positions]);
  useEffect(() => {
    setForm(copy(state.campaign));
    setPositions(copy(state.positions));
    setErrors([]);
  }, [state]);
  function save(publish = false) {
    const validation =
      publish || state.campaign.status === "Published"
        ? validateCampaign(form, positions)
        : [];
    setErrors(validation);
    if (validation.length) return false;
    return commit(
      (current) => saveCampaign(current, form, positions, publish),
      publish
        ? "Đợt tuyển đã được công bố. Hồ sơ sẽ xuất hiện sau khi có lượt nộp; bạn có thể nạp bộ demo 02 để tiếp tục."
        : "Đã lưu cấu hình đợt tuyển.",
    );
  }
  function discard() {
    setForm(copy(state.campaign));
    setPositions(copy(state.positions));
  }
  useUnsaved(dirty, () => save(false), discard);
  const set = (key, value) => setForm((old) => ({ ...old, [key]: value }));
  const error = (key) => errors.find((e) => e.field === key)?.message;
  const updatePosition = (id, key, value) =>
    setPositions((old) =>
      old.map((p) => (p.id === id ? { ...p, [key]: value } : p)),
    );
  const field = (key, label, type = "text") => (
    <Field
      key={key}
      id={key}
      label={label}
      type={type}
      value={
        type === "datetime-local"
          ? form[key]
            ? localInput(form[key])
            : ""
          : form[key]
      }
      onChange={(e) =>
        set(
          key,
          type === "datetime-local"
            ? fromInput(e.target.value)
            : e.target.value,
        )
      }
      error={error(key)}
    />
  );
  return (
    <>
      <PageHeading
        step="01 / CAMPAIGN"
        title="Thiết lập đợt tuyển"
        description="Tạo một lời mời rõ ràng. Tìm những người đồng đội phù hợp."
      >
        <button
          type="button"
          className="button"
          onClick={() => setPreview(true)}
        >
          <Icon name="file" />
          Xem trước
        </button>
        <StatusBadge status={state.campaign.status} />
      </PageHeading>
      {locked && (
        <div className="alert">
          <Icon name="lock" />
          <p>Lịch đã xác nhận. Cấu hình đợt tuyển hiện chỉ được xem.</p>
        </div>
      )}
      <ErrorSummary errors={errors} />
      <form
        onSubmit={(event) => {
          event.preventDefault();
          save(false);
        }}
        noValidate
      >
        <fieldset className="fieldset-reset" disabled={locked}>
          <legend className="sr-only">Thông tin đợt tuyển</legend>
          <div className="campaign-layout">
            <div className="section-stack">
              <section className="card" aria-labelledby="campaign-overview">
                <div className="section-heading">
                  <span className="section-index">01</span>
                  <div>
                    <h2 id="campaign-overview">Câu chuyện của đợt tuyển</h2>
                    <p>Thông tin sẽ xuất hiện trong lời mời ứng tuyển.</p>
                  </div>
                </div>
                <div className="card-body">
                  {field("name", "Tên đợt tuyển *")}
                  {field("clubName", "CLB tổ chức *")}
                  <Field
                    label="Mô tả đợt tuyển *"
                    id="description"
                    error={error("description")}
                  >
                    {(id, described) => (
                      <textarea
                        id={id}
                        rows="4"
                        value={form.description}
                        onChange={(e) => set("description", e.target.value)}
                        aria-invalid={!!error("description")}
                        aria-describedby={described}
                      />
                    )}
                  </Field>
                  <div className="field-grid">
                    {field("opensAt", "Mở đơn *", "datetime-local")}
                    {field("closesAt", "Đóng đơn *", "datetime-local")}
                  </div>
                  <Field
                    label="Hướng dẫn nộp hồ sơ *"
                    id="instructions"
                    error={error("instructions")}
                  >
                    {(id, described) => (
                      <textarea
                        id={id}
                        rows="4"
                        value={form.instructions}
                        onChange={(e) => set("instructions", e.target.value)}
                        aria-invalid={!!error("instructions")}
                        aria-describedby={described}
                      />
                    )}
                  </Field>
                </div>
              </section>
              <section className="card" aria-labelledby="positions-title">
                <div className="section-heading">
                  <span className="section-index">02</span>
                  <div>
                    <h2 id="positions-title">Bạn đang tìm ai?</h2>
                    <p>Ban chuyên môn, vị trí và những kỳ vọng ban đầu.</p>
                  </div>
                  <button
                    className="button button-small"
                    type="button"
                    onClick={() =>
                      setPositions((old) => [
                        ...old,
                        {
                          id: `P-${Date.now()}`,
                          campaignId: form.id,
                          departmentName: "",
                          title: "",
                          quota: 1,
                          description: "",
                          requirements: "",
                        },
                      ])
                    }
                  >
                    <Icon name="plus" size={16} />
                    Thêm vị trí
                  </button>
                </div>
                <div className="card-body position-list">
                  {!positions.length && (
                    <p className="empty-inline">
                      Chưa có vị trí. Thêm ít nhất một vị trí để công bố.
                    </p>
                  )}
                  {positions.map((p, i) => (
                    <article className="position-card" key={p.id}>
                      <div className="position-heading">
                        <span className="position-number">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <h3>{p.title || "Vị trí mới"}</h3>
                        <button
                          type="button"
                          className="button button-text"
                          onClick={() => {
                            if (
                              state.applications.some(
                                (a) => a.positionId === p.id,
                              )
                            )
                              setNotice(
                                "Vị trí đã có hồ sơ ứng tuyển nên không thể xóa.",
                              );
                            else
                              setPositions((old) =>
                                old.filter((x) => x.id !== p.id),
                              );
                          }}
                          aria-label={`Xóa vị trí ${p.title || i + 1}`}
                        >
                          Xóa
                        </button>
                      </div>
                      <div className="field-grid">
                        <Field
                          id={`${p.id}-departmentName`}
                          label="Ban chuyên môn *"
                          value={p.departmentName}
                          onChange={(e) =>
                            updatePosition(
                              p.id,
                              "departmentName",
                              e.target.value,
                            )
                          }
                          error={error(`${p.id}-departmentName`)}
                        />
                        <Field
                          id={`${p.id}-quota`}
                          label="Chỉ tiêu dự kiến *"
                          type="number"
                          min="1"
                          step="1"
                          value={p.quota}
                          onChange={(e) =>
                            updatePosition(p.id, "quota", e.target.value)
                          }
                          error={error(`${p.id}-quota`)}
                        />
                      </div>
                      <Field
                        id={`${p.id}-title`}
                        label="Tên vị trí *"
                        value={p.title}
                        onChange={(e) =>
                          updatePosition(p.id, "title", e.target.value)
                        }
                        error={error(`${p.id}-title`)}
                      />
                      {["description", "requirements"].map((key) => (
                        <Field
                          key={key}
                          id={`${p.id}-${key}`}
                          label={
                            key === "description"
                              ? "Mô tả công việc *"
                              : "Yêu cầu & kỹ năng *"
                          }
                          error={error(`${p.id}-${key}`)}
                        >
                          {(id, described) => (
                            <textarea
                              id={id}
                              rows="2"
                              value={p[key]}
                              onChange={(e) =>
                                updatePosition(p.id, key, e.target.value)
                              }
                              aria-invalid={!!error(`${p.id}-${key}`)}
                              aria-describedby={described}
                            />
                          )}
                        </Field>
                      ))}
                    </article>
                  ))}
                </div>
              </section>
              <section
                className="card"
                aria-labelledby="interview-window-title"
              >
                <div className="section-heading">
                  <span className="section-index">03</span>
                  <div>
                    <h2 id="interview-window-title">
                      Hẹn gặp những đồng đội mới
                    </h2>
                    <p>Chuẩn bị khung giờ để ứng viên chọn thời gian rảnh.</p>
                  </div>
                </div>
                <div className="card-body">
                  <div className="field-grid">
                    {field(
                      "interviewStartAt",
                      "Bắt đầu phỏng vấn *",
                      "datetime-local",
                    )}
                    {field(
                      "interviewEndAt",
                      "Kết thúc phỏng vấn *",
                      "datetime-local",
                    )}
                  </div>
                  <Field
                    label="Thời lượng mỗi buổi"
                    id="durationMinutes"
                    error={error("durationMinutes")}
                  >
                    {(id, described) => (
                      <select
                        id={id}
                        value={form.durationMinutes}
                        onChange={(e) =>
                          set("durationMinutes", Number(e.target.value))
                        }
                        aria-describedby={described}
                      >
                        {[15, 20, 30].map((n) => (
                          <option key={n} value={n}>
                            {n} phút
                          </option>
                        ))}
                      </select>
                    )}
                  </Field>
                </div>
              </section>
            </div>
            <aside className="campaign-summary">
              <div className="summary-art">
                <Icon name="leaf" size={52} />
                <span>MÙA TUYỂN 2026</span>
                <p>
                  Chỗ cho
                  <br />
                  <em>những ý tưởng mới.</em>
                </p>
                <div className="art-rings" aria-hidden="true" />
              </div>
              <div className="card summary-card">
                <h2>Nhìn lại một chút</h2>
                <dl className="summary-stats">
                  <div>
                    <dt>Vị trí tuyển</dt>
                    <dd>{positions.length.toString().padStart(2, "0")}</dd>
                  </div>
                  <div>
                    <dt>Đồng đội dự kiến</dt>
                    <dd>
                      {positions
                        .reduce((sum, p) => sum + (Number(p.quota) || 0), 0)
                        .toString()
                        .padStart(2, "0")}
                    </dd>
                  </div>
                </dl>
                <p className="field-hint">
                  Chỉ tiêu để lập kế hoạch. Hồ sơ vẫn được nhận theo thời hạn
                  công bố.
                </p>
                <div className="divider" />
                <p className="save-state">
                  {dirty ? "● Có thay đổi chưa lưu" : "✓ Cấu hình đã đồng bộ"}
                </p>
                <button type="submit" className="button button-full">
                  {state.campaign.status === "Draft"
                    ? "Lưu bản nháp"
                    : "Lưu thay đổi"}
                </button>
                {state.campaign.status === "Draft" && (
                  <button
                    type="button"
                    className="button button-primary button-full"
                    onClick={() => save(true)}
                  >
                    Công bố đợt tuyển
                    <Icon name="arrow" />
                  </button>
                )}
              </div>
            </aside>
          </div>
        </fieldset>
      </form>
      <div className="next-step">
        <div>
          <span className="eyebrow">BƯỚC TIẾP THEO</span>
          <p>Gặp gỡ những ứng viên đầu tiên.</p>
        </div>
        <a className="button button-primary" href="#/review">
          Duyệt hồ sơ
          <Icon name="arrow" />
        </a>
      </div>
      {preview && (
        <ConfirmationDialog
          title="Xem trước lời mời ứng tuyển"
          onClose={() => setPreview(false)}
        >
          <p className="eyebrow">{form.clubName}</p>
          <h3>{form.name || "Đợt tuyển mới"}</h3>
          <p>{form.description}</p>
          <p>
            <strong>Nhận hồ sơ:</strong>{" "}
            {form.opensAt && dateTime(form.opensAt)} –{" "}
            {form.closesAt && dateTime(form.closesAt)}
          </p>
          <p>{form.instructions}</p>
          {positions.map((p) => (
            <div className="preview-position" key={p.id}>
              <h3>{p.title || "Vị trí mới"}</h3>
              <p>
                {p.departmentName} · {p.quota} chỉ tiêu
              </p>
              <p>{p.description}</p>
              <p>{p.requirements}</p>
            </div>
          ))}
          <p className="field-hint">
            Bản xem trước chỉ đọc; việc tiếp nhận hồ sơ thuộc giai đoạn sau.
          </p>
        </ConfirmationDialog>
      )}
    </>
  );
}
