import { ArrowLeft, Construction } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PlaceholderPage({ title, eyebrow, description }) {
  return (
    <section className="placeholder-page">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
      <div className="placeholder-message"><Construction size={22}/><div><strong>This page is next on our build list.</strong><span>We're developing each part of CampusFind step by step.</span></div></div>
      <Link to="/dashboard" className="text-link"><ArrowLeft size={15}/> Back to overview</Link>
    </section>
  );
}
