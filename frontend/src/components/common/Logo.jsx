/**
 * Fulfra Logo Component
 * Uses the official Fulfra cube logo
 */
export default function Logo({ size = 'md', showText = true }) {
  const sizes = {
    sm: { icon: 'h-7 w-7', text: 'text-lg', logo: 'h-7' },
    md: { icon: 'h-9 w-9', text: 'text-xl', logo: 'h-9' },
    lg: { icon: 'h-12 w-12', text: 'text-2xl', logo: 'h-12' },
  };

  const s = sizes[size];

  if (showText) {
    return (
      <div className="flex items-center gap-2.5">
        <img src="/logo.png" alt="Fulfra" className={`${s.logo} w-auto`} />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5">
      <img src="/favicon.png" alt="Fulfra" className={`${s.icon} rounded-lg`} />
    </div>
  );
}
