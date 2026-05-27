import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { BookOpen, LayoutDashboard, Compass, User, LogOut, GraduationCap } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="glass sticky top-0 z-50 px-6 py-4 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2 text-indigo-400 font-extrabold text-2xl tracking-wider">
          <GraduationCap className="w-8 h-8 text-indigo-400 animate-pulse" />
          <span className="bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-transparent">
            AuraLearn
          </span>
        </Link>

        {/* Navigation links */}
        <div className="flex items-center space-x-6">
          {user ? (
            <>
              <Link
                to="/catalog"
                className={`flex items-center space-x-1.5 text-sm font-semibold transition-colors duration-200 ${
                  isActive('/catalog') ? 'text-indigo-400' : 'text-slate-300 hover:text-indigo-400'
                }`}
              >
                <Compass className="w-4.5 h-4.5" />
                <span>Browse Courses</span>
              </Link>
              
              <Link
                to="/dashboard"
                className={`flex items-center space-x-1.5 text-sm font-semibold transition-colors duration-200 ${
                  isActive('/dashboard') ? 'text-indigo-400' : 'text-slate-300 hover:text-indigo-400'
                }`}
              >
                <LayoutDashboard className="w-4.5 h-4.5" />
                <span>Dashboard</span>
              </Link>

              <Link
                to="/profile"
                className={`flex items-center space-x-1.5 text-sm font-semibold transition-colors duration-200 ${
                  isActive('/profile') ? 'text-indigo-400' : 'text-slate-300 hover:text-indigo-400'
                }`}
              >
                <User className="w-4.5 h-4.5" />
                <span>My Profile</span>
              </Link>

              {/* User display & logout */}
              <div className="h-6 w-px bg-slate-800" />
              
              <div className="flex items-center space-x-3">
                <span className="text-xs bg-indigo-950 border border-indigo-800 text-indigo-300 px-2.5 py-1 rounded-full font-medium">
                  {user.name}
                </span>
                
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 text-slate-400 hover:text-rose-400 text-sm font-semibold cursor-pointer transition-colors duration-200"
                >
                  <LogOut className="w-4.5 h-4.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center space-x-4">
              <Link
                to="/login"
                className="text-slate-300 hover:text-white font-semibold text-sm transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm px-4 py-2 rounded-xl transition-all duration-300 glow-primary"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
