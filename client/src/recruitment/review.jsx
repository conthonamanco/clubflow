import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { API, applicationPath, useSession } from './api';
import { ApplicationFacts } from './applicant';
import { ActionLink, dateLabel, Empty, Feedback, Field, Form, Page, Panel, Remote, Status, useAction } from './ui';
import { downloadCsv, normalize } from '../domain/utils';

function ReviewDetails({ data, update, draft, setDraft }) {
  const { request } = useSession();
  const [app, setApp] = useState(data.application);
  const note = draft ?? app.note;
  const action = useAction();
  function submit(event) {
    event.preventDefault();
    if (note.length > 2000) return action.invalid({ note: 'Use at most 2000 characters.' });
    const status = event.nativeEvent.submitter?.value;
    if (!status) return;
    const body = status === 'note' ? { note } : { note, status };
    action.run(async () => {
      const { application } = await request(applicationPath(app.id, 'review'), { method: 'PATCH', body });
      setApp(application);
      setDraft(undefined);
      update(application);
    }, { note: 'Note saved.', shortlisted: 'Application shortlisted.', rejected: 'Application rejected.' }[status]);
  }
  return <>
    <ApplicationFacts app={app} />
    <Form action={action} onSubmit={submit}>
      <Field label="Internal note" as="textarea" value={note} maxLength={2000} name="note"
        disabled={data.confirmed || action.pending} onChange={(event) => setDraft(event.target.value)} />
      {note !== app.note && <p className="muted" role="status">This note is not saved yet.</p>}
      <Feedback action={action} />
      <div className="actions">
        <button type="submit" value="shortlisted" disabled={data.confirmed || action.pending}>Shortlist Candidate</button>
        <button type="submit" value="rejected" className="secondary" disabled={data.confirmed || action.pending}>Reject</button>
        <button type="submit" value="note" className="secondary" disabled={data.confirmed || action.pending || note === app.note}>Save note</button>
      </div>
    </Form>
  </>;
}

