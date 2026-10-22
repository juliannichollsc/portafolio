export function TechTags({ items, label }: { items: string[]; label: string }) {
  return (
    <ul className="tech-tags" aria-label={label}>
      {items.map((item) => (
        <li key={item} className="tech-tag mono">
          {item}
        </li>
      ))}
    </ul>
  );
}
