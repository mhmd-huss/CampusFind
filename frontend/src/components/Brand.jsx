import { Search } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Brand() {
  return (
    <Link to="/dashboard" className="brand" aria-label="CampusFind home">
      <span className="brand-mark"><Search size={19} strokeWidth={2.4} /></span>
      <span className="brand-name">campus<span>find</span><small>YOUR CAMPUS, CONNECTED</small></span>
    </Link>
  );
}
