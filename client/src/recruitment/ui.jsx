import { createContext, useContext, useEffect, useId, useRef, useState } from 'react';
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
      <p>{state.error.message}</p><button type="button" onClick={() => setVersion((value) => value + 1)}>Retry</button>
    </div>
  </>;
  return children(...state.values);
}

export function useAction() {
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState('');
  const [failures, setFailures] = useState(0);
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
      if (Object.keys(problem.fields ?? {}).length) setFailures((count) => count + 1);
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  function invalid(fields) {
    setMessage('');
    setError({ message: 'Check the highlighted fields.', fields });
    setFailures((count) => count + 1);
  }
  // Drop the message of a field the user is correcting; `deep` also drops the rows below it.
  function clear(name, deep = false) {
    setError((previous) => {
      const entries = Object.entries(previous?.fields ?? {});
      const rest = entries.filter(([key]) => key !== name && !(deep && key.startsWith(name + '.')));
      if (rest.length === entries.length) return previous;
      return rest.length ? { message: previous.message, details: previous.details, fields: Object.fromEntries(rest) } : null;
    });
  }
  return { run, invalid, clear, failures, pending, error, message, fields: error?.fields ?? {} };
}

const FormContext = createContext(null);

// A form whose named fields show the messages of `action` and whose first wrong field gets the focus.
export function Form({ action, children, ...props }) {
  const form = useRef(null);
  useEffect(() => {
    if (action.failures) form.current.querySelector('[aria-invalid="true"], [data-invalid]')?.focus();
  }, [action.failures]);
  return <FormContext.Provider value={action}>
    <form ref={form} noValidate {...props}>{children}</form>
  </FormContext.Provider>;
}

// The message of a whole list, read with the button that adds to it.
export function ListError({ name, id }) {
  const error = useContext(FormContext).fields[name];
  return error ? <p className="field-error" id={id}>{error}</p> : null;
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

export function Field({ label, name, as: Control = 'input', children, onChange, ...props }) {
  const id = useId();
  const form = useContext(FormContext);
  const error = name && form?.fields[name];
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    <Control {...props} id={id} name={name} onChange={(event) => { if (name) form?.clear(name); onChange?.(event); }}
      aria-invalid={error ? true : undefined} aria-describedby={error ? id + '-error' : undefined}>
      {children}
    </Control>
    {error && <span id={id + '-error'} className="field-error">{error}</span>}
  </div>;
}

export function Choices({ legend, items, selected, change, name, disabled }) {
  const id = useId();
  const form = useContext(FormContext);
  const error = form?.fields[name];
  function choose(values) {
    form?.clear(name);
    change(values);
  }
  return <fieldset disabled={disabled} aria-describedby={error ? id + '-error' : undefined}>
    <legend>{legend}</legend>
    {items.length ? <div className="choices">{items.map(({ value, label }) => <label key={value}>
      <input type="checkbox" name={name} checked={selected.includes(value)} aria-invalid={error ? true : undefined}
        aria-describedby={error ? id + '-error' : undefined} onChange={(event) => choose(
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

