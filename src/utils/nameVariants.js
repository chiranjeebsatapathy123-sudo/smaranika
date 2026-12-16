/**
 * Derives distinct, personalized name forms from the full birthday display name
 * (e.g., "Subham Smaranika Angel" -> Subham, Smaranika, Angel, Subham Smaranika, Smaranika Angel).
 */
export function getNameVariants(fullName = 'Subham Smaranika Angel') {
  const clean = String(fullName || 'Subham Smaranika Angel').trim();
  const parts = clean.split(/\s+/).filter(Boolean);

  const first = parts[0] || clean;
  const middle = parts[1] || first;
  const last = parts.length > 2 ? parts.slice(2).join(' ') : middle;
  const firstMiddle = parts.length >= 2 ? `${parts[0]} ${parts[1]}` : first;
  const middleLast = parts.length >= 3 ? `${parts[1]} ${parts.slice(2).join(' ')}` : clean;

  return {
    full: clean,
    first,
    middle,
    last,
    firstMiddle,
    middleLast,
  };
}
