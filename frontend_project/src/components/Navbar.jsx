import { useNavigate, useLocation } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-blue-600';

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container-main">
        <div className="flex justify-between items-center py-4">
          <h1 className="text-2xl font-bold text-blue-600">PSSMS</h1>
          
          <div className="flex space-x-6 items-center">
            <button
              onClick={() => navigate('/dashboard')}
              className={`pb-2 font-medium transition-colors ${isActive('/dashboard')}`}
            >
              Dashboard
            </button>
            <button
              onClick={() => navigate('/cars')}
              className={`pb-2 font-medium transition-colors ${isActive('/cars')}`}
            >
              Car
            </button>
            <button
              onClick={() => navigate('/parking-slots')}
              className={`pb-2 font-medium transition-colors ${isActive('/parking-slots')}`}
            >
              Parking Slot
            </button>
            <button
              onClick={() => navigate('/parking-records')}
              className={`pb-2 font-medium transition-colors ${isActive('/parking-records')}`}
            >
              Parking Record
            </button>
            <button
              onClick={() => navigate('/payments')}
              className={`pb-2 font-medium transition-colors ${isActive('/payments')}`}
            >
              Payment
            </button>
            <button
              onClick={() => navigate('/reports')}
              className={`pb-2 font-medium transition-colors ${isActive('/reports')}`}
            >
              Reports
            </button>
            <button
              onClick={handleLogout}
              className="btn btn-danger"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
