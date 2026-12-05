// The site's mascot (the same character as the loading screen), lost in
// thought with a ball spinning on one finger. Used beside "What I think
// about" on the about page. Drawn in SVG; the ball and the thought dots
// animate, and stay still for reduced motion.
export default function Mascot({ title = 'The Koded mascot spinning a basketball on one finger, deep in thought' }) {
  return (
    <svg className="mascot" viewBox="0 -34 240 274" role="img" aria-label={title}>
      {/* thought bubble */}
      <g className="mascot-think">
        <circle cx="62" cy="40" r="3.5" />
        <circle cx="52" cy="26" r="5.5" />
        <path d="M20 -32h44a18 18 0 0 1 18 18v6a18 18 0 0 1-18 18H20A18 18 0 0 1 2-8v-6a18 18 0 0 1 18-18z" />
        <text x="42" y="-5" textAnchor="middle">why?</text>
      </g>

      <ellipse cx="88" cy="231" rx="36" ry="5" className="mascot-shadow" />
      {/* legs and shoes */}
      <rect className="m-skin" x="73" y="172" width="10" height="50" rx="5" />
      <rect className="m-skin" x="94" y="172" width="10" height="50" rx="5" />
      <path className="m-dark" d="M64 229c0-6 5-9 11-9h8v11H66c-1 0-2-.6-2-2zM92 220h9c6 0 11 3 11 9 0 1-1 2-2 2H92z" />
      <rect x="73" y="213" width="10" height="5" fill="#ff7a2f" />
      <rect x="94" y="213" width="10" height="5" fill="#ff7a2f" />
      {/* shorts */}
      <path className="m-dark" d="M65 152h48l3 30H93l-4-10-4 10H62z" />
      {/* arm on the chin */}
      <path className="m-skin" d="M64 116c-8 10-6 22 2 26l14-12-6-6c2-4 4-6 6-8z" />
      {/* jersey */}
      <path d="M67 108h44l5 48H62z" fill="#ff7a2f" />
      <path className="m-skin" d="M79 108h20l-10 11z" />
      <text x="89" y="146" textAnchor="middle" className="mascot-k">K</text>
      {/* forearm up to the chin */}
      <path className="m-skin" d="M66 140c8-4 14-14 16-30l8 1c-1 18-8 30-20 36z" />
      {/* head */}
      <rect className="m-skin" x="83" y="96" width="12" height="12" rx="3" />
      <circle className="m-skin" cx="89" cy="76" r="25" />
      <circle className="m-skin" cx="64" cy="78" r="5" />
      <path className="m-dark" d="M64 72c0-16 11-24 25-24s25 8 25 24c-5-6-14-10-25-10s-20 4-25 10z" />
      <rect x="64" y="64" width="50" height="7" rx="3.5" fill="#ff7a2f" />
      {/* eyes looking up at the thought */}
      <circle className="m-dark" cx="95" cy="77" r="3" />
      <circle className="m-dark" cx="107" cy="77" r="3" />
      <path d="M97 90h9" fill="none" stroke="#1a1410" strokeWidth="2.2" strokeLinecap="round" />
      <circle className="m-skin" cx="83" cy="104" r="6" />
      {/* the other arm, raised, ball spinning on a finger */}
      <path className="m-skin" d="M109 114c10-4 18-12 22-26l8 3c-4 16-13 26-26 31z" />
      <circle cx="111" cy="117" r="8" fill="#ff7a2f" />
      <rect className="m-skin" x="133" y="70" width="5" height="18" rx="2.5" />
      <g className="mascot-ball">
        <circle cx="135.5" cy="54" r="17" fill="#ff7a2f" />
        <g fill="none" stroke="#1a1410" strokeWidth="2">
          <circle cx="135.5" cy="54" r="17" />
          <path d="M135.5 37v34M118.5 54h34" />
          <path d="M123.5 42c4.5 3.3 6.5 7.6 6.5 12s-2 8.7-6.5 12" />
          <path d="M147.5 42c-4.5 3.3-6.5 7.6-6.5 12s2 8.7 6.5 12" />
        </g>
      </g>
    </svg>
  )
}
