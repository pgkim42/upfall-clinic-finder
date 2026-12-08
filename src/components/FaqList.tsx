import type { Clinic } from '@/lib/clinics';

export function FaqList({ faq }: { faq: Clinic['faq'] }) {
  return (
    <section className="card section section--panel" aria-labelledby="faq-h">
      <h2 id="faq-h">자주 묻는 질문</h2>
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
