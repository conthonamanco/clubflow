import { useState } from 'react';
import { Link } from 'react-router-dom';
import { API, useSession } from './api';
import { CampaignInfo } from './entry';
import { ActionLink, Choices, choices, dateLabel, Empty, Feedback, Field, Form, ListError, Page, Panel, Remote, Status, useAction, withoutId } from './ui';

const baseFields = [
  ['name', 'Campaign name'], ['club', 'Host club'],
  ['opensAt', 'Application opening', 'datetime-local'], ['closesAt', 'Application closing', 'datetime-local'],
  ['description', 'Description', 'textarea'], ['instructions', 'Application instructions', 'textarea'],
];

function draftFields(form, publish, now) {
  const errors = {};
  for (const [name, , type] of baseFields) {
    if (publish && !form[name].trim()) errors[name] = 'Required.';
    if (form[name].length > (type === 'textarea' ? 4000 : 120)) errors[name] = 'Shorten this field.';
  }
  if (!publish) return errors;
  if (form.opensAt && form.closesAt && form.closesAt <= form.opensAt) errors.closesAt = 'Closing must be after opening.';
  else if (form.closesAt && form.closesAt <= now) errors.closesAt = 'Closing must be later than the current time, ' + dateLabel(now) + '.';
  if (!form.departments.length) errors.departments = 'Add a department.';
  if (!form.positions.length) errors.positions = 'Add a position.';
  form.departments.forEach((department, index) => {
    if (!department.name.trim()) errors['departments.' + index + '.name'] = 'Required.';
  });
  form.positions.forEach((position, index) => {
    const path = 'positions.' + index + '.';
    for (const field of ['title', 'description', 'requirements', 'departmentId']) {
      if (!position[field].trim()) errors[path + field] = 'Required.';
    }
    if (!Number.isInteger(Number(position.quota)) || position.quota < 1 || position.quota > 1000) {
      errors[path + 'quota'] = 'Enter a whole number from 1 to 1000.';
    }
  });
  return errors;
}

