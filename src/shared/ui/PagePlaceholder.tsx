type PagePlaceholderProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export function PagePlaceholder(props: PagePlaceholderProps) {
  const { eyebrow, title, description } = props;

  return (
    <section className="placeholder-panel">
      <div className="placeholder-copy">
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        <p>{description}</p>
        <div className="placeholder-tag">Placeholder route only</div>
      </div>
    </section>
  );
}

