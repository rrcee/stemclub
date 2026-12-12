import { createContext, useContext, useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { defaults, emptyContent, schemas } from './collections.js';
import './editor.css';

const Context = createContext(null);
const endpoint = '/api/editor';
const getJSON = async (url, options) => {
  const res = await fetch(url, { cache: 'no-store', ...options });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || 'Content service unavailable.');
    error.status = res.status;
    throw error;
  }
  return data;
};
export const editorRequest = data => getJSON(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
export const useContent = () => useContext(Context);
export const useCollection = name => {
  const { content } = useContent();
  return content.collections[name] ?? defaults[name];
};

export async function uploadPhoto(file) {
  if (!file || !/^image\/(jpeg|png|webp|gif|avif|bmp)$/i.test(file.type) || file.size > 25_000_000) throw new Error('Choose a JPG, PNG, WebP or other supported image under 25 MB.');
  const bitmap = await createImageBitmap(file);
  const ratio = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
  canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const image = canvas.toDataURL('image/jpeg', .82);
  return (await editorRequest({ action: 'upload', image })).url;
}

export function ContentProvider({ children, editor = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [published, setPublished] = useState(emptyContent);
  const [draft, setDraft] = useState(emptyContent);
  const [loaded, setLoaded] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [pinVerified, setPinVerified] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(!editor);
  const [loadError, setLoadError] = useState('');
  const [panel, setPanel] = useState(null);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(published);

  const reload = async () => {
    try {
      const next = await getJSON(endpoint);
      if (!next || !Number.isInteger(next.revision) || !next.text || !next.images || !next.collections) throw new Error('Invalid content response.');
      setPublished(next); setDraft(next); setLoaded(true); setLoadError('');
      return true;
    } catch (e) { setLoadError(e.message); return false; }
  };
  useEffect(() => {
    reload();
    if (editor) {
      getJSON(endpoint + '?session=1').then(result => {
        setAuthenticated(result.authenticated);
        setPinVerified(result.pinVerified === true);
        if (!result.configured) setMessage('Editor setup is incomplete on this host.');
      }).catch(() => setMessage('Editor service unavailable.')).finally(() => setSessionChecked(true));
    }
  }, [editor]);
  useEffect(() => {
    if (!editor || !dirty) return;
    const warn = e => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [editor, dirty]);
  useEffect(() => {
    if (!editor) return;
    const meta = document.createElement('meta'); meta.name = 'robots'; meta.content = 'noindex,nofollow'; document.head.appendChild(meta);
    return () => meta.remove();
  }, [editor]);

  const editing = editor && authenticated && loaded && !preview;
  const content = editor && authenticated ? draft : published;
  const put = (group, slot, value) => setDraft(previous => {
    const next = { ...previous[group] };
    if (value === undefined) delete next[slot]; else next[slot] = value;
    return { ...previous, [group]: next };
  });
  const publish = async () => {
    setSaving(true); setMessage('');
    try {
      const result = await editorRequest({ action: 'publish', revision: published.revision, draft });
      setPublished(result); setDraft(result); setMessage('Published! Visitors will see the updated content.');
    } catch (e) { setMessage(e.message); }
    finally { setSaving(false); }
  };
  const exit = async () => {
    if (dirty && !window.confirm('Discard unpublished changes and sign out?')) return;
    try { await editorRequest({ action: 'logout' }); }
    catch (e) { setMessage(e.message); return; }
    setDraft(published);
    setAuthenticated(false);
    window.location.assign('/');
  };
  const value = { content, editing, editor, put, setPanel, loaded, authenticated };
  if (editor && (!sessionChecked || !authenticated || !loaded)) {
    return <Login checked={sessionChecked} authenticated={authenticated} pinVerified={pinVerified} onPinChange={setPinVerified} message={message || loadError} reload={reload} onLogin={() => { setAuthenticated(true); setPinVerified(false); setMessage(''); if (!loaded) reload(); }} />;
  }
  return <Context.Provider value={value}>
    {children}
    {editor && <div className="cms-toolbar" aria-label="Website editor">
      <div><strong>STEM Club editor</strong><small>{dirty ? 'Unpublished changes' : 'All changes published'}</small></div>
      <select aria-label="Go to page" value={['/','/about','/projects','/magazine','/achievements','/events','/join'].includes(location.pathname) ? location.pathname : ''} onChange={e => navigate(e.target.value)}>
        {![ '/','/about','/projects','/magazine','/achievements','/events','/join'].includes(location.pathname) && <option value="">Current page</option>}
        {Object.entries({'/':'Home','/about':'About','/projects':'Projects','/magazine':'Magazine','/achievements':'Achievements','/events':'Recent events','/join':'Selection'}).map(([path,label]) => <option key={path} value={path}>{label}</option>)}
      </select>
      <button onClick={() => setPreview(p => !p)}>{preview ? 'Resume editing' : 'Preview'}</button>
      <select aria-label="Manage content" value="" onChange={e => { if (e.target.value) { setPreview(false); setPanel({ kind: 'collection', name: e.target.value }); } }}>
        <option value="">Manage content…</option>
        {Object.entries(schemas).map(([name, schema]) => <option key={name} value={name}>{schema.label}</option>)}
      </select>
      <button disabled={!dirty || saving} onClick={() => { if (window.confirm('Discard your unpublished changes?')) { setDraft(published); setMessage('Draft discarded.'); } }}>Discard</button>
      <button disabled={saving} onClick={async () => { if (!dirty || window.confirm('Discard your draft and reload the latest published version?')) { if (await reload()) setMessage('Latest published version loaded.'); } }}>Reload</button>
      <button className="cms-primary" disabled={!dirty || saving} onClick={publish}>{saving ? 'Publishing…' : 'Publish changes'}</button>
      <button disabled={saving} onClick={exit}>Sign out</button>
      {message && <div className="cms-message" role="status">{message}</div>}
      {loadError && <div className="cms-message" role="alert">{loadError}</div>}
    </div>}
    {editor && panel && <EditorModal key={JSON.stringify(panel)} panel={panel} onClose={() => setPanel(null)} />}
  </Context.Provider>;
}

function Login({ checked, authenticated, pinVerified, onPinChange, message, reload, onLogin }) {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const login = async e => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const result = await editorRequest({ action: pinVerified ? 'login' : 'verify_pin', passcode });
      setPasscode('');
      if (pinVerified) {
        if (!result.authenticated) throw new Error('Editor sign-in was not completed.');
        onLogin();
      } else {
        if (!result.pinVerified || result.authenticated) throw new Error('PIN verification is unavailable.');
        onPinChange(true);
      }
    } catch (err) {
      if (err.status === 428) { onPinChange(false); setPasscode(''); }
      setError(err.message);
    } finally { setBusy(false); }
  };
  const restart = async () => {
    setBusy(true);
    try { await editorRequest({ action: 'logout' }); onPinChange(false); setPasscode(''); setError(''); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  return <main className="cms-login"><form className="cms-window" onSubmit={login}>
    <img src="/assets/stem-club-logo.png" alt="STEM Club" width="72" height="72" />
    <h1>STEM Club editors</h1><p>Private access for authorised club editors.</p>
    {!checked ? <p>Checking session…</p> : authenticated ? <><p>Loading published content…</p><button type="button" onClick={reload}>Retry</button></> : <>
      <p><strong>Step {pinVerified ? '2' : '1'} of 2</strong> — {pinVerified ? 'Enter the secret editor password.' : 'Enter the four-digit private PIN.'}</p>
      <label>{pinVerified ? 'Editor password' : 'Editor PIN'}
        <input key={pinVerified ? 'password' : 'pin'} type="password" autoComplete={pinVerified ? 'current-password' : 'off'} inputMode={pinVerified ? 'text' : 'numeric'} pattern={pinVerified ? undefined : '[0-9]{4}'} maxLength={pinVerified ? 256 : 4} value={passcode} onChange={e => setPasscode(pinVerified ? e.target.value : e.target.value.replace(/[^0-9]/g, '').slice(0, 4))} required autoFocus />
      </label>
      <div className="cms-actions">
        <button className="cms-primary" type="submit" disabled={busy}>{busy ? 'Verifying…' : pinVerified ? 'Sign in' : 'Continue'}</button>
        {pinVerified && <button type="button" disabled={busy} onClick={restart}>Start over</button>}
      </div>
    </>}
    {(error || message) && <p role="alert" className="cms-error">{error || message}</p>}
    <a href="/">Return to website</a>
  </form></main>;
}

function eventHandlers(open) {
  return {
    'data-cms-editable': true, tabIndex: 0, title: 'Click to edit',
    onClick: e => { e.preventDefault(); e.stopPropagation(); open(); },
    onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); open(); } }
  };
}
export function EditableText({ slot, children }) {
  const { content, editing, setPanel } = useContent();
  const value = content.text[slot] ?? children;
  if (!editing) return value;
  return <span {...eventHandlers(() => setPanel({ kind: 'text', slot, original: children }))}>{value || '[Add text]'}</span>;
}

