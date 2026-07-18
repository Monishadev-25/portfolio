import { useState } from 'react';
import { CONTACT } from '../data/content';
import { Icon } from '../components/Icon';
import FormField from '../components/FormField';

const INITIAL_FORM = { name: '', email: '', message: '' };

// Backend base URL — set VITE_API_URL in .env for prod, defaults to same-origin
// (works with the Vite dev proxy configured in vite.config.js).
const API_URL = import.meta.env.VITE_API_URL || '';

// Config-driven fields so the three near-identical input blocks (name/email/
// message) collapse into a single `.map()` over FormField instead of being
// copy-pasted with only the tag and props changing.
const FIELDS = [
  { field: 'name',    label: 'Your Name',    as: 'input',    type: 'text',  autoComplete: 'name'  },
  { field: 'email',   label: 'Your Email',   as: 'input',    type: 'email', autoComplete: 'email' },
  { field: 'message', label: 'Your Message', as: 'textarea', rows: 5 },
];

export default function Contact() {
  const [form, setForm]       = useState(INITIAL_FORM);
  const [status, setStatus]   = useState('idle');
  const [focused, setFocused] = useState(null);

  const handleChange = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) { setStatus('error'); return; }
    setStatus('sending');
    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Request failed');
      setStatus('sent');
      setForm(INITIAL_FORM);
    } catch {
      setStatus('error');
    }
  };

  return (
    <>
      {/* ── scoped styles (no font-family change) ── */}
      <style>{`
        @keyframes nb-pulse {
          0%,100% { box-shadow: 0 0 0 0 rgba(194,59,110,0.35); }
          50%      { box-shadow: 0 0 0 7px rgba(194,59,110,0); }
        }

        /* icon badge in contact list */
        .nb-icon-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 10px;
          border-radius: 10px;
          transition: background 0.18s;
          font-size: 13.5px;
          color: #5a4f46;
          list-style: none;
        }
        .nb-icon-item:hover { background: rgba(194,59,110,0.07); }
        .nb-icon-badge {
          width: 34px; height: 34px; min-width: 34px;
          background: #fff;
          border-radius: 10px;
          display: grid; place-items: center;
          box-shadow: 0 1px 5px rgba(0,0,0,0.10);
          color: #c23b6e;
        }

        /* improved form card */
        .nb-form-card {
          background: #fff;
          border-radius: 20px;
          padding: 36px 30px 32px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.09);
          position: relative;
          overflow: hidden;
        }
        /* gradient top bar */
        .nb-form-card::before {
          content: "";
          position: absolute;
          top: 0; left: 10%; right: 10%; height: 3px;
          border-radius: 0 0 4px 4px;
        }
        .nb-form-card-wrap { position: relative; }
        .nb-form-card { position: relative; z-index: 1; }

        /* eyebrow label */
        .nb-form-eyebrow {
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.09em; text-transform: uppercase;
          color: #c23b6e; margin-bottom: 22px;
        }

        /* improved field */
        .nb-field-wrap { margin-bottom: 18px; }
        .nb-field-wrap span {
          display: block; font-size: 12px;
          font-weight: 500; color: #9e8e84; margin-bottom: 6px;
        }
        .nb-field-input {
          width: 100%; background: #faf8f5;
          border-radius: 10px; padding: 11px 14px;
          font-size: 14px; color: #2d2117;
          outline: none; resize: none; font-family: inherit;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .nb-field-input:focus {
          box-shadow: 0 0 0 3px rgba(194,59,110,0.12);
        }

        /* send button */
        .nb-send-btn {
          width: 100%; padding: 14px;
          background: #c23b6e; color: #fff;
          border: none; border-radius: 40px; cursor: pointer;
          font-size: 14px; font-weight: 600; font-family: inherit;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
          margin-top: 4px;
          animation: nb-pulse 3s ease-in-out infinite;
        }
        .nb-send-btn:hover:not(:disabled) {
          background: #a82d5c;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(194,59,110,0.35);
          animation: none;
        }
        .nb-send-btn:disabled { opacity: 0.7; cursor: not-allowed; animation: none; }

        /* status messages */
        .nb-status {
          margin-top: 14px; padding: 10px 14px;
          border-radius: 10px; font-size: 13px; text-align: center;
        }
        .nb-status.ok {
          background: rgba(74,170,24,0.1);
          border: 1px solid rgba(74,170,24,0.3);
          color: #2d5016;
        }
        .nb-status.err {
          background: rgba(220,80,50,0.08);
          border: 1px solid rgba(220,80,50,0.25);
          color: #c0421a;
        }

        /* ── lavender tape note (matches image reference) ── */
        .nb-note-card {
          position: relative;
          background: #ddd6f3;
          border-radius: 6px;
          padding: 22px 20px 20px;
          width: 210px;
          margin-top: 32px;
          box-shadow: 3px 5px 16px rgba(0,0,0,0.10);
          transform: rotate(-2deg);
        }
        /* tape strip at top-center */
        .nb-note-card::before {
          content: "";
          position: absolute;
          top: -10px; left: 50%; transform: translateX(-50%);
          width: 56px; height: 20px;
          background: rgba(255,255,255,0.55);
          border-radius: 3px;
          box-shadow: 0 1px 4px rgba(0,0,0,0.10);
        }
        .nb-note-line {
          font-size: 14px; color: #3b2f4a;
          line-height: 1.75; font-style: italic;
        }
        .nb-note-tag {
          display: inline-block;
          background: rgba(194,59,110,0.15);
          color: #c23b6e; border-radius: 4px;
          padding: 2px 8px; font-size: 11px; font-weight: 600;
          margin-top: 10px; font-style: normal;
        }
      `}</style>

      <div className="page-contact">

        {/* ── LEFT: info (unchanged structure, improved icons + note card) ── */}
        <div className="page-contact-info">
          <h1 className="notebook-heading notebook-heading--sm">
            Let's Connect <span aria-hidden="true">📩</span>
          </h1>
          <p className="notebook-lede">
            Have a project in mind or just want to say hi? I'd love to hear from you!
          </p>

          {/* improved icon list */}
          <ul className="notebook-contact-list" style={{ padding: 0, margin: '0 0 0 -10px' }}>
            {[
              { icon: 'mail',     text: CONTACT.email },
              { icon: 'phone',    text: CONTACT.phone },
              { icon: 'pin',      text: CONTACT.location },
              { icon: 'github',   text: CONTACT.github },
              { icon: 'linkedin', text: CONTACT.linkedin },
            ].map(({ icon, text }) => (
              <li key={icon} className="nb-icon-item">
                <span className="nb-icon-badge">
                  <Icon name={icon} />
                </span>
                <span style={{ wordBreak: 'break-all' }}>{text}</span>
              </li>
            ))}
          </ul>

          {/* ── lavender tape note (bottom-left) ── */}
          <div className="nb-note-card">
            <div className="nb-note-line">open to work ✨</div>
            <span className="nb-note-tag"># available now</span>
          </div>
        </div>

        {/* ── RIGHT: improved form card ── */}
        <div className="nb-form-card-wrap">
          <div className="nb-form-card">

            <p className="nb-form-eyebrow">Drop me a message</p>

            <form onSubmit={handleSubmit} noValidate>

              {FIELDS.map(({ field, label, as, ...fieldProps }) => (
                <FormField
                  key={field}
                  as={as}
                  field={field}
                  label={label}
                  value={form[field]}
                  focused={focused}
                  onChange={handleChange(field)}
                  onFocus={() => setFocused(field)}
                  onBlur={() => setFocused(null)}
                  {...fieldProps}
                />
              ))}

              <button
                type="submit"
                className="notebook-btn-primary"
                disabled={status === 'sending'}
              >
                {status === 'sending' ? 'Sending…' : 'Send Message'}
                <Icon name="send" />
              </button>

              {status === 'sent'  && <p className="nb-status ok">✓ Message sent — thank you!</p>}
              {status === 'error' && <p className="nb-status err">✗ Please fill in every field.</p>}
            </form>
          </div>
        </div>

      </div>
    </>
  );
}
