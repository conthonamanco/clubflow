import { useEffect, useId, useRef, useState } from 'react';
import { useSession, applicationPath } from './api';
import { Link } from 'react-router-dom';

export function Remote({ paths, children, fallbackTitle }) {
  const { request } = useSession();
  const key = paths.join(' ');
  const [version, setVersion] = useState(0);
  const [state, setState] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    Promise.all(key.split(' ').map((path) => request(path, { signal: controller.signal }))).then(
      (values) => { if (!controller.signal.aborted) setState({ key, version, values }); },
      (error) => { if (!controller.signal.aborted) setState({ key, version, error }); },
    );
    return () => controller.abort();
  }, [key, request, version]);
  if (state?.key !== key || state.version !== version) return <>
    {fallbackTitle && <Page title={fallbackTitle} />}<p className="state" role="status">Loading…</p>
  </>;
  if (state.error) return <>
    {fallbackTitle && <Page title={fallbackTitle} />}
    <div className="state error" role="alert">
      <p>{state.error.message}</p><button onClick={() => setVersion((value) => value + 1)}>Retry</button>
    </div>
  </>;
  return children(...state.values);
}

export function useAction() {
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState('');
  async function run(operation, success = '') {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setMessage('');
    setError(null);
    try {
      const value = await operation();
      setMessage(success);
      return value;
    } catch (problem) {
      setError(problem);
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  function invalid(fields) {
    setMessage('');
    setError({ message: 'Check the highlighted fields.', fields });
  }
  return { run, invalid, pending, error, message, fields: error?.fields ?? {} };
}

export function Feedback({ action }) {
  return <>
    {action.error && <p className="error state" role="alert">
      {action.error.message}
      {action.error.details?.applicationIds?.length > 0 && ' Applications: ' + action.error.details.applicationIds.join(', ')}
    </p>}
    {action.message && <p className="state success" role="status">{action.message}</p>}
  </>;
}

export function Field({ label, error, as: Control = 'input', children, ...props }) {
  const id = useId();
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    <Control {...props} id={id} aria-invalid={error ? true : undefined} aria-describedby={error ? id + '-error' : undefined}>
      {children}
    </Control>
    {error && <span id={id + '-error'} className="field-error">{error}</span>}
  </div>;
}

export function Choices({ legend, items, selected, change, error, disabled }) {
  const id = useId();
  return <fieldset disabled={disabled} aria-describedby={error ? id + '-error' : undefined}>
    <legend>{legend}</legend>
    {items.length ? <div className="choices">{items.map(({ value, label }) => <label key={value}>
      <input type="checkbox" checked={selected.includes(value)} onChange={(event) => change(
        event.target.checked ? [...selected, value] : selected.filter((entry) => entry !== value),
      )} />
      {label}
    </label>)}</div> : <p className="muted">No options available.</p>}
    {error && <span id={id + '-error'} className="field-error">{error}</span>}
  </fieldset>;
}

export const choices = (items) => items.map((value) => ({ value, label: value }));
export const dateLabel = (value) => value?.replace('T', ' at ');
export const statusLabels = { submitted: 'Submitted', shortlisted: 'Shortlisted', rejected: 'Rejected' };
export function Status({ value }) {
  return <span className="badge" data-status={value}>{statusLabels[value] ?? value}</span>;
}

export function Page({ title, label, children }) {
  useEffect(() => { document.title = title + ' · ClubFlow'; }, [title]);
  return <>
    <div className="page-head">
      {label && <p className="page-label">{label}</p>}
      <h1 id="page-heading">{title}</h1>
    </div>
    {children}
  </>;
}

export function Panel({ children, className = '' }) {
  return <div className={'panel ' + className}>{children}</div>;
}

export function Empty({ children }) {
  return <p className="state muted">{children}</p>;
}

export function ActionLink({ to, children, secondary = false }) {
  return <Link className={secondary ? 'button secondary' : 'button'} to={to}>{children}</Link>;
}

export function CvButton({ application }) {
  const { request } = useSession();
  const action = useAction();
  const [preview, setPreview] = useState('');
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  function open(download) {
    action.run(async () => {
      const blob = await request(applicationPath(application.id, 'cv'), { file: true });
      const href = URL.createObjectURL(blob);
      if (!download) {
        setPreview(href);
        return;
      }
      const anchor = document.createElement('a');
      anchor.href = href;
      anchor.download = application.cvName;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
    });
  }
  return <>
    <div className="actions">
      <button type="button" className="secondary" disabled={action.pending} aria-expanded={Boolean(preview)}
        onClick={() => preview ? setPreview('') : open(false)}>{preview ? 'Hide CV preview' : 'View CV'}</button>
      <button type="button" className="secondary" disabled={action.pending} onClick={() => open(true)}>Download CV</button>
    </div>
    {action.pending && <p className="state" role="status">Loading CV…</p>}
    {preview && <iframe className="cv-preview" title="CV preview" src={preview} />}
    <Feedback action={action} />
  </>;
}

export const validEmail = (email) => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
export const withoutId = ({ id, ...body }) => body;

