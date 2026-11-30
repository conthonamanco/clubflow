import { useEffect, useRef, useState } from 'react';
import { API, useSession } from './api';
import { ActionLink, dateLabel, Empty, Feedback, Field, Form, Page, Panel, Remote, Status, useAction } from './ui';
import { downloadCsv } from '../domain/utils';

function endTime(time, duration) {
  const [hours, minutes] = time.split(':').map(Number);
  const end = hours * 60 + minutes + duration;
  return end < 1440 ? String(Math.floor(end / 60)).padStart(2, '0') + ':' + String(end % 60).padStart(2, '0') : '23:59';
}

function nextDay(dateTime) {
  const date = new Date(dateTime.slice(0, 10) + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

function AssignmentEditor({ row, setup, apply, cancel, action }) {
  const [form, setForm] = useState(() => ({
    start: row.start ?? '', interviewerId: row.interviewerId ?? '', roomId: row.roomId ?? '',
  }));
  const change = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));
  const title = useRef(null);
  useEffect(() => { title.current.focus(); }, []);
  function submit(event) {
    event.preventDefault();
    const errors = {};
    for (const key of Object.keys(form)) if (!form[key]) errors[key] = 'Select a value.';
    if (Object.keys(errors).length) return action.invalid(errors);
    apply(row.applicationId, form);
  }
  return <Panel>
    <h2 ref={title} tabIndex={-1}>Assign interview · {row.applicationId} · {row.position}</h2>
    {row.reason && <p>{row.reason}</p>}
    <Form action={action} onSubmit={submit}>
      <div className="grid">
        <Field as="select" label="Assignment start" value={form.start} name="start"
          onChange={(event) => change('start', event.target.value)}>
          <option value="">Choose a start</option>
          {setup.slots.map((slot) => <option key={slot}>{slot}</option>)}
        </Field>
        <Field as="select" label="Interviewer" value={form.interviewerId} name="interviewerId"
          onChange={(event) => change('interviewerId', event.target.value)}>
          <option value="">Choose an interviewer</option>
          {setup.interviewers.map((person) => <option value={person.id} key={person.id}>{person.name}</option>)}
        </Field>
        <Field as="select" label="Room" value={form.roomId} name="roomId"
          onChange={(event) => change('roomId', event.target.value)}>
          <option value="">Choose a room</option>
          {setup.rooms.filter((room) => room.selected).map((room) => <option value={room.id} key={room.id}>{room.name}</option>)}
        </Field>
      </div>
      <Feedback action={action} />
      <div className="actions">
        <button type="submit" disabled={action.pending}>Apply assignment</button>
        <button type="button" className="secondary" disabled={action.pending} onClick={cancel}>Cancel edit</button>
      </div>
    </Form>
  </Panel>;
}

const statuses = ['Proposed', 'Conflict', 'Unassigned'];
const plain = (rows) => rows.map(({ applicationId, start, interviewerId, roomId }) => ({ applicationId, start, interviewerId, roomId }));

