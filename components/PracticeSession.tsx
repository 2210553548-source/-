
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Step, Exercise } from '../types';
import { analyzeExercise } from '../services/geminiService';

interface PracticeSessionProps {
  onSave: (ex: Exercise) => void;
}

const PracticeSession: React.FC<PracticeSessionProps> = ({ onSave }) => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<Step>(Step.INPUT_SOURCE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    source: '',
    transcript: '',
    userSummary: '',
  });

  const [aiFeedback, setAiFeedback] = useState<Exercise['aiFeedback']>(undefined);

  const handleNext = async () => {
    if (currentStep === Step.INPUT_SOURCE && !formData.title) return;
    if (currentStep === Step.TRANSCRIPTION && !formData.transcript) return;
    if (currentStep === Step.SUMMARY && !formData.userSummary) return;

    if (currentStep === Step.SUMMARY) {
      setLoading(true);
      setError(null);
      try {
        const feedback = await analyzeExercise(formData.transcript, formData.userSummary);
        setAiFeedback(feedback);
        setCurrentStep(Step.ANALYSIS);
      } catch (err) {
        setError(err instanceof Error ? err.message : '思维实验室暂时拥堵，请稍后。');
      } finally {
        setLoading(false);
      }
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleFinish = () => {
    const newEx: Exercise = {
      id: crypto.randomUUID(),
      date: new Date().toLocaleDateString('zh-CN'),
      timestamp: Date.now(),
      ...formData,
      aiFeedback
    };
    onSave(newEx);
    navigate('/');
  };

  const getStarCount = (score: number) => Math.max(1, Math.min(5, Math.round(score / 20)));

  const steps = [
    { title: '来源', icon: 'fa-compass' },
    { title: '还原', icon: 'fa-align-left' },
    { title: '萃取', icon: 'fa-bolt' },
    { title: '复盘', icon: 'fa-brain' }
  ];

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-12 animate-in fade-in zoom-in-95 duration-500 pb-32 md:pb-12">
      {/* 步骤条 */}
      <div className="flex justify-between items-center mb-8 md:mb-16 max-w-xl mx-auto relative px-6">
        <div className="absolute top-4 md:top-5 left-0 w-full h-[1px] bg-gray-100 -z-0"></div>
        {steps.map((s, idx) => (
          <div key={idx} className="flex flex-col items-center flex-1 relative z-10">
            <div className={`w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center text-[10px] transition-all duration-500 ${
              currentStep === idx ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100 scale-110' : 
              currentStep > idx ? 'bg-indigo-100 text-indigo-600' : 'bg-white border border-gray-100 text-gray-300'
            }`}>
              <i className={`fas ${s.icon}`}></i>
            </div>
            <span className={`text-[9px] mt-3 font-black tracking-widest ${currentStep === idx ? 'text-indigo-600' : 'text-gray-300'}`}>
              {s.title}
            </span>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[2rem] md:rounded-[3rem] shadow-2xl shadow-indigo-100/20 border border-gray-50 overflow-hidden min-h-[500px] flex flex-col">
        <div className="flex-1 p-6 md:p-14">
          
          {currentStep === Step.INPUT_SOURCE && (
            <div className="max-w-lg mx-auto w-full space-y-10 py-10 animate-in slide-in-from-bottom-8">
              <div className="text-center">
                <h3 className="text-3xl font-black text-gray-900 mb-2">摘录表达来源</h3>
                <p className="text-gray-400 font-serif-zh italic">“观察他人的精妙表达，在潜移默化中滋养语言直觉。”</p>
              </div>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-300 uppercase tracking-widest ml-4">主题标题</label>
                  <input 
                    type="text" 
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    placeholder="例如：关于勇气的对话"
                    className="w-full px-8 py-5 rounded-2xl bg-gray-50 border border-transparent focus:border-indigo-100 focus:bg-white transition-all outline-none font-bold text-lg"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-300 uppercase tracking-widest ml-4">文字来源</label>
                  <input 
                    type="text" 
                    value={formData.source}
                    onChange={e => setFormData({ ...formData, source: e.target.value })}
                    placeholder="播客 / 书籍 / 偶得"
                    className="w-full px-8 py-5 rounded-2xl bg-gray-50 border border-transparent focus:border-indigo-100 focus:bg-white transition-all outline-none text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === Step.TRANSCRIPTION && (
            <div className="h-full flex flex-col space-y-4 animate-in fade-in">
              <div className="flex justify-between items-end px-2">
                <h3 className="text-2xl font-black text-gray-900">还原现场</h3>
                <span className="text-[10px] font-black text-indigo-400 bg-indigo-50 px-3 py-1 rounded-full">{formData.transcript.length} 字</span>
              </div>
              <textarea 
                value={formData.transcript}
                onChange={e => setFormData({ ...formData, transcript: e.target.value })}
                className="w-full flex-1 p-8 rounded-3xl bg-gray-50/50 border-none focus:ring-4 focus:ring-indigo-50/30 transition-all outline-none resize-none font-serif-zh text-lg leading-relaxed shadow-inner"
                placeholder="在此逐字还原对话或文字..."
              />
            </div>
          )}

          {currentStep === Step.SUMMARY && (
            <div className="h-full flex flex-col animate-in fade-in">
              <div className="mb-6 flex justify-between items-center">
                <h3 className="text-2xl font-black text-gray-900">逻辑萃取</h3>
                <div className="hidden md:flex items-center gap-2 text-[10px] font-black text-gray-300 uppercase">
                  <i className="fas fa-columns"></i> 对照模式
                </div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
                <div className="bg-gray-50/50 p-6 md:p-10 rounded-3xl overflow-y-auto max-h-40 lg:max-h-none border border-gray-100">
                  <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest block mb-4">原文参照</span>
                  <div className="font-serif-zh text-gray-400 text-sm md:text-lg leading-relaxed whitespace-pre-wrap">
                    {formData.transcript || "暂无原文..."}
                  </div>
                </div>
                <div className="bg-white p-6 md:p-10 rounded-3xl border-2 border-indigo-50 flex flex-col shadow-xl shadow-indigo-100/10">
                  <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block mb-4">你的提炼</span>
                  <textarea 
                    value={formData.userSummary}
                    onChange={e => setFormData({ ...formData, userSummary: e.target.value })}
                    className="w-full flex-1 p-0 bg-transparent border-none focus:ring-0 outline-none resize-none font-serif-zh text-xl md:text-2xl leading-relaxed"
                    placeholder="在此用你的逻辑重组..."
                    autoFocus
                  />
                  <div className="mt-4 pt-4 border-t border-gray-50 flex justify-between items-center">
                    <span className="text-[10px] font-black text-gray-300">{formData.userSummary.length} 字</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep === Step.ANALYSIS && aiFeedback && (
            <div className="space-y-8 animate-in fade-in zoom-in-95">
              <div className="flex flex-col md:flex-row items-center justify-between border-b border-gray-50 pb-8 gap-4">
                <div className="text-center md:text-left">
                  <h3 className="text-3xl font-black text-gray-900 mb-2">萃取复盘</h3>
                  <div className="flex items-center gap-1.5 justify-center md:justify-start">
                    {[...Array(5)].map((_, i) => (
                      <i key={i} className={`fas fa-star text-xl ${i < getStarCount(aiFeedback.score) ? 'text-yellow-400' : 'text-gray-100'}`}></i>
                    ))}
                    <span className="ml-3 text-[10px] font-black text-gray-300 uppercase tracking-widest">Logic Score: {aiFeedback.score}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-6">
                  <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-50">
                    <h4 className="text-[10px] font-black text-gray-300 uppercase mb-4 tracking-widest">思维复盘</h4>
                    <p className="text-lg text-gray-800 leading-relaxed font-serif-zh font-medium">{aiFeedback.analysis}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-green-50/20 p-6 rounded-[2rem] border border-green-50/50">
                      <h4 className="text-[10px] font-black text-green-600 uppercase mb-4 tracking-widest">逻辑亮点</h4>
                      <ul className="text-xs text-green-800 space-y-2 font-medium">
                        {aiFeedback.strengths.map((s, i) => <li key={i} className="flex gap-2"><span>•</span> {s}</li>)}
                      </ul>
                    </div>
                    <div className="bg-indigo-50/20 p-6 rounded-[2rem] border border-indigo-50/50">
                      <h4 className="text-[10px] font-black text-indigo-600 uppercase mb-4 tracking-widest">精进可能</h4>
                      <ul className="text-xs text-indigo-800 space-y-2 font-medium">
                        {aiFeedback.improvements.map((im, i) => <li key={i} className="flex gap-2"><span>•</span> {im}</li>)}
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-5">
                  <div className="bg-gray-900 p-10 rounded-[2.5rem] text-white h-full flex flex-col justify-center relative overflow-hidden group">
                    <div className="relative z-10 space-y-6">
                      <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">大师精炼版</h4>
                      <p className="font-serif-zh text-2xl md:text-3xl leading-relaxed italic text-indigo-50">“{aiFeedback.refinedSummary}”</p>
                      <button 
                        onClick={() => { navigator.clipboard.writeText(aiFeedback.refinedSummary); alert('已复制参考版本'); }}
                        className="text-[9px] font-black text-white/30 uppercase tracking-widest hover:text-white transition-colors"
                      >
                        <i className="fas fa-copy mr-2"></i> 复制版本
                      </button>
                    </div>
                    <i className="fas fa-bolt absolute -right-8 -bottom-8 text-white/5 text-9xl"></i>
                  </div>
                </div>
              </div>
            </div>
          )}

          {error && <div className="mt-8 text-red-500 text-xs font-bold text-center bg-red-50 p-6 rounded-2xl border border-red-100 animate-bounce">{error}</div>}

          {/* 操作按钮 */}
          <div className="mt-12 pt-8 border-t border-gray-50 flex justify-between items-center">
            {currentStep > 0 && currentStep < 3 && (
              <button onClick={() => setCurrentStep(prev => prev - 1)} className="text-gray-300 hover:text-gray-900 font-black text-[10px] uppercase tracking-widest">
                <i className="fas fa-arrow-left mr-2"></i> 返回
              </button>
            )}
            <div className="ml-auto flex items-center gap-4">
              {currentStep === 3 ? (
                <button onClick={handleFinish} className="bg-gray-900 text-white px-12 py-4 rounded-2xl font-black hover:bg-indigo-600 transition-all shadow-xl">
                  完成并归档
                </button>
              ) : (
                <button 
                  onClick={handleNext} 
                  disabled={loading}
                  className="bg-indigo-600 text-white px-12 py-4 rounded-2xl font-black hover:bg-indigo-700 shadow-xl disabled:opacity-50 transition-all flex items-center gap-3"
                >
                  {loading ? <i className="fas fa-spinner fa-spin"></i> : null}
                  <span className="tracking-widest">{currentStep === 2 ? '开启复盘' : '下一步'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PracticeSession;
