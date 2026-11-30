import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { API, applicationPath, useSession } from './api';
import { ApplicationFacts, InterviewFacts } from './applicant';
import { ActionLink, Empty, Feedback, Field, Form, Page, Panel, Remote, Status, useAction } from './ui';

export function AssignedInterviews() {
  return <Page title="Assigned interviews" label="Interviewer">
    <Remote paths={[API.applications]}>{({ applications, confirmed }) => applications.length ? <div className="cards">
      {applications.map((app) => <section key={app.id} className="panel">
        <h2>{app.name} · {app.position}</h2>
        <p><InterviewFacts interview={app.interview} /></p>
        <p>{app.assessment ? 'Assessment submitted' : 'Assessment pending'}</p>
        <ActionLink to={'/interviewer/interviews/' + app.id}>Open interview · {app.id}</ActionLink>
      </section>)}
    </div> : <Empty>{confirmed ? 'No interviews are assigned to you.' : 'Assignments will appear after the schedule is confirmed.'}</Empty>}</Remote>
  </Page>;
}

function Assessment({ app, complete }) {
  const { request } = useSession();
  const [saved, setSaved] = useState(app.assessment);
  const [rating, setRating] = useState('');
  const [feedback, setFeedback] = useState('');
  const action = useAction();
  function submit(event) {
    event.preventDefault();
    const errors = {};
    if (!rating) errors.rating = 'Choose a rating from 1 to 5.';
    if (!feedback.trim() || feedback.length > 2000) errors.feedback = 'Enter feedback of up to 2000 characters.';
    if (Object.keys(errors).length) return action.invalid(errors);
    action.run(async () => {
      const data = await request(applicationPath(app.id, 'assessment'), {
        method: 'POST', body: { rating: Number(rating), feedback },
      });
      setSaved(data.assessment);
    }, 'Assessment submitted.');
  }
  return <Panel>
    <h2>Assessment</h2>
    {saved ? <><p><strong>Rating</strong> {saved.rating} / 5</p><p>{saved.feedback}</p></> :
      !complete ? <p className="state">Assessments open once the executive records the interview round as complete.</p> :
      <Form action={action} onSubmit={submit}>
        <Field as="select" label="Interview rating" value={rating} name="rating"
          onChange={(event) => setRating(event.target.value)}>
          <option value="">Choose a rating</option>{[1, 2, 3, 4, 5].map((number) => <option key={number}>{number}</option>)}
        </Field>
        <Field as="textarea" label="Assessment feedback" value={feedback} maxLength={2000} name="feedback"
          onChange={(event) => setFeedback(event.target.value)} />
        <button type="submit" disabled={action.pending}>Submit assessment</button>
      </Form>}
    <Feedback action={action} />
  </Panel>;
}

export function InterviewDetail() {
  const { id } = useParams();
  return <Page title={'Assigned interview ' + id} label="Interviewer">
    <div className="stack">
      <div><ActionLink secondary to="/interviewer/interviews">Assigned interviews</ActionLink></div>
      <Remote paths={[applicationPath(id)]}>{({ application, interviewsComplete }) => <>
        <Panel>
          <h2>{application.position}</h2>
          <p><InterviewFacts interview={application.interview} /></p>
          <ApplicationFacts app={application} />
        </Panel>
        <Assessment key={id} app={application} complete={interviewsComplete} />
      </>}</Remote>
    </div>
  </Page>;
}

function Decision({ app }) {
  const { request } = useSession();
  const action = useAction();
  const [decision, setDecision] = useState(app.decision ?? '');
  const [saved, setSaved] = useState(app.decision);
  const [published, setPublished] = useState(app.result);
  function save(event) {
    event.preventDefault();
    if (!decision) return action.invalid({ decision: 'Choose Pass or Fail.' });
    action.run(async () => {
      const data = await request(applicationPath(app.id, 'decision'), { method: 'PUT', body: { decision } });
      setSaved(data.decision);
      setDecision(data.decision);
    }, 'Decision saved.');
  }
  function publish() {
    action.run(async () => {
      const data = await request(applicationPath(app.id, 'result'), { method: 'POST' });
      setPublished(data.result);
    }, 'Result published. The applicant has been notified.');
  }
  return <section className="panel">
    <h2>{app.id} · {app.position}</h2>
    <p>{app.name}</p>
    {!app.assessment ? <p className="state">Waiting for the assigned interviewer's assessment.</p> : <>
      <p><strong>Rating</strong> {app.assessment.rating} / 5</p>
      <p>{app.assessment.feedback}</p>
      {published ? <p>Published <Status value={published} /></p> : <Form action={action} onSubmit={save}>
        <Field as="select" label={'Decision for ' + app.id} value={decision} disabled={action.pending}
          name="decision" onChange={(event) => setDecision(event.target.value)}>
          <option value="">Choose Pass or Fail</option><option>Pass</option><option>Fail</option>
        </Field>
        <div className="actions">
          <button type="submit" className="secondary" disabled={action.pending}>Save decision</button>
          <button type="button" disabled={action.pending || !saved || decision !== saved} onClick={publish}>Publish result</button>
        </div>
      </Form>}
    </>}
    <Feedback action={action} />
  </section>;
}

function FinalResults({ data }) {
  const { request } = useSession();
  const action = useAction();
  const [complete, setComplete] = useState(data.interviewsComplete);
  const interviewed = data.applications.filter((app) => app.interview);
  function finish() {
    action.run(async () => {
      const result = await request(API.schedule + '/complete', { method: 'POST' });
      setComplete(result.completed);
    }, 'Interview round marked complete.');
  }
  if (!data.confirmed) return <Empty>Confirm the schedule before managing final results. <Link to="/executive/schedule">Interview scheduling</Link></Empty>;
  return <div className="stack">
    <Panel>
      <h2>Interview round</h2>
      {complete ? <Status value="Interviews complete" /> : <>
        <p>Mark the round complete after all scheduled interviews have taken place.</p>
        <button type="button" disabled={action.pending} onClick={finish}>Mark interviews complete</button>
      </>}
      <Feedback action={action} />
    </Panel>
    {interviewed.length ? <div className="cards">{interviewed.map((app) => <Decision key={app.id} app={app} />)}</div> :
      <Empty>No confirmed interviews to evaluate.</Empty>}
  </div>;
}

export function Results() {
  return <Page title="Final Results" label="Executive">
    <Remote paths={[API.applications]}>{(data) => <FinalResults data={data} />}</Remote>
  </Page>;
}
