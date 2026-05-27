import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, Award, Save, Sparkles, Check, AlertCircle } from 'lucide-react';

const INTERESTS_LIST = ['Web Development', 'AI', 'Data Science', 'Cybersecurity'];

const Profile = () => {
  const { user, updateProfile } = useContext(AuthContext);
  
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [skillsText, setSkillsText] = useState('');
  
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Sync profile details on mount/user load
  useEffect(() => {
    if (user) {
      setSelectedInterests(user.interests || []);
      setSkillsText(user.skills ? user.skills.join(', ') : '');
    }
  }, [user]);

  const handleInterestToggle = (category) => {
    if (selectedInterests.includes(category)) {
      setSelectedInterests(selectedInterests.filter(c => c !== category));
    } else {
      setSelectedInterests([...selectedInterests, category]);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setIsSaving(true);

    const skillsArray = skillsText
      ? skillsText.split(',').map(s => s.trim()).filter(s => s.length > 0)
      : [];

    const res = await updateProfile(selectedInterests, skillsArray);
    if (res.success) {
      setSuccessMsg('Profile updated! Recommendations recalculated.');
      setTimeout(() => setSuccessMsg(''), 4000);
    } else {
      setErrorMsg(res.error || 'Failed to update profile');
    }
    setIsSaving(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center space-x-2">
          <User className="w-8 h-8 text-indigo-400" />
          <span>My Profile Preferences</span>
        </h1>
        <p className="text-slate-400 mt-2">
          Edit your interests and current skill set. These settings drive our hybrid recommendation systems.
        </p>
      </div>

      {/* Success/Error Alerts */}
      {successMsg && (
        <div className="bg-emerald-950/60 border border-emerald-800 text-emerald-300 p-4 rounded-xl mb-6 flex items-center space-x-2 text-sm">
          <Check className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-950/60 border border-rose-800 text-rose-300 p-4 rounded-xl mb-6 flex items-center space-x-2 text-sm">
          <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Profile Form */}
      <div className="glass border border-slate-800 rounded-2xl p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600 rounded-full blur-3xl opacity-10 pointer-events-none" />
        
        <form onSubmit={handleSave} className="space-y-6">
          {/* Static Email */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Registered Email</label>
            <input
              type="text"
              value={user?.email || ''}
              disabled
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-slate-500 cursor-not-allowed text-sm"
            />
          </div>

          {/* Interests */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center space-x-1">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Topics of Interest</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {INTERESTS_LIST.map(category => {
                const isSelected = selectedInterests.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleInterestToggle(category)}
                    className={`text-xs font-bold py-3 px-4 rounded-xl border text-center cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-indigo-950/60 border-indigo-500 text-indigo-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Skills */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center space-x-1">
              <Award className="w-4 h-4 text-indigo-400" />
              <span>Skills You Possess (Comma-separated)</span>
            </label>
            <input
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="e.g. Python, CSS, JavaScript, React"
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors text-sm"
            />
            <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
              💡 **Why add skills?** The recommendation engine compares these skills against course catalogs to perform "Skill-Gap analysis," pointing you to courses that cover tags you do not yet possess.
            </p>
          </div>

          {/* Save Button */}
          <button
            type="submit"
            disabled={isSaving}
            className="w-fit bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-xl cursor-pointer transition-all duration-300 flex items-center justify-center space-x-2 glow-primary disabled:opacity-50"
          >
            <Save className="w-4.5 h-4.5" />
            <span>{isSaving ? 'Saving Changes...' : 'Save Preferences'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
