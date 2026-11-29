import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { API, applicationPath, useSession } from './api';
import { ApplicationFacts } from './applicant';
import { ActionLink, dateLabel, Empty, Feedback, Field, Page, Panel, Remote, Status, useAction } from './ui';
import { downloadCsv, normalize } from '../domain/utils';

function ReviewDetails({ data, update }) {
  const { request } = useSession();
  const [app, setApp] = useState(data.application);
  const [note, setNote] = useState(app.note);
  const action = useAction();
  function submit(event) {
    event.preventDefault();
    if (note.length > 2000) return action.invalid({ note: 'Use at most 2000 characters.' });
    const status = event.nativeEvent.submitter?.value;
    if (!status) return;
    action.run(async () => {
      const { application } = await request(applicationPath(app.id, 'review'), { method: 'PATCH', body: { note, status } });
      setApp(application);
      setNote(application.note);
      update(application);
    }, status === 'shortlisted' ? 'Application shortlisted.' : 'Application rejected.');
  }
  return <>
    <ApplicationFacts app={app} />
    <form onSubmit={submit} noValidate>
      <Field label="Internal note" as="textarea" value={note} maxLength={2000} error={action.fields.note}
        disabled={data.confirmed || action.pending} onChange={(event) => setNote(event.target.value)} />
      <Feedback action={action} />
      <div className="actions">
        <button value="shortlisted" disabled={data.confirmed || action.pending}>Shortlist Candidate</button>
        <button value="rejected" className="secondary" disabled={data.confirmed || action.pending}>Reject</button>
      </div>
    </form>
  </>;
}

const pageSize = 2;
function ReviewList({ data }) {
  const [applications, setApplications] = useState(data.applications);
  const [filters, setFilters] = useState({ search: '', status: '', position: '', sort: 'newest' });
  const [page, setPage] = useState(1);
  const [params] = useSearchParams();
  const id = params.get('application');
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
      {[['Total', applications.length], ['Submitted', counts.submitted], ['Shortlisted', counts.shortlisted], ['Rejected', counts.rejected]]
        .map(([label, count]) => <div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}
    </dl>
    <div className="actions">
      <button className="secondary" disabled={!filtered.length} onClick={exportApplications}>Export CSV</button>
      {counts.shortlisted > 0 && <ActionLink to="/executive/schedule">Continue to Interview Scheduling</ActionLink>}
    </div>
    <div className="detail-grid">
      <Panel>
        <h2>Applications</h2>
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
            <th scope="col">Application</th><th scope="col">Position</th><th scope="col">Received</th><th scope="col">Status</th>
          </tr></thead><tbody>{shown.map((app) => <tr key={app.id}>
            <td><Link to={'?application=' + app.id} aria-current={id === app.id ? 'true' : undefined}>{app.id} · {app.name}</Link></td>
            <td>{app.position}</td><td>{dateLabel(app.submittedAt)}</td><td><Status value={app.status} /></td>
          </tr>)}</tbody></table>
        </div> : <Empty>{applications.length ? 'No applications match these filters.' : 'No applications to review.'}</Empty>}
        {filtered.length > 0 && <div className="actions">
          <button className="secondary" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
          <span>Page {current} of {pages}</span>
          <button className="secondary" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
        </div>}
      </Panel>
      {id && <aside className="panel" aria-labelledby="review-detail">
        <div className="actions">
          <h2 id="review-detail">Review {id}</h2><ActionLink secondary to="/executive/review">Close details</ActionLink>
        </div>
        <Remote paths={[applicationPath(id)]}>{(details) => <ReviewDetails key={id} data={details}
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
