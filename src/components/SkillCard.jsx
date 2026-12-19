import { TiltCard } from '../animations/TiltCard';

export function SkillCard({ category }) {
  return (
    <TiltCard as="article" className="skill-card" maxTilt={4.5}>
      <div className="skill-card__head">
        <div>
          <h3 className="skill-card__title">{category.title}</h3>
          <p className="skill-card__sub">{category.subtitle}</p>
        </div>
        <span className="skill-card__tag">{category.tag}</span>
      </div>
      <ul className="skill-card__list" aria-label={category.title}>
        {category.items.map((item) => (
          <li key={item} className="chip">
            {item}
          </li>
        ))}
      </ul>
    </TiltCard>
  );
}