export function EditableImage({ slot, src, alt, ...props }) {
  const { content, editing, setPanel } = useContent();
  const value = Object.hasOwn(content.images, slot) ? content.images[slot] : src;
  const open = () => setPanel({ kind: 'image', slot, original: src, label: alt });
  if (!value) return editing ? <span {...eventHandlers(open)} className="cms-empty-photo">Add photo</span> : null;
  return <img src={value} alt={alt} {...props} {...(editing ? eventHandlers(open) : {})} />;
}
export function PhotoSlot({ slot, label, children }) {
  const { content, editing, setPanel } = useContent();
  const image = content.images[slot];
  return <>{image ? <img src={image} alt={label} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} {...(editing ? eventHandlers(() => setPanel({ kind: 'image', slot, label })) : {})} /> : children}
    {!image && editing && <button className="cms-photo-button" onClick={e => { e.preventDefault(); e.stopPropagation(); setPanel({ kind: 'image', slot, label }); }}>Add photo</button>}</>;
}
export function RecordEdit({ name, id }) {
  const { editing, setPanel } = useContent();
  if (!editing) return null;
  return <button type="button" className="cms-record-edit" onClick={e => { e.preventDefault(); e.stopPropagation(); setPanel({ kind: 'collection', name, id }); }}>Edit {name === 'recentEvents' ? 'event' : 'item'}</button>;
}

