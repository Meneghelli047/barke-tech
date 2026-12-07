'use client';
import { useId, useState } from 'react';
import { ArrowUpRight, Mail, MessageCircle } from 'lucide-react';
import type { Dictionary } from '@/content/dictionaries';
import { studio } from '@/lib/config';

type Props = { t: Dictionary['contact']; preview: boolean; onIntentChange: (preview: boolean) => void };

export function DirectContact({ t, preview, onIntentChange }: Props) {
  const [details, setDetails] = useState('');
  const id = useId();
  const subject = preview ? t.preview : t.project;
  const body = [preview ? t.previewMessage : t.projectMessage, details.trim()].filter(Boolean).join('\n\n');

  return (
    <div className="direct-contact">
      <div className="contact-options">
        <label htmlFor={id}>{t.topic}</label>
        <select id={id} value={preview ? 'preview' : 'project'}
          onChange={event => onIntentChange(event.target.value === 'preview')}>
          <option value="project">{t.project}</option>
          <option value="preview">{t.preview}</option>
        </select>
        <label htmlFor={id + '-message'}>{t.message}</label>
        <textarea id={id + '-message'} rows={2} maxLength={600}
          value={details} onChange={event => setDetails(event.target.value)} placeholder={t.placeholder} />
      </div>
      <p className="contact-helper">{t.hint}</p>
      <div className="partner-list">
        {studio.partners.map(partner => (
          <article className="partner-card" key={partner.email}>
            <h3>{partner.name}</h3><p className="partner-role">Co-CEO</p>
            <a href={`https://wa.me/${partner.digits}?text=${encodeURIComponent(body)}`}
              target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp · ${partner.firstName} · ${partner.phone}`}>
              <MessageCircle size={19}/><span>WhatsApp<small>{partner.phone}</small></span><ArrowUpRight size={16}/>
            </a>
            <a href={`mailto:${partner.email}?subject=${encodeURIComponent(subject + ' · Barke Tech')}&body=${encodeURIComponent(body)}`}
              aria-label={`E-mail · ${partner.firstName} · ${partner.email}`}>
              <Mail size={18}/><span>E-mail<small>{partner.email}</small></span><ArrowUpRight size={16}/>
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
