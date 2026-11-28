import React from 'react';
import { Calendar, Clock, Eye, Pencil, Trash2 } from 'lucide-react';
import { CATEGORY_MAP, formatDate, formatDuration } from '../../utils/constants';
import Badge from '../ui/Badge';

const HobbyCard = ({ hobby, onView, onEdit, onDelete }) => {
  const cat = CATEGORY_MAP[hobby.category] || CATEGORY_MAP['Other Interests'];
  const CatIcon = cat.icon;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-card hover:shadow-soft transition-all duration-200 overflow-hidden flex flex-col group">
      {/* Cover image or themed pastel header */}
      <div className="relative h-44 overflow-hidden">
        {hobby.coverImage ? (
          <img
            src={hobby.coverImage}
            alt={hobby.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div
            className={`w-full h-full bg-gradient-to-br ${cat.gradient} flex items-center justify-center`}
          >
            <div className="w-16 h-16 rounded-2xl bg-white/80 backdrop-blur-xs flex items-center justify-center shadow-sm">
              <CatIcon className={`w-8 h-8 ${cat.text}`} />
            </div>
          </div>
        )}
        <div className="absolute top-3 left-3">
          <Badge tone={hobby.status === 'Active' ? 'green' : 'amber'}>{hobby.status}</Badge>
        </div>
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-full text-xs font-semibold text-slate-700 flex items-center gap-1 shadow-xs">
          <Clock className="w-3.5 h-3.5 text-sage-600" />
          {formatDuration(hobby.totalMinutes || 0)}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1.5">
          <CatIcon className={`w-3.5 h-3.5 ${cat.text}`} />
          <span>{hobby.category}</span>
        </div>

        <h3 className="text-lg font-bold text-slate-900 line-clamp-1">{hobby.name}</h3>

        <p className="text-sm text-slate-500 mt-1.5 line-clamp-2 flex-1">
          {hobby.description || 'No description added yet.'}
        </p>

        <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {formatDate(hobby.startDate)}
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={() => onView(hobby)}
              className="p-2 rounded-xl text-slate-500 hover:text-sage-700 hover:bg-sage-50 transition-colors"
              title="View details"
              aria-label="View hobby details"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => onEdit(hobby)}
              className="p-2 rounded-xl text-slate-500 hover:text-sage-700 hover:bg-sage-50 transition-colors"
              title="Edit hobby"
              aria-label="Edit hobby"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(hobby)}
              className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Delete hobby"
              aria-label="Delete hobby"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HobbyCard;
