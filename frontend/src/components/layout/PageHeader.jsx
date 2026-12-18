function PageHeader({ eyebrow = "PATEL HOSPITAL · JALANDHAR", title, subtitle, actions }) {
  return (
    <div className="welcome-section">
      <div>
        <span className="welcome-label">{eyebrow}</span>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>

      {actions && <div className="header-actions">{actions}</div>}
    </div>
  );
}

export default PageHeader;
