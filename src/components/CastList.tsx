import React from 'react';
import { User } from 'lucide-react';

interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

interface CastListProps {
  cast: CastMember[];
}

const CastList: React.FC<CastListProps> = ({ cast }) => {
  if (!Array.isArray(cast)) return null;

  return (
    <div className="mt-12">
      <h3 className="text-2xl font-bold mb-8 flex items-center gap-2">
        <User className="w-6 h-6 text-emerald-500" />
        Top Cast
      </h3>
      
      <div className="flex gap-6 overflow-x-auto pb-6 scrollbar-hide">
        {cast.slice(0, 10).map((member) => (
          <div key={member.id} className="flex-shrink-0 w-32">
            <div className="aspect-square rounded-full overflow-hidden bg-zinc-900 border border-white/5 mb-3">
              {member.profile_path ? (
                <img
                  src={`https://image.tmdb.org/t/p/w185${member.profile_path}`}
                  alt={member.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <User className="w-8 h-8 text-zinc-700" />
                </div>
              )}
            </div>
            <h4 className="font-bold text-sm text-center line-clamp-1">{member.name}</h4>
            <p className="text-xs text-zinc-500 text-center line-clamp-1">{member.character}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CastList;