function CampaignEditor({ data }) {
  const { request } = useSession();
  const [form, setForm] = useState(data.campaign);
  const [accepting, setAccepting] = useState(data.accepting);
  const [preview, setPreview] = useState(false);
  const [closePrompt, setClosePrompt] = useState(false);
  const action = useAction();
  const locked = data.confirmed;
  const disabled = locked || action.pending;
  const field = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));
  const updateRow = (group, id, key, value) => field(group,
    form[group].map((row) => row.id === id ? { ...row, [key]: value } : row));
  const removeRow = (group, id) => {
    action.clear(group, true);
    setForm((previous) => ({
      ...previous,
      [group]: previous[group].filter((row) => row.id !== id),
      ...(group === 'departments' && {
        positions: previous.positions.map((row) => row.departmentId === id ? { ...row, departmentId: '' } : row),
      }),
    }));
  };
  function add(group) {
    const id = crypto.randomUUID();
    const row = group === 'departments' ? { id, name: '' } : {
      id, departmentId: form.departments[0]?.id ?? '', title: '', quota: '', description: '', requirements: '',
    };
    action.clear(group);
    field(group, [...form[group], row]);
  }
  function save(event) {
    event.preventDefault();
    const publish = event.nativeEvent.submitter?.value === 'publish';
    const errors = draftFields(form, publish, data.now);
    if (Object.keys(errors).length) return action.invalid(errors);
    const body = withoutId({
      ...form,
      positions: form.positions.map((row) => ({ ...row, quota: row.quota === '' || row.quota == null ? null : Number(row.quota) })),
    });
    action.run(async () => {
      const updated = await request(publish ? API.campaign + '/publish' : API.draft, { method: publish ? 'POST' : 'PUT', body });
      setForm(updated.campaign);
      setAccepting(updated.accepting);
      setPreview(false);
    }, publish ? 'Campaign published.' : 'Draft saved.');
  }

  function closeApplications() {
    action.run(async () => {
      const value = await request(API.campaign + '/close', { method: 'POST' });
      field('closesAt', value.campaign.closesAt);
      setAccepting(false);
      setClosePrompt(false);
    }, 'Applications closed.');
  }

  const listProps = (group) => action.fields[group] ?
    { 'aria-describedby': group + '-error', 'data-invalid': true } : {};

  const rowField = (group, row, index, key, label, mode) => <Field
    label={label} as={mode === 'textarea' ? mode : undefined} type={mode === 'number' ? mode : undefined}
    min={mode === 'number' ? 1 : undefined} max={mode === 'number' ? 1000 : undefined}
    maxLength={mode === 'textarea' ? 4000 : mode === 'number' ? undefined : 120}
    value={row[key] ?? ''} disabled={disabled} name={group + '.' + index + '.' + key}
    onChange={(event) => updateRow(group, row.id, key, event.target.value)}
  />;

  return <div className="stack">
    <div className="actions">
      <Status value={locked ? 'Confirmed' : accepting ? 'Applications open' : 'Applications closed'} />
      <Link to="/">View published campaign</Link>
      <ActionLink to="/executive/setup" secondary>Interview setup</ActionLink>
      <ActionLink to="/executive/review" secondary>Applications</ActionLink>
    </div>
    {locked && <p className="state">Campaign editing is locked because the schedule is confirmed.</p>}
    <Form action={action} onSubmit={save} className="stack">
      <Panel>
        <h2>Campaign details</h2>
        <div className="grid">{baseFields.map(([key, label, type]) => <Field key={key}
          label={label} as={type === 'textarea' ? type : undefined} type={type === 'datetime-local' ? type : undefined}
          maxLength={type === 'textarea' ? 4000 : type ? undefined : 120} value={form[key]} disabled={disabled}
          name={key} onChange={(event) => field(key, event.target.value)} />)}</div>
      </Panel>
      <Panel>
        <h2>Departments</h2>
        {!form.departments.length && <Empty>No departments in this draft.</Empty>}
        {form.departments.map((row, index) => <fieldset key={row.id}>
          <legend>Department {index + 1}</legend>{rowField('departments', row, index, 'name', 'Department name')}
          <button type="button" className="secondary" disabled={disabled} onClick={() => removeRow('departments', row.id)}>Remove department</button>
        </fieldset>)}
        <ListError name="departments" id="departments-error" />
        <button type="button" className="secondary" disabled={disabled || form.departments.length >= 30} {...listProps('departments')} onClick={() => add('departments')}>Add department</button>
      </Panel>
      <Panel>
        <h2>Positions</h2>
        {!form.positions.length && <Empty>No positions in this draft.</Empty>}
        {form.positions.map((row, index) => <fieldset key={row.id}>
          <legend>{row.title || 'Position ' + (index + 1)}</legend>
          <div className="grid">
            {rowField('positions', row, index, 'title', 'Position title')}
            <Field as="select" label="Department" value={row.departmentId} disabled={disabled}
              name={'positions.' + index + '.departmentId'}
              onChange={(event) => updateRow('positions', row.id, 'departmentId', event.target.value)}>
              <option value="">Choose a department</option>
              {form.departments.map((item) => <option value={item.id} key={item.id}>{item.name || 'Unnamed department'}</option>)}
            </Field>
            {rowField('positions', row, index, 'quota', 'Quota', 'number')}
            {rowField('positions', row, index, 'description', 'Position description', 'textarea')}
            {rowField('positions', row, index, 'requirements', 'Requirements', 'textarea')}
          </div>
          <button type="button" className="secondary" disabled={disabled} onClick={() => removeRow('positions', row.id)}>Remove position</button>
        </fieldset>)}
        <ListError name="positions" id="positions-error" />
        <button type="button" className="secondary" disabled={disabled || form.positions.length >= 50} {...listProps('positions')} onClick={() => add('positions')}>Add position</button>
      </Panel>
      <Feedback action={action} />
      <div className="actions">
        <button type="submit" className="secondary" value="draft" disabled={disabled}>Save as Draft</button>
        <button type="button" className="secondary" aria-expanded={preview} onClick={() => setPreview(!preview)}>{preview ? 'Hide preview' : 'Preview Campaign'}</button>
        <button type="submit" value="publish" disabled={disabled}>Publish Campaign</button>
        {accepting && !locked && <button type="button" className="secondary" aria-expanded={closePrompt} disabled={action.pending}
          onClick={() => setClosePrompt(!closePrompt)}>Close applications</button>}
      </div>
    </Form>
    {closePrompt && <Panel><p>Closing ends new applications for all positions.</p>
      <button type="button" disabled={action.pending} onClick={closeApplications}>Confirm closing</button>
    </Panel>}
    {preview && <CampaignInfo campaign={form} preview />}
  </div>;
}

