import { useEffect, useState, useCallback } from 'react';
import supabase from "./supabaseClient";
import { Link } from 'react-router-dom';
import Settings from './Settings';

export default function Dashboard() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    setErr('');
    setLoading(true);
    const { data, error } = await supabase
      .from('contact')
      .select('id, created_at, name, email, location, message, is_read')
      .order('created_at', { ascending: false });

    if (error) setErr(error.message);
    setRows(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleRead(row) {
    const { error } = await supabase
      .from('contact')
      .update({ is_read: !row.is_read })
      .eq('id', row.id);
    if (error) return alert(error.message);
    load();
  }

  async function del(row) {
    if (!confirm('Poistetaanko viesti?')) return;
    const { error } = await supabase.from('contact').delete().eq('id', row.id);
    if (error) return alert(error.message);
    setRows((r) => r.filter((x) => x.id !== row.id));
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <div className="wrap">
      <section className="card">
        <div className="top">
          <h1 className="logo">Viestit</h1>
          <div className="bar">
            <button className="btn ghost" onClick={load}>Päivitä</button>
              <Link to="/settings" className="btn">Asetukset</Link>

            <button className="btn" onClick={signOut}>Kirjaudu ulos</button>
          </div>
        </div>

        {err && <p className="muted" style={{marginBottom:12}}>{err}</p>}

        {loading ? (
          <p className="muted">Ladataan…</p>
        ) : rows.length === 0 ? (
          <p className="muted">Ei viestejä.</p>
        ) : (
          <div className="list">
            {rows.map((r) => (
              <article className="item" key={r.id}>
                <header>
                  <strong>{r.name || '—'}</strong>
                  <span>• {r.email || '—'}</span>
                  {r.location ? <span>• {r.location}</span> : null}
                  <time style={{marginLeft:'auto'}}>
                    {new Date(r.created_at).toLocaleString('fi-FI')}
                  </time>
                </header>
                <p style={{margin:'8px 0 12px', whiteSpace:'pre-wrap'}}>
                  {r.message || ''}
                </p>
                <div className="bar">
                  <span className={`pill ${r.is_read ? 'gray' : ''}`}>
                    {r.is_read ? 'Luettu' : 'Lukematon'}
                  </span>
                  <span style={{flex:1}} />
                  <button className="btn ghost" onClick={() => toggleRead(r)}>
                    {r.is_read ? 'Merkitse lukemattomaksi' : 'Merkitse luetuksi'}
                  </button>
                  <button className="btn red" onClick={() => del(r)}>Poista</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
