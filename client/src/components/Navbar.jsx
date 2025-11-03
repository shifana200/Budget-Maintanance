import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-[#F97316] shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="text-white text-xl font-bold">
              Budget Maintenance
            </Link>
            <div className="hidden md:flex space-x-4">
              <Link
                to="/"
                className={`px-4 py-2 rounded-md transition-colors ${
                  isActive('/')
                    ? 'bg-white text-[#F97316] font-semibold'
                    : 'text-white hover:bg-white/20'
                }`}
              >
                Dashboard
              </Link>
              <Link
                to="/transactions"
                className={`px-4 py-2 rounded-md transition-colors ${
                  isActive('/transactions')
                    ? 'bg-white text-[#F97316] font-semibold'
                    : 'text-white hover:bg-white/20'
                }`}
              >
                Transactions
              </Link>
              <Link
                to="/reports"
                className={`px-4 py-2 rounded-md transition-colors ${
                  isActive('/reports')
                    ? 'bg-white text-[#F97316] font-semibold'
                    : 'text-white hover:bg-white/20'
                }`}
              >
                Reports
              </Link>
            </div>
          </div>
          {/* Mobile menu button */}
          <div className="md:hidden">
            <select
              className="bg-white text-[#F97316] px-4 py-2 rounded-md font-semibold"
              value={location.pathname}
              onChange={(e) => window.location.href = e.target.value}
            >
              <option value="/">Dashboard</option>
              <option value="/transactions">Transactions</option>
              <option value="/reports">Reports</option>
            </select>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