function ScheduleEditor({ data, campaign, accepting: initiallyAccepting, applications }) {
  const { request } = useSession();
  const [setup, setSetup] = useState(data.setup);
  const [accepting, setAccepting] = useState(initiallyAccepting);
  const [closesAt, setClosesAt] = useState(campaign.closesAt);
  const [edited, setEdited] = useState(false);
  const [schedule, setSchedule] = useState(data.schedule);
  const [form, setForm] = useState(schedule ? {
    date: schedule.date, start: schedule.start, end: schedule.end, duration: schedule.duration,
  } : {
    date: nextDay(campaign.closesAt), start: setup.slots[0] ?? '',
    end: setup.slots.length ? endTime(setup.slots.at(-1), setup.duration) : '', duration: setup.duration,
  });
  const [editing, setEditing] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const action = useAction();
  const rowAction = useAction();
  const rows = schedule?.rows ?? [];
  const confirmed = schedule?.status === 'confirmed';
  const disabled = confirmed || action.pending || rowAction.pending;
  const counts = Object.fromEntries(statuses.map((status) =>
    [status, rows.filter((row) => row.status === status).length]));
  const editRow = rows.find((row) => row.applicationId === editing);
  const roomName = (id) => setup.rooms.find((room) => room.id === id)?.name ?? '—';
  const interviewerName = (id) => setup.interviewers.find((i) => i.id === id)?.name ?? '—';
  const duration = schedule?.duration ?? setup.duration;
  const names = (list) => list.map((row) => row.applicationId ?? row.id).join(', ');
  const blockers = [
    accepting && 'Applications are still open until ' + dateLabel(closesAt) + '.',
    ['Not reviewed yet', applications.filter((app) => app.status === 'submitted')],
    ['In Conflict', rows.filter((row) => row.status === 'Conflict')],
    ['Unassigned', rows.filter((row) => row.status === 'Unassigned')],
  ].map((item) => Array.isArray(item) ? item[1].length > 0 && item[0] + ': ' + names(item[1]) + '.' : item).filter(Boolean);
  function generate(event) {
    event.preventDefault();
    const errors = {};
    if (!form.date || form.date <= closesAt.slice(0, 10)) errors.date = 'Choose a date after applications close.';
    if (!form.start) errors.start = 'Enter a start time.';
    if (!form.end || (form.start && form.end <= form.start)) errors.end = 'End must follow start.';
    if (Object.keys(errors).length) return action.invalid(errors);
    action.run(async () => {
      const value = await request(API.schedule + '/generate', { method: 'POST', body: form });
      setSchedule(value.schedule);
      setSetup(value.setup);
      setEdited(false);
      setEditing(null);
      setConfirming(false);
    }, 'Interview draft generated.');
  }
  function assign(id, body) {
    rowAction.run(async () => {
      const changed = plain(rows).map((row) => row.applicationId === id ? { ...row, ...body } : row);
      const value = await request(API.schedule + '/check', { method: 'POST', body: { rows: changed } });
      setSchedule(value.schedule);
      setEdited(true);
      setEditing(null);
    }, id + ' checked. Save Changes to keep it.');
  }
  async function store() {
    const value = await request(API.schedule + '/save', { method: 'POST', body: { rows: plain(rows) } });
    setSchedule(value.schedule);
    setEdited(false);
  }
  const save = () => action.run(store, 'Draft saved.');
  function confirm() {
    action.run(async () => {
      if (edited) await store();
      const value = await request(API.schedule + '/confirm', { method: 'POST' });
      setSchedule(value.schedule);
      setEditing(null);
      setConfirming(false);
    }, 'Schedule confirmed.');
  }
  function closeApplications() {
    action.run(async () => {
      const value = await request(API.campaign + '/close', { method: 'POST' });
      setAccepting(value.accepting);
      setClosesAt(value.campaign.closesAt);
    }, 'Applications closed.');
  }
  function exportSchedule() {
    downloadCsv('clubflow-schedule.csv', [
      ['Application', 'Applicant', 'Position', 'Date', 'Start', 'End', 'Interviewer', 'Room', 'Status', 'Reason', 'Conflicts'],
      ...rows.map((row) => [row.applicationId, row.name, row.position, schedule.date, row.start,
        row.start && endTime(row.start, duration), interviewerName(row.interviewerId), roomName(row.roomId),
        confirmed ? 'Confirmed' : row.status, row.reason, row.conflicts.join(', ')]),
    ]);
  }
  return <div className="stack">
    <div className="actions">
      <Status value={confirmed ? 'Confirmed' : schedule ? 'Draft' : 'No draft yet'} />
      {edited && <Status value="Unsaved changes" />}
      <span>Applications {accepting ? 'open until' : 'closed at'} {dateLabel(closesAt)}</span>
      {accepting && <ActionLink secondary to="/executive/campaign">Manage application window</ActionLink>}
    </div>
    <Panel>
      <h2>Scheduling parameters</h2>
      <Form action={action} onSubmit={generate}>
        <div className="grid">
          {[['date', 'Interview date', 'date'], ['start', 'Window start', 'time'], ['end', 'Window end', 'time']]
            .map(([key, label, type]) => <Field key={key} label={label} type={type} value={form[key]} disabled={disabled}
              name={key} onChange={(event) => setForm({ ...form, [key]: event.target.value })} />)}
          <Field as="select" label="Interview duration" value={form.duration} disabled={disabled} name="duration"
            onChange={(event) => setForm({ ...form, duration: Number(event.target.value) })}>
            {[15, 20, 30].map((item) => <option value={item} key={item}>{item} minutes</option>)}
          </Field>
        </div>
        <div className="actions">
          <button type="submit" disabled={disabled || !setup.slots.length}>{schedule ? 'Regenerate schedule' : 'Generate draft'}</button>
          {!confirmed && <ActionLink secondary to="/executive/setup">Change slots, interviewers or rooms</ActionLink>}
        </div>
      </Form>
    </Panel>
    <dl className="metrics">
      {[['Interviews', rows.length], ...statuses.map((status) => [status, counts[status]])].map(([label, count]) =>
        <div key={label}><dt>{confirmed && label === 'Proposed' ? 'Confirmed' : label}</dt><dd>{count}</dd></div>)}
    </dl>
    {!rows.length ? <Empty>{schedule ? 'No assignments in this draft.' :
      'No schedule yet. Shortlist an application and generate a draft.'}</Empty> : <Panel>
      <h2>Interview assignments</h2>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Interview assignment table">
        <table><caption>{schedule.date} · {rows.length} applications</caption><thead><tr>
          <th scope="col">Application</th><th scope="col">Time</th><th scope="col">Interviewer</th>
          <th scope="col">Room</th><th scope="col">Status</th>{!confirmed && <th scope="col">Action</th>}
        </tr></thead><tbody>{rows.map((row) => <tr key={row.applicationId}>
          <td><strong>{row.applicationId} · {row.name}</strong><br />{row.position}</td>
          <td>{row.start ? row.start + '–' + endTime(row.start, duration) : '—'}</td>
          <td>{interviewerName(row.interviewerId)}</td><td>{roomName(row.roomId)}</td>
          <td><Status value={confirmed ? 'Confirmed' : row.status} />
            {row.reason && <p>{row.reason}</p>}</td>
          {!confirmed && <td><button type="button" className="secondary" disabled={disabled} onClick={() => setEditing(row.applicationId)}>
            {row.status === 'Conflict' ? 'Resolve' : row.status === 'Unassigned' ? '+ Assign Slot' : 'Edit'}
          </button></td>}
        </tr>)}</tbody></table>
      </div>
    </Panel>}
    <Feedback action={{ error: editRow ? null : rowAction.error, message: edited ? rowAction.message : '' }} />
    {editRow && !confirmed && <AssignmentEditor key={editing} row={editRow} setup={setup} action={rowAction}
      apply={assign} cancel={() => setEditing(null)} />}
    {schedule && <div className="actions">
      <button type="button" className="secondary" disabled={!rows.length} onClick={exportSchedule}>Export schedule CSV</button>
      <button type="button" className="secondary" disabled={disabled} onClick={save}>Save Changes</button>
      <button type="button" disabled={disabled} aria-expanded={confirming} onClick={() => setConfirming(!confirming)}>Approve &amp; Confirm Schedule</button>
    </div>}
    {confirming && <Panel>
      <h2>Confirmation summary</h2>
      <p>{schedule.date}, {duration} minutes each. {rows.length} interviews: {counts.Proposed} proposed, {counts.Conflict} in
        conflict, {counts.Unassigned} unassigned.</p>
      {blockers.length > 0 && <><p><strong>This blocks the confirmation:</strong></p>
        <ul>{blockers.map((text) => <li key={text}>{text}</li>)}</ul></>}
      {edited && <p>Your unsaved changes are saved first.</p>}
      <p>Confirmation locks the schedule, campaign and screening decisions.</p>
      <div className="actions">
        <button type="button" disabled={disabled} onClick={confirm}>Confirm schedule</button>
        {accepting && <button type="button" className="secondary" disabled={disabled} onClick={closeApplications}>Close applications now</button>}
      </div>
    </Panel>}
    <Feedback action={action} />
    {confirmed && <div><ActionLink to="/executive/results">Continue to Final Results</ActionLink></div>}
  </div>;
}

export function Schedule() {
  return <Page title="Interview Scheduling" label="Executive">
    <Remote paths={[API.schedule, API.campaign, API.applications]}>{(data, { campaign, accepting }, { applications }) =>
      <ScheduleEditor data={data} campaign={campaign} accepting={accepting} applications={applications} />}</Remote>
  </Page>;
}
