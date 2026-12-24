interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description: string;
  align?: 'left' | 'center';
  badge?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  badge,
}: SectionHeadingProps) {
  const alignment = align === 'center' ? 'text-center mx-auto items-center' : 'text-left items-start';

  return (
    <div className={`flex flex-col max-w-3xl mb-12 md:mb-16 ${alignment}`}>
      <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#00F0FF]/10 border border-[#00F0FF]/25 mb-4">
        <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-pulse" aria-hidden="true" />
        <span className="font-mono-telemetry text-xs uppercase tracking-[0.16em] text-[#00F0FF]">
          {eyebrow}
        </span>
        {badge && (
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-[#94A3B8]">
            {badge}
          </span>
        )}
      </div>
      <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#F8FAFC] leading-[1.12]">
        {title}
      </h2>
      <p className="mt-4 text-base sm:text-lg text-[#94A3B8] leading-relaxed">{description}</p>
    </div>
  );
}
