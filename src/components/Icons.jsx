const paths = {
  github: (
    <path
      fill="currentColor"
      d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
    />
  ),
  linkedin: (
    <g fill="currentColor">
      <path d="M1.5 0h13A1.5 1.5 0 0116 1.5v13a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 010 14.5v-13A1.5 1.5 0 011.5 0z" />
      <g fill="var(--bg)">
        <rect x="2.6" y="6" width="2.3" height="7.4" />
        <circle cx="3.75" cy="3.6" r="1.35" />
        <path d="M6.6 6h2.2v1.05c.35-.6 1.15-1.25 2.4-1.25 2.3 0 2.7 1.5 2.7 3.45v4.15h-2.3V9.75c0-.9-.05-2-1.25-2s-1.45.95-1.45 1.95v3.7H6.6z" />
      </g>
    </g>
  ),
  x: (
    <path
      fill="currentColor"
      d="M12.2 1h2.25L9.53 6.62 15.3 15h-4.52L7.24 10.2 3.2 15H.95l5.26-6.01L.7 1h4.63l3.2 4.4L12.2 1zm-.79 12.66h1.25L4.65 2.27H3.31l8.1 11.39z"
    />
  ),
  email: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <rect x="1" y="3" width="14" height="10" rx="1" />
      <path d="M1.5 3.8L8 9l6.5-5.2" />
    </g>
  ),
  devto: (
    <g>
      <rect x="0" y="2" width="16" height="12" rx="2" fill="currentColor" />
      <text x="8" y="10.4" textAnchor="middle" fontSize="6.2" fontWeight="800" fontFamily="system-ui, sans-serif" letterSpacing="-0.2" fill="var(--bg, #fff)">DEV</text>
    </g>
  ),
  whatsapp: <path fill="currentColor" transform="scale(0.6667)" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />,
  // Koded Labs mark, exactly as its favicon draws it
  kodedlabs: (
    <g transform="scale(0.5)">
      <rect width="32" height="32" rx="3" fill="currentColor" />
      <g fill="var(--bg, #fff)">
        <rect x="0" y="5" width="32" height="1" opacity="0.22" />
        <rect x="0" y="26" width="32" height="1" opacity="0.22" />
        <rect x="7" y="9" width="3" height="14" />
        <polygon points="10,9 14,9 21,16 17,16" />
        <polygon points="10,23 14,23 22,23 18,16 14,16" />
      </g>
    </g>
  ),
  link: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M6.5 9.5l3-3M7 4.5l1.2-1.2a2.8 2.8 0 014 4L11 8.5M9 11.5l-1.2 1.2a2.8 2.8 0 01-4-4L5 7.5" />
    </g>
  ),
}

export function Icon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      {paths[name] ?? paths.link}
    </svg>
  )
}

// A basketball: orange body, dark seams.
export function Ball({ className, title }) {
  return (
    <svg className={className} viewBox="0 0 100 100" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <circle cx="50" cy="50" r="47" fill="var(--accent)" />
      <g fill="none" stroke="var(--seam)" strokeWidth="5">
        <circle cx="50" cy="50" r="47" />
        <path d="M50 3v94M3 50h94" />
        <path d="M17 17c12 9 18 21 18 33s-6 24-18 33" />
        <path d="M83 17c-12 9-18 21-18 33s6 24 18 33" />
      </g>
    </svg>
  )
}
