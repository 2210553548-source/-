
import React, { useState } from 'react';
import { Exercise } from '../types';
import { Link } from 'react-router-dom';

interface DashboardProps {
  exercises: Exercise[];
  onDelete: (id: string) => void;
  view?: 'path' | 'list'; // Added for mobile splitting
}

const Dashboard: React.FC<DashboardProps> = ({ exercises, onDelete, view = 'path' }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [timeframe, setTimeframe] = useState<'7' | '30'>('7');

  const totalDays = exercises.length > 0 
    ? new Set(exercises.map(e => e.date)).size 
    : 0;
  const totalWords = exercises.reduce((acc, curr) => acc + curr.transcript.length, 0);
  
  const getPathData = () => {
    const days = [];
    const count = timeframe === '7' ? 7 : 30;
    const today = new Date();
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateString = d.toLocaleDateString('zh-CN');
      const hasExercise = exercises.some(ex => ex.date === dateString);
      days.push({
        label: i === 0 ? '今' : d.getDate(),
        weekday: ['日', '一', '二', '三', '四', '五', '六'][d.getDay()],
        active: hasExercise,
        isToday: i === 0,
        fullDate: d
      });
    }
    return days;
  };

  const currentMonth = new Date().toLocaleString('zh-CN', { month: 'long' });
  const filtered = exercises.filter(e => 
    e.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.transcript.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pathData = getPathData();

  // Desktop shows everything, Mobile filters by view prop
  const showPathOnMobile = view === 'path';
  const showListOnMobile = view === 'list';

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 md:space-y-12 animate-in fade-in duration-700">
      {/* 标题区在移动端完全隐藏，因为信息已经集成到了 Header 中 */}
      <header className="hidden md:flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-100 pb-6 md:pb-8">
        <div className="space-y-1">
          <h2 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight">精进看板</h2>
          <p className="text-gray-400 font-serif-zh text-lg md:text-xl italic tracking-wide">“拾他人之言，愈己之失语。”</p>
        </div>
        <Link to="/practice" className="hidden md:flex group bg-gray-900 text-white px-10 py-4 rounded-full font-bold hover:bg-indigo-600 transition-all shadow-xl hover:-translate-y-1 items-center gap-3">
          <i className="fas fa-feather-pointed text-xs group-hover:rotate-12 transition-transform"></i>
          <span>开启练习</span>
        </Link>
      </header>

      {/* Stats and Path Section - Visible on Desktop or Mobile 'path' view */}
      <div className={`grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-8 ${!showPathOnMobile ? 'hidden md:grid' : ''}`}>
        {/* 数据简报 */}
        <div className="lg:col-span-4 grid grid-cols-2 gap-4">
          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-50 flex flex-col justify-between group hover:border-indigo-100 transition-all">
            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 mb-4 group-hover:rotate-6 transition-transform">
              <i className="fas fa-calendar-check"></i>
            </div>
            <div>
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">坚持天数</span>
              <div className="text-3xl font-black text-gray-900">{totalDays} <span className="text-xs text-gray-400 font-normal">DAYS</span></div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-50 flex flex-col justify-between group hover:border-blue-100 transition-all">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 mb-4 group-hover:rotate-6 transition-transform">
              <i className="fas fa-pen-nib"></i>
            </div>
            <div>
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">拾取文字</span>
              <div className="text-3xl font-black text-gray-900">{totalWords > 1000 ? (totalWords / 1000).toFixed(1) + 'k' : totalWords} <span className="text-xs text-gray-400 font-normal">WORDS</span></div>
            </div>
          </div>
        </div>

        {/* 拾语路径卡片 */}
        <div className="lg:col-span-8 bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] shadow-sm border border-gray-50 relative overflow-hidden group">
          <div className="flex justify-between items-center mb-6 md:mb-8">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-pulse"></div>
              <h4 className="text-[11px] font-black text-gray-900 uppercase tracking-widest">打卡记录 · <span className="text-gray-400">{currentMonth}</span></h4>
            </div>
            <div className="flex bg-gray-100 p-1 rounded-xl">
              <button 
                onClick={() => setTimeframe('7')}
                className={`text-[9px] px-3 py-1.5 rounded-lg font-black transition-all ${timeframe === '7' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                WEEKLY
              </button>
              <button 
                onClick={() => setTimeframe('30')}
                className={`text-[9px] px-3 py-1.5 rounded-lg font-black transition-all ${timeframe === '30' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                MONTHLY
              </button>
            </div>
          </div>

          <div className={`
            flex items-end justify-between relative z-10
            ${timeframe === '7' ? 'gap-2 md:gap-6' : 'gap-1 md:gap-2 flex-wrap'}
          `}>
            {pathData.map((day, idx) => (
              <div key={idx} className={`flex flex-col items-center gap-2 ${timeframe === '30' ? 'w-[calc(10%-4px)] mb-1' : 'flex-1'}`}>
                {timeframe === '7' ? (
                  <>
                    <div className={`
                      w-full aspect-square max-w-[48px] rounded-2xl flex items-center justify-center transition-all duration-700
                      ${day.active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-gray-50/50 text-gray-200'}
                      ${day.isToday && !day.active ? 'border-2 border-indigo-100 ring-4 ring-indigo-50/30' : ''}
                    `}>
                      {day.active ? <i className="fas fa-check text-xs"></i> : <span className="text-[10px] font-bold opacity-40">{day.label}</span>}
                    </div>
                    <span className={`text-[9px] font-black ${day.isToday ? 'text-indigo-600' : 'text-gray-300'}`}>{day.weekday}</span>
                  </>
                ) : (
                  <div className={`
                    w-full aspect-square rounded-md md:rounded-lg transition-all duration-500
                    ${day.active ? 'bg-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.4)]' : 'bg-gray-50'}
                    ${day.isToday && !day.active ? 'ring-1 ring-indigo-200' : ''}
                  `}></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Archive List Section - Visible on Desktop or Mobile 'list' view */}
      <section className={`space-y-6 ${!showListOnMobile ? 'hidden md:block' : ''}`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-xl font-black text-gray-900 flex items-center gap-3">
            <i className="fas fa-layer-group text-indigo-200"></i>
            练习存档
          </h3>
          <div className="relative group w-full md:w-80">
            <input 
              type="text" 
              placeholder="搜索灵感..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-gray-100 shadow-sm focus:ring-4 focus:ring-indigo-50 outline-none transition-all text-sm font-medium"
            />
            <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-indigo-500"></i>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 bg-gray-50/30 rounded-[2.5rem] border border-dashed border-gray-200">
            <p className="text-gray-400 font-medium text-sm">暂无练习记录，开启你的第一次精进吧</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {filtered.map(ex => (
              <Link to={`/exercise/${ex.id}`} key={ex.id} className="group bg-white p-6 rounded-[2rem] border border-gray-50 shadow-sm hover:shadow-xl hover:shadow-indigo-100/20 hover:-translate-y-1.5 transition-all duration-500">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-[9px] font-black text-indigo-400 bg-indigo-50 px-2 py-0.5 rounded-full tracking-wider">{ex.date}</span>
                  <button onClick={(e) => { e.preventDefault(); onDelete(ex.id); }} className="opacity-0 group-hover:opacity-100 text-gray-200 hover:text-red-500 transition-all">
                    <i className="fas fa-times-circle text-sm"></i>
                  </button>
                </div>
                <h4 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors mb-3 line-clamp-1">{ex.title}</h4>
                <p className="text-xs text-gray-500 line-clamp-2 italic font-serif-zh leading-relaxed pl-3 border-l-2 border-indigo-50 mb-4">
                  {ex.userSummary}
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-gray-50 text-[9px] font-black text-gray-300 uppercase tracking-widest">
                  <span>{ex.transcript.length} 字录入</span>
                  {ex.aiFeedback && (
                    <div className="flex items-center gap-0.5 text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <i key={i} className={`fas fa-star ${i < Math.round(ex.aiFeedback!.score / 20) ? '' : 'opacity-10'}`}></i>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
