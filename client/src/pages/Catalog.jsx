import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import CourseCard from '../components/CourseCard';
import { Search, Filter, SlidersHorizontal, BookOpen } from 'lucide-react';

const CATEGORIES = ['Web Development', 'AI', 'Data Science', 'Cybersecurity'];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const Catalog = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search and Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');

  // Fetch courses with query params
  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      setError('');
      try {
        let endpoint = '/courses';
        const params = [];
        
        if (searchTerm) params.push(`q=${encodeURIComponent(searchTerm)}`);
        if (selectedCategory) params.push(`category=${encodeURIComponent(selectedCategory)}`);
        if (selectedLevel) params.push(`level=${encodeURIComponent(selectedLevel)}`);
        
        if (params.length > 0) {
          endpoint += `?${params.join('&')}`;
        }
        
        const res = await api.get(endpoint);
        if (res.success) {
          setCourses(res.courses);
        }
      } catch (err) {
        setError(err.message || 'Failed to fetch courses');
      } finally {
        setLoading(false);
      }
    };

    // Debounce search slightly
    const delayDebounce = setTimeout(() => {
      fetchCourses();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchTerm, selectedCategory, selectedLevel]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedLevel('');
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 animate-fade-in">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Explore Course Catalog</h1>
        <p className="text-slate-400 mt-2">Discover high-quality courses curated by leading industry educators.</p>
      </div>

      {/* Search & Filter Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        {/* Search */}
        <div className="lg:col-span-2 relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
            <Search className="w-5 h-5" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search titles, skills, or tags (e.g. React, Python, ML)..."
            className="w-full bg-slate-900/60 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {/* Category Filter */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
            <Filter className="w-4.5 h-4.5" />
          </span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-slate-900/60 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-slate-300 focus:outline-none focus:border-indigo-500 transition-colors appearance-none cursor-pointer text-sm"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Level Filter */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
            <SlidersHorizontal className="w-4.5 h-4.5" />
          </span>
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="w-full bg-slate-900/60 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-slate-300 focus:outline-none focus:border-indigo-500 transition-colors appearance-none cursor-pointer text-sm"
          >
            <option value="">All Levels</option>
            {LEVELS.map(lvl => (
              <option key={lvl} value={lvl}>{lvl}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass rounded-2xl h-[420px] animate-pulse border border-slate-800">
              <div className="h-44 bg-slate-900" />
              <div className="p-5 space-y-4">
                <div className="h-6 bg-slate-800 rounded w-3/4" />
                <div className="h-4 bg-slate-800 rounded w-1/2" />
                <div className="h-4 bg-slate-800 rounded w-full" />
                <div className="h-4 bg-slate-800 rounded w-5/6" />
                <div className="h-10 bg-slate-800 rounded-xl w-full mt-6" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center p-12 glass border border-slate-800 rounded-2xl">
          <p className="text-rose-400 font-semibold">{error}</p>
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center p-16 glass border border-slate-800 rounded-2xl">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-300">No courses found</h3>
          <p className="text-slate-500 mt-1">Try altering your search text or removing filters.</p>
          <button
            onClick={clearFilters}
            className="mt-6 bg-indigo-650 hover:bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-colors"
          >
            Clear Search & Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map(course => (
            <div key={course._id} className="h-full">
              <CourseCard course={course} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Catalog;
