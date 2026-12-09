import { clinicCopy } from '@/lib/clinic-copy';
import type { Clinic } from '@/lib/clinics';
import type { Locale } from '@/lib/locale';

export function FaqList({ faq, locale }: { faq: Clinic['faq']; locale: Locale }) {
  return (
    <section className="section" aria-labelledby="faq-h">
      <h2 id="faq-h">{clinicCopy[locale].faq}</h2>
      <div className="faq" data-testid="faq-list">
        {faq.map((item) => (
          <div className="faq__item" key={item.question}>
            <h3>{item.question}</h3>
            <p>{item.answer}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
