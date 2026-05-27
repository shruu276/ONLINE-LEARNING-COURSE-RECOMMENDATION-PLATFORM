import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Layers, Award } from 'lucide-react';

const CourseCard = ({ course, progress }) => {
  const { _id, title, description, category, level, skillsCovered, thumbUrl, author, recoReason } = course;

  return (
    <div className="glass glass-hover rounded-2xl overflow-hidden flex flex-col h-full border border-slate-800 transition-all duration-300">
      {/* Thumbnail */}
      <div className="relative h-44 overflow-hidden bg-slate-900">
        <img
          src={thumbUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=60'}
          alt={title}
          className="w-full h-full object-cover opacity-80 hover:scale-105 transition-transform duration-500"
        />
        
        {/* Category Badge */}
        <span className="absolute top-3 left-3 bg-dark-950/80 text-indigo-300 text-xs font-semibold px-3 py-1 rounded-full border border-indigo-900/50 backdrop-blur-md">
          {category}
        </span>

        {/* Reco Reason Badge */}
        {recoReason && (
          <span className="absolute bottom-3 right-3 bg-emerald-950/85 text-emerald-300 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-emerald-800/50 backdrop-blur-md flex items-center space-x-1">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>{recoReason}</span>
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex-grow flex flex-col">
        {/* Title */}
        <h3 className="text-lg font-bold text-slate-100 hover:text-indigo-400 transition-colors line-clamp-1">
          {title}
        </h3>
        
        {/* Instructor */}
        <p className="text-xs text-slate-400 mt-1 mb-3">By {author}</p>
        
        {/* Description */}
        <p className="text-sm text-slate-300 line-clamp-2 mb-4 leading-relaxed flex-grow">
          {description}
        </p>

        {/* Level and Skills */}
        <div className="space-y-3 pt-3 border-t border-slate-800/80">
          <div className="flex items-center space-x-4 text-xs text-slate-400">
            <span className="flex items-center space-x-1">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <span>{level}</span>
            </span>
            {progress !== undefined && (
              <span className="flex items-center space-x-1 text-emerald-400 font-semibold ml-auto">
                <Award className="w-3.5 h-3.5 text-emerald-400" />
                <span>{progress}% Completed</span>
              </span>
            )}
          </div>

          {/* Skills Covered (Top 3) */}
          <div className="flex flex-wrap gap-1.5">
            {skillsCovered.slice(0, 3).map((skill, idx) => (
              <span
                key={idx}
                className="text-[10px] bg-slate-900 text-slate-300 px-2 py-0.5 rounded border border-slate-800"
              >
                {skill}
              </span>
            ))}
            {skillsCovered.length > 3 && (
              <span className="text-[10px] text-slate-500 font-semibold py-0.5 px-1">
                +{skillsCovered.length - 3} more
              </span>
            )}
          </div>
        </div>

        {/* Action Button */}
        <Link
          to={`/courses/${_id}`}
          className="mt-5 w-full bg-slate-800 hover:bg-indigo-600 text-slate-100 hover:text-white font-bold text-center py-2.5 rounded-xl transition-all duration-300 border border-slate-700/60 hover:border-indigo-500/50 text-sm"
        >
          {progress !== undefined ? 'Resume Learning' : 'View Details'}
        </Link>
      </div>
    </div>
  );
};

export default CourseCard;
