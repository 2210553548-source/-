
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Exercise } from '../types';

interface ExerciseDetailProps {
  exercises: Exercise[];
}

const ExerciseDetail: React.FC<ExerciseDetailProps> = ({ exercises }) => {
  const { id } = useParams<{ id: string }>();
  const exercise = exercises.find(e => e.id === id);

  if (!exercise) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500">未找到记录</p>
        <Link to="/" className="text-indigo-600 underline mt-4 inline-block">返回列表</Link>
      </div>
    );
  }

  const getStarCount = (score: number) => Math.max(1, Math.min(5, Math.round(score / 20)));

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="mb-6">
        <Link to="/" className="text-sm text-gray-500 hover:text-indigo-600 flex items-center gap-2">
          <i className="fas fa-chevron-left"></i> 返回工作台
        </Link>
      </div>

      <article className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        <header className="p-10 bg-gray-50 border-b relative">
          <div className="flex justify-between items-start mb-6">
            <span className="px-3 py-1 bg-white text-indigo-700 text-[10px] font-black rounded-full uppercase tracking-widest border border-indigo-50 shadow-sm">{exercise.date}</span>
            {exercise.aiFeedback && (
              <div className="flex items-center gap-1 text-yellow-400 bg-white px-4 py-2 rounded-2xl shadow-sm border border-yellow-50">
                {[...Array(5)].map((_, i) => (
                  <i key={i} className={`fas fa-star text-sm ${i < getStarCount(exercise.aiFeedback!.score) ? '' : 'opacity-10'}`}></i>
                ))}
              </div>
            )}
          </div>
          <h1 className="text-4xl font-black text-gray-900 mb-2 leading-tight">{exercise.title}</h1>
          {exercise.source && (
            <p className="text-gray-400 flex items-center gap-2 italic text-sm">
              <i className="fas fa-quote-left text-[10px]"></i> 拾于 {exercise.source}
            </p>
          )}
        </header>

        <div className="p-10 space-y-12">
          <section>
            <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="w-8 h-[2px] bg-indigo-100"></span>
              原文听写记录
            </h2>
            <div className="bg-gray-50/50 p-8 rounded-3xl font-serif-zh text-lg leading-loose text-gray-600 italic whitespace-pre-wrap">
              {exercise.transcript}
            </div>
          </section>

          <section>
            <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="w-8 h-[2px] bg-indigo-100"></span>
              我的逻辑提炼
            </h2>
            <p className="text-2xl text-gray-800 leading-relaxed font-serif-zh font-bold pl-6 border-l-4 border-indigo-600">
              “{exercise.userSummary}”
            </p>
          </section>

          {exercise.aiFeedback && (
            <section className="bg-indigo-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-8">
                  <i className="fas fa-brain text-indigo-300"></i>
                  <h2 className="text-xl font-black">AI 复盘结果</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10 border-t border-white/10 pt-8">
                  <div className="space-y-4">
                    <h3 className="text-indigo-300 font-bold uppercase tracking-wider text-[10px]">核心评估</h3>
                    <p className="text-white/90 leading-relaxed font-medium">{exercise.aiFeedback.analysis}</p>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-indigo-300 font-bold uppercase tracking-wider text-[10px]">精进建议</h3>
                    <ul className="space-y-2">
                      {exercise.aiFeedback.improvements.map((imp, i) => (
                        <li key={i} className="flex gap-3 text-sm text-white/80">
                          <span className="text-indigo-400 font-bold">•</span> {imp}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="bg-white/5 backdrop-blur-sm p-8 rounded-3xl border border-white/10">
                  <h3 className="text-indigo-300 font-bold uppercase tracking-wider text-[10px] mb-4">AI 精炼参考版本</h3>
                  <p className="font-serif-zh text-2xl leading-relaxed italic opacity-100 text-indigo-50">
                    “{exercise.aiFeedback.refinedSummary}”
                  </p>
                </div>
              </div>
              <i className="fas fa-bolt absolute -right-10 -bottom-10 text-white/5 text-[15rem] group-hover:scale-110 transition-transform duration-1000"></i>
            </section>
          )}
        </div>
      </article>
    </div>
  );
};

export default ExerciseDetail;