export function CampaignSetup() {
  return <Page title="Create Recruitment Campaign" label="Executive">
    <Remote paths={[API.draft]}>{(data) => <CampaignEditor data={data} />}</Remote>
  </Page>;
}

function InterviewEditor({ initial, campaign, confirmed }) {
  const { request } = useSession();
  const [setup, setSetup] = useState(initial);
  const [slotsText, setSlotsText] = useState(initial.slots.join(', '));
  const action = useAction();
  const slots = slotsText.split(/[\s,]+/).filter(Boolean);
  const validSlots = [...new Set(slots.filter((slot) => /^([01]\d|2[0-3]):[0-5]\d$/.test(slot)))];
  const disabled = confirmed || action.pending;
  const positionChoices = campaign.positions.map((position) => ({ value: position.id, label: position.title }));
  const roomChoices = setup.rooms.map((room) => ({ value: room.id, label: room.name }));
  const selectedRooms = setup.rooms.filter((room) => room.selected).map((room) => room.id);
  function updateInterviewer(id, field, value) {
    setSetup((previous) => ({
      ...previous,
      interviewers: previous.interviewers.map((person) => person.id === id ? { ...person, [field]: value } : person),
    }));
  }
  function submit(event) {
    event.preventDefault();
    const errors = {};
    if (!slots.length || validSlots.length !== slots.length || slots.length > 96) errors.slots = 'Enter 1–96 distinct times in HH:mm format.';
    if (!selectedRooms.length) errors.roomIds = 'Select at least one room.';
    if (Object.keys(errors).length) return action.invalid(errors);
    action.run(async () => {
      const data = await request(API.setup, { method: 'PUT', body: {
        duration: setup.duration, slots: validSlots, roomIds: selectedRooms,
        interviewers: setup.interviewers.map(({ id, positionIds, slots }) => ({
          id, positionIds: positionIds.filter((position) => campaign.positions.some((item) => item.id === position)),
          slots: slots.filter((slot) => validSlots.includes(slot)),
        })),
      } });
      setSetup(data.setup);
      setSlotsText(data.setup.slots.join(', '));
    }, 'Interview setup saved.');
  }
  return <Form action={action} onSubmit={submit} className="stack">
    {confirmed && <p className="state">Interview setup is read-only because the schedule is confirmed.</p>}
    <Panel>
      <h2>Club availability</h2>
      <div className="grid">
        <Field as="select" label="Slot duration" disabled={disabled} value={setup.duration}
          name="duration" onChange={(event) => setSetup({ ...setup, duration: Number(event.target.value) })}>
          {[15, 20, 30].map((item) => <option value={item} key={item}>{item} minutes</option>)}
        </Field>
        <Field label="Club slots (HH:mm, comma-separated)" disabled={disabled} value={slotsText}
          name="slots" onChange={(event) => setSlotsText(event.target.value)} />
      </div>
      <Choices legend="Interview rooms" items={roomChoices} selected={selectedRooms} disabled={disabled}
        name="roomIds" change={(ids) => setSetup({
          ...setup, rooms: setup.rooms.map((room) => ({ ...room, selected: ids.includes(room.id) })),
        })} />
    </Panel>
    <Panel>
      <h2>Interviewer assignments</h2>
      {!setup.interviewers.length && <Empty>No interviewers are available.</Empty>}
      {setup.interviewers.map((person, index) => <div key={person.id} className="position">
        <h3>{person.name}</h3>
        <Choices legend={person.name + ' — positions'} items={positionChoices} selected={person.positionIds}
          disabled={disabled} name={'interviewers.' + index + '.positionIds'}
          change={(value) => updateInterviewer(person.id, 'positionIds', value)} />
        <Choices legend={person.name + ' — available slots'} items={choices(validSlots)} selected={person.slots}
          disabled={disabled} name={'interviewers.' + index + '.slots'}
          change={(value) => updateInterviewer(person.id, 'slots', value)} />
      </div>)}
    </Panel>
    <Feedback action={action} />
    <div className="actions">
      <button type="submit" disabled={disabled || !setup.rooms.length}>Save interview setup</button>
      <ActionLink to="/executive/review" secondary>Application review</ActionLink>
    </div>
  </Form>;
}

export function InterviewSetup() {
  return <Page title="Interview setup" label="Executive">
    <Remote paths={[API.setup, API.campaign]}>{({ setup, confirmed }, { campaign }) =>
      <InterviewEditor initial={setup} confirmed={confirmed} campaign={campaign} />}</Remote>
  </Page>;
}