function UploadControl({ onUpload, disabled }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  return <div><label className="cms-upload">{busy ? 'Uploading photo…' : 'Upload photo'}
    <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/bmp" disabled={busy || disabled} onChange={async e => {
      const file = e.target.files?.[0]; if (!file) return;
      setBusy(true); setError('');
      try { onUpload(await uploadPhoto(file)); }
      catch (err) { setError(err.message); } finally { setBusy(false); }
    }} />
  </label>{error && <p className="cms-error" role="alert">{error}</p>}</div>;
}
function EditorModal({ panel, onClose }) {
  const { content, put } = useContent();
  const modal = useRef(null);
  const [textValue, setTextValue] = useState(() => content.text[panel.slot] ?? panel.original ?? '');
  useEffect(() => {
    const dialog = modal.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={modal} className="cms-window cms-modal" onCancel={onClose}>
    <div className="cms-modal-header"><strong>{panel.kind === 'text' ? 'Edit text' : panel.kind === 'image' ? 'Replace photo' : schemas[panel.name].label}</strong><button onClick={onClose} aria-label="Close editor">×</button></div>
    {panel.kind === 'text' ? <>
      <label>Content<textarea aria-label="Content" rows="6" value={textValue} onChange={e => setTextValue(e.target.value)} maxLength={16000} autoFocus /></label>
      <div className="cms-actions"><button onClick={() => { put('text', panel.slot, undefined); onClose(); }}>Restore original</button><button onClick={() => { put('text', panel.slot, ''); onClose(); }}>Remove text</button><button className="cms-primary" onClick={() => { put('text', panel.slot, textValue); onClose(); }}>Apply to draft</button></div>
    </> : panel.kind === 'image' ? <>
      <p>{panel.label || 'Picture slot'}</p>
      {(Object.hasOwn(content.images, panel.slot) ? content.images[panel.slot] : panel.original) && <img className="cms-preview-img" src={Object.hasOwn(content.images, panel.slot) ? content.images[panel.slot] : panel.original} alt="Current picture" />}
      <UploadControl onUpload={url => { put('images', panel.slot, url); onClose(); }} />
      <div className="cms-actions"><button onClick={() => { put('images', panel.slot, undefined); onClose(); }}>Restore original</button>{panel.original && <button onClick={() => { put('images', panel.slot, null); onClose(); }}>Remove picture</button>}</div>
    </> : <CollectionEditor name={panel.name} initialId={panel.id} />}
    <p className="cms-help">Changes are a draft until you choose Publish changes.</p>
  </dialog>;
}
function CollectionEditor({ name, initialId }) {
  const rows = useCollection(name);
  const { put } = useContent();
  const schema = schemas[name];
  const [selected, setSelected] = useState(initialId ?? rows[0]?.id);
  const row = rows.find(r => String(r.id) === String(selected));
  const update = (field, value) => put('collections', name, rows.map(r => r.id === row.id ? { ...r, [field]: value } : r));
  return <>
    <div className="cms-actions"><select aria-label="Choose item" value={row?.id ?? ''} onChange={e => setSelected(e.target.value)}><option value="">Choose an item</option>{rows.map(r => <option key={r.id} value={r.id}>{r.title || '(Untitled)'}</option>)}</select>
      <button className="cms-primary" onClick={() => { const next = schema.make(); put('collections', name, [next, ...rows]); setSelected(next.id); }}>+ Add item</button>
      {row && <button onClick={() => { if (window.confirm('Remove this item from your draft?')) { put('collections', name, rows.filter(r => r.id !== row.id)); setSelected(undefined); } }}>Remove item</button>}
    </div>
    {row && Object.entries(schema.fields).map(([field, type]) => <div key={field} className="cms-field">
      <label>{field.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}{type === 'image' || type === 'photos' ? null : type === 'long' || type === 'lines' ?
        <textarea aria-label={field.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())} rows={type === 'lines' ? 5 : 4} value={type === 'lines' ? (row[field] || []).join('\n') : row[field] ?? ''} onChange={e => update(field, type === 'lines' ? e.target.value.split('\n') : e.target.value)} /> :
        <input aria-label={field.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())} type={type === 'date' ? 'date' : 'text'} value={row[field] ?? ''} onChange={e => update(field, e.target.value)} />}</label>
      {type === 'lines' && <small>One item per line.</small>}
      {type === 'image' && <>{row[field] && <><img className="cms-preview-img" src={row[field]} alt="Uploaded picture" /><button onClick={() => update(field, null)}>Remove photo</button></>}<UploadControl onUpload={url => update(field, url)} /></>}
      {type === 'photos' && <><div className="cms-photos">{(row[field] || []).map((url, i) => <div key={i}><img src={url} alt={'Photo ' + (i + 1)} /><button onClick={() => update(field, row[field].filter((_, n) => n !== i))}>Remove</button></div>)}</div><UploadControl disabled={(row[field] || []).length >= 12} onUpload={url => update(field, [...(row[field] || []), url])} /></>}
    </div>)}
  </>;
}
