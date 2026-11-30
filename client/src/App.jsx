import { Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { useSession } from './recruitment/api';
import { Home, homes, Login, PublicCampaign, roleLinks, roleNames } from './recruitment/entry';
import { CampaignSetup, InterviewSetup } from './recruitment/setup';
import { Apply, MyApplication, MyApplications, Notifications } from './recruitment/applicant';
import { Review } from './recruitment/review';
import { Schedule } from './recruitment/schedule';
import { AssignedInterviews, InterviewDetail, Results } from './recruitment/results';
import { ActionLink, Page } from './recruitment/ui';

function Layout() {
  const { user, signOut } = useSession();
  const location = useLocation();
  const navigate = useNavigate();
  const leaving = location.state?.signOut;
  // Leave the protected screen first, so its guard cannot store it as the place to return to.
  useEffect(() => {
    if (!leaving) return;
    signOut();
    navigate('/', { replace: true });
  }, [leaving, signOut, navigate]);
  const main = useRef(null);
  const initial = useRef(true);
  useEffect(() => {
    if (!initial.current) main.current.focus();
    initial.current = false;
  }, [location.pathname]);
  return <>
    <button type="button" className="skip" onClick={() => main.current.focus()}>Skip to content</button>
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/"><span aria-hidden="true" className="brand-symbol">CF</span>ClubFlow</Link>
        <div className="actions">
          {user ? <>
            <Link to={homes[user.role]} className="home-link">{roleNames[user.role]} home</Link>
            <button type="button" className="secondary" onClick={() => navigate('/', { state: { signOut: true } })}>Sign out</button>
          </> : <ActionLink to="/login" secondary>Sign in</ActionLink>}
        </div>
      </div>
    </header>
    <div className="workspace">
      {user && <aside className="sidebar">
        <nav aria-label={roleNames[user.role] + ' workspace'}>
          <p className="page-label">{roleNames[user.role]}</p>
          {roleLinks[user.role].map(([path, name]) => <NavLink key={path} to={path} end>{name}</NavLink>)}
        </nav>
      </aside>}
      <main ref={main} tabIndex={-1} id="main-content"><Outlet /></main>
    </div>
  </>;
}

function Protected({ role }) {
  const { user } = useSession();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ returnTo: location.pathname + location.search }} />;
  if (role !== user.role) return <Page title="Access denied"><ActionLink to={homes[user.role]}>Go to your home</ActionLink></Page>;
  return <Outlet />;
}

function NotFound() {
  return <Page title="Page not found">
    <p>There is no screen at this address.</p>
    <ActionLink to="/">View campaign</ActionLink>
  </Page>;
}

export default function App() {
  return <Routes>
    <Route element={<Layout />}>
      <Route index element={<PublicCampaign />} />
      <Route path="login" element={<Login />} />
      <Route element={<Protected role="executive" />}>
        <Route path="executive" element={<Home role="executive" />} />
        <Route path="executive/campaign" element={<CampaignSetup />} />
        <Route path="executive/setup" element={<InterviewSetup />} />
        <Route path="executive/review" element={<Review />} />
        <Route path="executive/schedule" element={<Schedule />} />
        <Route path="executive/results" element={<Results />} />
      </Route>
      <Route element={<Protected role="applicant" />}>
        <Route path="applicant" element={<Home role="applicant" />} />
        <Route path="apply/:positionId" element={<Apply />} />
        <Route path="applicant/applications" element={<MyApplications />} />
        <Route path="applicant/applications/:id" element={<MyApplication />} />
        <Route path="applicant/notifications" element={<Notifications />} />
      </Route>
      <Route element={<Protected role="interviewer" />}>
        <Route path="interviewer" element={<Home role="interviewer" />} />
        <Route path="interviewer/interviews" element={<AssignedInterviews />} />
        <Route path="interviewer/interviews/:id" element={<InterviewDetail />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>;
}
