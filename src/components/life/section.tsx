export function Section({
  title,
  subtitle,
  action,
  children,
  className = "",
  chip,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  chip?: string;
}) {
  return (
    <section className={`glass-card p-5 sm:p-6 ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
              {title}
            </h2>
            {chip ? <span className="pill-chip">{chip}</span> : null}
          </div>
          {subtitle ? (
            <p className="mt-1 text-sm text-[var(--ink-soft)]">{subtitle}</p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
