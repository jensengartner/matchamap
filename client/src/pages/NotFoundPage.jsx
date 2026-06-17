import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="page narrow">
      <h1>Page not found</h1>
      <p className="muted">That URL does not exist.</p>
      <p>
        <Link to="/">Return to gallery</Link>
      </p>
    </div>
  );
}