const pageSize = 5;
function ReviewList({ data }) {
  const [applications, setApplications] = useState(data.applications);
  const [filters, setFilters] = useState({ search: '', status: '', position: '', sort: 'newest' });
  const [page, setPage] = useState(1);
  const [params] = useSearchParams();
  const id = params.get('application');
  const [drafts, setDrafts] = useState({});
  const drawerTitle = useRef(null);
  const listTitle = useRef(null);
  const shownId = useRef(id);
  // Opening a drawer moves there (it is below the list on a narrow screen); closing it returns to the list.
  useEffect(() => {
    if (shownId.current === id) return;
    shownId.current = id;
    (id ? drawerTitle : listTitle).current?.focus();
  }, [id]);
  const positions = [...new Set(applications.map((app) => app.position))].sort();
  const counts = Object.fromEntries(['submitted', 'shortlisted', 'rejected'].map((status) => [
    status, applications.filter((app) => app.status === status).length,
  ]));
  const query = normalize(filters.search.trim());
  const filtered = applications.filter((app) =>
    (!filters.position || app.position === filters.position) &&
    (!filters.status || app.status === filters.status) &&
    normalize([app.id, app.name, app.position, app.studentId, app.email].join(' ')).includes(query),
  ).sort((a, b) => {
    if (filters.sort === 'name') return a.name.localeCompare(b.name) || a.id.localeCompare(b.id);
    if (filters.sort === 'oldest') return a.submittedAt.localeCompare(b.submittedAt) || a.id.localeCompare(b.id);
    return b.submittedAt.localeCompare(a.submittedAt) || a.id.localeCompare(b.id);
  });
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  const shown = filtered.slice((current - 1) * pageSize, current * pageSize);
  function filter(key, value) {
    setFilters((previous) => ({ ...previous, [key]: value }));
    setPage(1);
  }
  function exportApplications() {
    downloadCsv('clubflow-applications.csv', [
      ['Application', 'Applicant', 'Position', 'Submitted', 'Status'],
      ...filtered.map((app) => [app.id, app.name, app.position, app.submittedAt, app.status]),
    ]);
  }
  return <div className="stack">
    {data.confirmed && <p className="state">Screening is locked because the schedule is confirmed.</p>}
    <dl className="metrics">
      {[['Applications', applications.length], ['Applicants', new Set(applications.map((app) => app.studentId)).size], ['Submitted', counts.submitted], ['Shortlisted', counts.shortlisted], ['Rejected', counts.rejected]]
        .map(([label, count]) => <div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}
    </dl>
    <div className="actions">
      <button type="button" className="secondary" disabled={!filtered.length} onClick={exportApplications}>Export CSV</button>
      {counts.shortlisted > 0 ? <ActionLink to="/executive/schedule">Continue to Interview Scheduling</ActionLink> :
        <span className="muted">Shortlist an application to continue to scheduling.</span>}
    </div>
    <div className="detail-grid">
      <Panel>
        <h2 ref={listTitle} tabIndex={-1}>Applications</h2>
        <div className="grid">
          <Field label="Search applications" type="search" value={filters.search} onChange={(event) => filter('search', event.target.value)} />
          <Field as="select" label="Screening status" value={filters.status} onChange={(event) => filter('status', event.target.value)}>
            <option value="">All statuses</option><option value="submitted">Submitted</option>
            <option value="shortlisted">Shortlisted</option><option value="rejected">Rejected</option>
          </Field>
          <Field as="select" label="Position" value={filters.position} onChange={(event) => filter('position', event.target.value)}>
            <option value="">All positions</option>{positions.map((position) => <option key={position}>{position}</option>)}
          </Field>
          <Field as="select" label="Sort by" value={filters.sort} onChange={(event) => filter('sort', event.target.value)}>
            <option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="name">Applicant name</option>
          </Field>
        </div>
        {shown.length ? <div className="table-wrap" tabIndex={0} role="region" aria-label="Application review table">
          <table><caption>{filtered.length} matching applications</caption><thead><tr>
            <th scope="col">Application</th><th scope="col">Position</th><th scope="col">Received</th><th scope="col">Status</th><th scope="col">Action</th>
          </tr></thead><tbody>{shown.map((app) => <tr key={app.id}>
            <td><Link to={'?application=' + app.id} aria-current={id === app.id ? 'true' : undefined}>{app.id} · {app.name}</Link></td>
            <td>{app.position}</td><td>{dateLabel(app.submittedAt)}</td><td><Status value={app.status} /></td>
            <td><Link to={'?application=' + app.id} aria-label={'Review ' + app.id}>Review</Link></td>
          </tr>)}</tbody></table>
        </div> : <Empty>{applications.length ? 'No applications match these filters.' : 'No applications to review.'}</Empty>}
        {filtered.length > 0 && <div className="actions">
          <button type="button" className="secondary" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
          <span>Page {current} of {pages}</span>
          <button type="button" className="secondary" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
        </div>}
      </Panel>
      {id && <aside className="panel" aria-labelledby="review-detail">
        <div className="actions">
          <h2 id="review-detail" ref={drawerTitle} tabIndex={-1}>Review {id}</h2><ActionLink secondary to="/executive/review">Close details</ActionLink>
        </div>
        <Remote paths={[applicationPath(id)]}>{(details) => <ReviewDetails key={id} data={details}
          draft={drafts[id]} setDraft={(text) => setDrafts((previous) => ({ ...previous, [id]: text }))}
          update={(updated) => setApplications((previous) => previous.map((app) => app.id === updated.id ? updated : app))}
        />}</Remote>
      </aside>}
    </div>
  </div>;
}

export function Review() {
  return <Page title="Application Review" label="Executive">
    <Remote paths={[API.applications]}>{(data) => <ReviewList data={data} />}</Remote>
  </Page>;
}
