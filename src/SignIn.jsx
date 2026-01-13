import { useState } from 'react';
import supabase from "./supabaseClient";

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setMsg('');
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password: pw,
    });
    if (error) setMsg(error.message);
  }

  return (
    <div className="wrap">
      <section className="card auth">
        <div className="top">
          <h1>Kirjaudu ylläpitoon</h1>
          <span className="muted">Vain ylläpitäjälle</span>
        </div>
        <form onSubmit={onSubmit} className="grid">
          <input
            className="field"
            type="email"
            placeholder="Sähköposti"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className="field"
            type="password"
            placeholder="Salasana"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            required
          />
          <button className="btn">Kirjaudu</button>
          {msg && <p className="muted">{msg}</p>}
        </form>
      </section>
    </div>
  );
}
