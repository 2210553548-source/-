
import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Exercise } from './types';
import Dashboard from './components/Dashboard';
import PracticeSession from './components/PracticeSession';
import ExerciseDetail from './components/ExerciseDetail';

const NavItem: React.FC<{ to: string; icon: string; label: string }> = ({ to, icon, label }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link 
      to={to} 
      className={`flex items-center gap-3 p-3.5 rounded-2xl transition-all font-bold text-sm ${
        isActive 
          ? 'bg-indigo-50 text-indigo-600 shadow-sm' 
          : 'text-gray-400 hover:text-indigo-600 hover:bg-indigo-50/50'
      }`}
    >
      <i className={`fas ${icon} w-5 text-center text-base`}></i>
      <span className="md:inline">{label}</span>
    </Link>
  );
};

const App: React.FC = () => {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const location = useLocation();

  useEffect(() => {
    const saved = localStorage.getItem('eloquent_exercises');
    if (saved) {
      setExercises(JSON.parse(saved));
    }
  }, []);

  const saveExercise = (newEx: Exercise) => {
    const updated = [newEx, ...exercises];
    setExercises(updated);
    localStorage.setItem('eloquent_exercises', JSON.stringify(updated));
  };

  const deleteExercise = (id: string) => {
    if (window.confirm('确认删除这条精进记录吗？')) {
      const updated = exercises.filter(e => e.id !== id);
      setExercises(updated);
      localStorage.setItem('eloquent_exercises', JSON.stringify(updated));
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#fbfbfc]">
      {/* Sidebar for Desktop */}
      <nav className="hidden md:flex w-72 bg-white border-r border-gray-100 p-8 flex-shrink-0 flex-col shadow-sm">
        <div className="flex items-center gap-3 mb-16">
          <div className="w-11 h-11 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-100 transition-transform hover:rotate-3">
            <i className="fas fa-flask-vial text-lg"></i>
          </div>
          <div>
            <h1 className="text-xl font-black text-gray-900 tracking-tighter">拾语Lab</h1>
            <p className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.3em]">Talking Lab</p>
          </div>
        </div>
        
        <ul className="space-y-3 flex-1">
          <li><NavItem to="/" icon="fa-house" label="工作台" /></li>
          <li><NavItem to="/practice" icon="fa-feather-pointed" label="开启练习" /></li>
        </ul>

        <div className="mt-auto p-6 bg-gray-50 rounded-3xl">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Words Lab</p>
          <p className="text-xs text-gray-500 font-medium leading-relaxed">重塑你的语言直觉，从每一段优质表达开始。</p>
        </div>
      </nav>

      {/* Mobile Header - Optical Alignment Fixed */}
      <header className="md:hidden bg-white/80 backdrop-blur-md border-b border-gray-50 px-5 py-4 sticky top-0 z-50">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100/40 flex-shrink-0">
            <i className="fas fa-flask-vial text-base"></i>
          </div>
          <div className="flex flex-col justify-center">
            <span className="font-black text-gray-900 text-lg leading-tight tracking-tight">拾语Lab</span>
            {/* 使用 ml-[-0.4em] 抵消左引号的空白，使第一个汉字垂直对齐 */}
            <p className="text-[10px] text-gray-400 font-serif-zh italic leading-tight tracking-tight mt-0.5 ml-[-0.4em]">“拾他人之言，愈己之失语。”</p>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-32 md:pb-0">
        <Routes>
          <Route path="/" element={<Dashboard exercises={exercises} onDelete={deleteExercise} view="path" />} />
          <Route path="/archive" element={<Dashboard exercises={exercises} onDelete={deleteExercise} view="list" />} />
          <Route path="/practice" element={<PracticeSession onSave={saveExercise} />} />
          <Route path="/exercise/:id" element={<ExerciseDetail exercises={exercises} />} />
        </Routes>
      </main>

      {/* Mobile App-style Navigation */}
      <nav className="md:hidden fixed bottom-6 left-6 right-6 bg-gray-900/95 backdrop-blur-xl rounded-[2.5rem] shadow-2xl shadow-gray-900/20 z-50 flex justify-around items-center p-3 border border-white/5">
        <Link to="/" className={`flex flex-col items-center gap-1.5 p-2 transition-all ${location.pathname === '/' ? 'text-white' : 'text-white/40'}`}>
          <i className="fas fa-calendar-check text-lg"></i>
          <span className="text-[8px] font-black uppercase tracking-widest">打卡记录</span>
        </Link>
        
        <Link to="/practice" className="relative -translate-y-5">
          <div className="w-16 h-16 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-2xl shadow-indigo-500/50 border-[6px] border-[#fbfbfc] group active:scale-90 transition-transform">
            <i className="fas fa-plus text-xl group-hover:rotate-90 transition-transform"></i>
          </div>
        </Link>

        <Link to="/archive" className={`flex flex-col items-center gap-1.5 p-2 transition-all ${location.pathname === '/archive' ? 'text-white' : 'text-white/40'}`}>
          <i className="fas fa-box-archive text-lg"></i>
          <span className="text-[8px] font-black uppercase tracking-widest">练习存档</span>
        </Link>
      </nav>
    </div>
  );
};

export default App;
