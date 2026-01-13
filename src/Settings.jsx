// admin/src/Settings.jsx
import { useEffect, useRef, useState } from 'react';
import supabase from './supabaseClient';
import './settings.css';

export default function Settings() {
  const heroRef = useRef(null);
  const mapImgRef = useRef(null);

  const [contactTitle, setContactTitle] = useState('');
  const [contactAddress, setContactAddress] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [phone, setPhone] = useState('');            // used as "Viesti" placeholder
  const [mapSrc, setMapSrc] = useState('');          // iframe fallback (optional)
  const [overlayPos, setOverlayPos] = useState('tl');// tl,tr,bl,br for the small card
  const [mapPreview, setMapPreview] = useState('');  // preview of uploaded/static map
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from('site_settings')
        .select(
          'contact_title, contact_address, contact_email, phone, map_iframe_src, hero_image_url, map_image_url, map_overlay_pos'
        )
        .eq('id', 1)
        .single();

      if (error) { setMsg(error.message); return; }

      setContactTitle(data?.contact_title ?? '');
      setContactAddress(data?.contact_address ?? '');
      setContactEmail(data?.contact_email ?? '');
      setPhone(data?.phone ?? '');
      setMapSrc(data?.map_iframe_src ?? '');
      setOverlayPos(data?.map_overlay_pos ?? 'tl');
      setMapPreview(data?.map_image_url ?? '');
    })();
  }, []);

  async function onSave(e) {
    e.preventDefault();
    if (saving) return;
    setMsg('');
    setSaving(true);

    try {
      const update = {
        contact_title: contactTitle,
        contact_address: contactAddress,
        contact_email: contactEmail,
        phone,                     // used on public page as textarea placeholder
        map_iframe_src: mapSrc,    // fallback if no image
        map_overlay_pos: overlayPos,
      };

      // Upload HERO image (optional)
      const hero = heroRef.current?.files?.[0];
      if (hero) {
        const path = `hero/${Date.now()}-${hero.name}`;
        const { error: upErr } = await supabase.storage.from('site').upload(path, hero, { upsert: true });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from('site').getPublicUrl(path);
        update.hero_image_url = pub.publicUrl;
      }

      // Upload MAP image (optional)
      const mapImg = mapImgRef.current?.files?.[0];
      if (mapImg) {
        const path = `map/${Date.now()}-${mapImg.name}`;
        const { error: upErr } = await supabase.storage.from('site').upload(path, mapImg, { upsert: true });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from('site').getPublicUrl(path);
        update.map_image_url = pub.publicUrl;
      }

      const { error } = await supabase.from('site_settings').update(update).eq('id', 1);
      if (error) throw error;

      if (update.map_image_url) setMapPreview(update.map_image_url);
      setMsg('Asetukset tallennettu.');
    } catch (err) {
      setMsg(err.message ?? String(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="settings-page">
      <h1 className="settings-title">Asetukset</h1>

      <form className="settings-card" onSubmit={onSave}>
        <div className="grid-2">
          <div className="field">
            <label>Etusivun pääkuva</label>
            <input type="file" accept="image/*" ref={heroRef} />
            <p className="hint">Suositus: vaakakuva, ≥ 1600 px leveä.</p>
          </div>

          <div className="field">
            <label>Yhteystietojen otsikko</label>
            <input
              value={contactTitle}
              onChange={e => setContactTitle(e.target.value)}
              placeholder="Haluatko tietää toiminnastamme lisää?"
            />
          </div>
        </div>

        <div className="field">
          <label>Osoite</label>
          <textarea
            rows={3}
            value={contactAddress}
            onChange={e => setContactAddress(e.target.value)}
            placeholder={'SLOW RUN RY\nRakuunamäki 11 C\n50120 Lappeenranta'}
          />
          <p className="hint">Kortin vihreä otsikko on osoitteen 1. rivi.</p>
        </div>

        <div className="grid-2">
          <div className="field">
            <label>Sähköposti</label>
            <input
              type="email"
              value={contactEmail}
              onChange={e => setContactEmail(e.target.value)}
              placeholder="asiakas@yritys.fi"
            />
          </div>

          <div className="field">
            <label>Viesti (tekstialueen ohjeteksti)</label>
            <input
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="Vapaa viesti meille.."
            />
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label>Karttakuva (PNG/JPG)</label>
            <input type="file" accept="image/*" ref={mapImgRef} />
            {mapPreview && (
              <div className="map-preview">
                <img src={mapPreview} alt="Karttakuva" style={{ width: '100%', display: 'block' }} />
              </div>
            )}
            <p className="hint">Voit käyttää ruutukaappausta. Suositus: 1600×900px.</p>
          </div>

          <div className="field">
            <label>Infokortin sijainti</label>
            <select value={overlayPos} onChange={e => setOverlayPos(e.target.value)}>
              <option value="tl">Vasen ylä</option>
              <option value="tr">Oikea ylä</option>
              <option value="bl">Vasen ala</option>
              <option value="br">Oikea ala</option>
            </select>
            <p className="hint">Pienen kortin kulma karttakuvan päällä.</p>
          </div>
        </div>

        <div className="field">
          <label>Google Maps -upotus (iframe src, varalla)</label>
          <input
            value={mapSrc}
            onChange={e => setMapSrc(e.target.value)}
            placeholder="https://www.google.com/maps/embed?pb=..."
          />
          <p className="hint">Käytetään vain jos karttakuvaa ei ole asetettu.</p>
        </div>

        <div className="actions">
          <button className="btn" type="submit" disabled={saving}>
            {saving ? 'Tallennetaan…' : 'Tallenna asetukset'}
          </button>
          {msg && <span className={`msg ${/tallennettu/i.test(msg) ? 'ok' : 'err'}`}>{msg}</span>}
        </div>
      </form>
    </section>
  );
}
