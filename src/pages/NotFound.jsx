import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="page notfound">
      <h1 className="page-title">Airball.</h1>
      <p className="page-lede">This page doesn't exist. Go back to <Link to="/">the homepage</Link>.</p>
    </div>
  )
}
