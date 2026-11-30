import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { API, useSession } from './api';
import { ActionLink, dateLabel, Empty, Feedback, Field, Form, Page, Panel, Remote, Status, useAction, validEmail } from './ui';

export const homes = { executive: '/executive', applicant: '/applicant', interviewer: '/interviewer' };
export const roleNames = { executive: 'Executive', applicant: 'Applicant', interviewer: 'Interviewer' };

export function CampaignInfo({ campaign, accepting, preview = false }) {
  return <>
    <Panel className="campaign-overview">
      <div className="actions"><p className="page-label">{campaign.club}</p>
        {!preview && <Status value={accepting ? 'Applications open' : 'Applications closed'} />}
      </div>
      {preview && <h2>{campaign.name || 'Untitled campaign'}</h2>}
      <p>{campaign.description || 'No description.'}</p>
      <dl className="facts">
        <div><dt>Opens</dt><dd>{dateLabel(campaign.opensAt) || '—'}</dd></div>
        <div><dt>Closes</dt><dd>{dateLabel(campaign.closesAt) || '—'}</dd></div>
      </dl>
      <h2>Application instructions</h2><p>{campaign.instructions || 'No instructions.'}</p>
    </Panel>
    <h2>Open positions</h2>
    {!campaign.positions.length && <Empty>No positions are available.</Empty>}
    <div className="cards">
      {campaign.departments.map((department) => {
        const positions = campaign.positions.filter((position) => position.departmentId === department.id);
        return <section className="panel" key={department.id}>
          <h3>{department.name || 'Unnamed department'}</h3>
          {!positions.length && <p className="muted">No positions in this department.</p>}
          {positions.map((position) => <div className="position" key={position.id}>
            <h4>{position.title || 'Untitled position'}</h4>
            <p className="muted">{position.quota ?? '—'} openings</p>
            <p>{position.description}</p>
            <p><strong>Requirements</strong><br />{position.requirements || '—'}</p>
            {!preview && <ActionLink to={'/apply/' + position.id}>{accepting ? 'Apply' : 'View application form'}</ActionLink>}
          </div>)}
        </section>;
      })}
    </div>
  </>;
}

export function PublicCampaign() {
  return <Remote paths={[API.campaign]} fallbackTitle="Club recruitment">{({ campaign, accepting }) => <>
    <Page title={campaign.name} label="Club recruitment" />
    <CampaignInfo campaign={campaign} accepting={accepting} />
  </>}</Remote>;
}

export function Login() {
  const { user, notice, signIn } = useSession();
  const location = useLocation();
  const navigate = useNavigate();
  const action = useAction();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const returnTo = location.state?.returnTo;
  if (user) return <Navigate to={returnTo || homes[user.role]} replace />;
  function submit(event) {
    event.preventDefault();
    const fields = {};
    if (!validEmail(email.trim())) fields.email = 'Enter a valid email.';
    if (!password) fields.password = 'Enter your password.';
    else if (password.length > 128) fields.password = 'Use at most 128 characters.';
    if (Object.keys(fields).length) return action.invalid(fields);
    action.run(async () => {
      const signedIn = await signIn({ email: email.trim(), password });
      navigate(returnTo || homes[signedIn.role], { replace: true });
    });
  }
  return <Page title="Sign in to ClubFlow" label="Account">
    <Panel className="narrow">
      {notice && <p className="state" role="status">{notice}</p>}
      <Form action={action} onSubmit={submit}>
        <Field label="Email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} name="email" />
        <Field label="Password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} name="password" />
        <Feedback action={action} />
        <button type="submit" disabled={action.pending}>{action.pending ? 'Signing in…' : 'Sign in'}</button>
      </Form>
    </Panel>
  </Page>;
}

export const roleLinks = {
  executive: [
    ['/executive/campaign', 'Campaign setup', 'Edit, preview and publish the recruitment campaign.'],
    ['/executive/setup', 'Interview setup', 'Set availability, interviewer coverage and rooms.'],
    ['/executive/review', 'Application review', 'Screen submissions and manage the shortlist.'],
    ['/executive/schedule', 'Interview scheduling', 'Generate, edit and confirm the interview draft.'],
    ['/executive/results', 'Final results', 'Review interview assessments and publish decisions.'],
  ],
  applicant: [
    ['/', 'Public campaign', 'Browse the campaign and apply for a position.'],
    ['/applicant/applications', 'My applications', 'Track screening outcomes, interviews and results.'],
    ['/applicant/notifications', 'Notifications', 'Read updates on published decisions.'],
  ],
  interviewer: [
    ['/interviewer/interviews', 'Assigned interviews', 'Open your schedule, CVs and assessments.'],
  ],
};

export function Home({ role }) {
  const { user } = useSession();
  return <Page title={roleNames[role] + ' home'} label={user.name}>
    <div className="cards">
      {roleLinks[role].map(([path, title, description]) => <section className="panel" key={path}>
        <h2><Link to={path}>{title}</Link></h2><p>{description}</p>
      </section>)}
    </div>
  </Page>;
}
