import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm, useFieldArray } from 'react-hook-form';
import { useToast } from '../contexts/ToastContext';
import { createQuiz } from '../services/quizService';
import { CATEGORIES, DIFFICULTIES, QUESTION_TYPES } from '../utils/constants';

const STEPS = ['Quiz Details', 'Add Questions', 'Preview & Publish'];

const defaultQuestion = {
  text: '',
  type: 'mcq',
  options: ['', '', '', ''],
  correctAnswer: 0,
  explanation: '',
  points: 1,
};

export default function QuizCreate() {
  const [step, setStep] = useState(0);
  const [questions, setQuestions] = useState([{ ...defaultQuestion }]);
  const [activeQIndex, setActiveQIndex] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      title: '', description: '', category: CATEGORIES[0], difficulty: 'medium',
      thumbnail: '', tags: '',
      settings: { timeLimit: 300, shuffleQuestions: false, showInstantFeedback: false, isPublic: true, passingScore: 60 },
    }
  });

  const formData = watch();

  const updateQuestion = (index, field, value) => {
    setQuestions(prev => prev.map((q, i) => i === index ? { ...q, [field]: value } : q));
  };

  const updateOption = (qIndex, oIndex, value) => {
    setQuestions(prev => prev.map((q, i) =>
      i === qIndex ? { ...q, options: q.options.map((o, j) => j === oIndex ? value : o) } : q
    ));
  };

  const addQuestion = () => {
    setQuestions(prev => [...prev, { ...defaultQuestion }]);
    setActiveQIndex(questions.length);
  };

  const removeQuestion = (index) => {
    if (questions.length <= 1) return;
    setQuestions(prev => prev.filter((_, i) => i !== index));
    setActiveQIndex(Math.max(0, index - 1));
  };

  const handleSave = async (data, publish = false) => {
    if (step < 2) { setStep(s => s + 1); return; }
    const validQuestions = questions.filter(q => q.text.trim());
    if (!validQuestions.length) { toast.error('Add at least one question!'); return; }

    setIsSaving(true);
    try {
      const payload = {
        ...data,
        tags: data.tags ? data.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        questions: validQuestions,
        status: publish ? 'published' : 'draft',
      };
      const result = await createQuiz(payload);
      toast.success(publish ? 'Quiz published! 🎉' : 'Quiz saved as draft.');
      navigate(`/quiz/${result.quiz?._id || result._id}`);
    } catch (err) {
      toast.error(err.message || 'Failed to create quiz.');
    } finally {
      setIsSaving(false);
    }
  };

  const pageVariants = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 } };

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit"
      className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Step indicator */}
        <div className="flex items-center justify-center gap-3 mb-8">
          {STEPS.map((label, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
                ${i < step ? 'bg-emerald-500 text-white' : i === step ? 'bg-primary-500 text-white' : 'bg-white/10 text-gray-500'}`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className={`text-sm hidden sm:block ${i === step ? 'text-gray-200 font-medium' : 'text-gray-500'}`}>
                {label}
              </span>
              {i < STEPS.length - 1 && (
                <div className={`w-12 h-px ${i < step ? 'bg-emerald-500' : 'bg-white/10'}`} />
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit((d) => handleSave(d, false))}>
          <AnimatePresence mode="wait">
            {/* Step 1: Quiz Details */}
            {step === 0 && (
              <motion.div key="step0" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                className="glass-card p-6 space-y-5">
                <h2 className="text-xl font-bold text-gray-100">Quiz Details</h2>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Quiz Title *</label>
                  <input className="input-field" placeholder="e.g. Ultimate Science Quiz" {...register('title', { required: 'Title is required' })} />
                  {errors.title && <p className="text-rose-400 text-xs mt-1">{errors.title.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Description</label>
                  <textarea rows={3} className="input-field resize-none" placeholder="What's this quiz about?" {...register('description')} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Category</label>
                    <select className="input-field" {...register('category')}>
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Difficulty</label>
                    <select className="input-field" {...register('difficulty')}>
                      {DIFFICULTIES.map(d => <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Tags (comma-separated)</label>
                  <input className="input-field" placeholder="science, biology, cells" {...register('tags')} />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Thumbnail URL</label>
                  <input className="input-field" placeholder="https://..." {...register('thumbnail')} />
                </div>

                {/* Settings */}
                <div className="border-t border-white/10 pt-5">
                  <h3 className="text-sm font-semibold text-gray-300 mb-4">Settings</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1.5">Time Limit (seconds)</label>
                      <input type="number" min="30" max="7200" className="input-field"
                        {...register('settings.timeLimit', { valueAsNumber: true })} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1.5">Passing Score (%)</label>
                      <input type="number" min="1" max="100" className="input-field"
                        {...register('settings.passingScore', { valueAsNumber: true })} />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-5 mt-4">
                    {[
                      { field: 'settings.shuffleQuestions', label: 'Shuffle Questions' },
                      { field: 'settings.showInstantFeedback', label: 'Show Instant Feedback' },
                      { field: 'settings.isPublic', label: 'Make Public' },
                    ].map(({ field, label }) => (
                      <label key={field} className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" className="accent-primary-500 w-4 h-4" {...register(field)} />
                        <span className="text-sm text-gray-400">{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button type="button" onClick={() => setStep(1)} className="btn-primary">
                    Next: Add Questions →
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Questions */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Question list */}
                <div className="glass-card p-4 h-fit">
                  <h3 className="text-sm font-semibold text-gray-300 mb-3">Questions ({questions.length})</h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {questions.map((q, i) => (
                      <button key={i} type="button"
                        onClick={() => setActiveQIndex(i)}
                        className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all ${
                          activeQIndex === i ? 'bg-primary-500/20 text-primary-300 border border-primary-500/40' : 'text-gray-400 hover:bg-white/5'
                        }`}>
                        <span className="font-medium">Q{i + 1}.</span> {q.text ? q.text.slice(0, 35) + (q.text.length > 35 ? '…' : '') : 'Untitled question'}
                      </button>
                    ))}
                  </div>
                  <button type="button" onClick={addQuestion}
                    className="mt-3 w-full text-sm py-2.5 border-2 border-dashed border-white/20 text-gray-500 hover:border-primary-500/50 hover:text-primary-400 rounded-xl transition-all">
                    + Add Question
                  </button>
                </div>

                {/* Question editor */}
                <div className="lg:col-span-2 glass-card p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-300">Question {activeQIndex + 1}</h3>
                    <button type="button" onClick={() => removeQuestion(activeQIndex)}
                      className="text-xs text-rose-400 hover:text-rose-300 px-2 py-1 rounded-lg hover:bg-rose-400/10 transition-all">
                      🗑 Remove
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">Question Type</label>
                    <select className="input-field text-sm" value={questions[activeQIndex]?.type || 'mcq'}
                      onChange={(e) => updateQuestion(activeQIndex, 'type', e.target.value)}>
                      {QUESTION_TYPES.map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">Question Text *</label>
                    <textarea rows={3} className="input-field resize-none text-sm"
                      placeholder="Enter your question..."
                      value={questions[activeQIndex]?.text || ''}
                      onChange={(e) => updateQuestion(activeQIndex, 'text', e.target.value)} />
                  </div>

                  {/* Options (for non-fill-blank) */}
                  {questions[activeQIndex]?.type !== 'fill-blank' && (
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-2">Options (mark correct with ✓)</label>
                      <div className="space-y-2">
                        {(questions[activeQIndex]?.options || ['', '', '', '']).map((opt, j) => (
                          <div key={j} className="flex items-center gap-2">
                            <button type="button"
                              onClick={() => updateQuestion(activeQIndex, 'correctAnswer', j)}
                              className={`w-7 h-7 rounded-full text-xs font-bold shrink-0 transition-all ${
                                questions[activeQIndex]?.correctAnswer === j ? 'bg-emerald-500 text-white' : 'bg-white/10 text-gray-500 hover:bg-white/20'
                              }`}>
                              {['A','B','C','D'][j]}
                            </button>
                            <input className="input-field text-sm py-2" placeholder={`Option ${j + 1}`}
                              value={opt}
                              onChange={(e) => updateOption(activeQIndex, j, e.target.value)} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1.5">Points</label>
                      <input type="number" min="1" className="input-field text-sm py-2"
                        value={questions[activeQIndex]?.points || 1}
                        onChange={(e) => updateQuestion(activeQIndex, 'points', parseInt(e.target.value))} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1.5">Explanation (optional)</label>
                      <input className="input-field text-sm py-2" placeholder="Why is this correct?"
                        value={questions[activeQIndex]?.explanation || ''}
                        onChange={(e) => updateQuestion(activeQIndex, 'explanation', e.target.value)} />
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-3 flex justify-between">
                  <button type="button" onClick={() => setStep(0)} className="btn-secondary">← Back</button>
                  <button type="button" onClick={() => setStep(2)} className="btn-primary">
                    Next: Preview →
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Preview & Publish */}
            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                className="space-y-5">
                <div className="glass-card p-6 space-y-4">
                  <h2 className="text-xl font-bold text-gray-100">Preview</h2>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><span className="text-gray-500">Title: </span><span className="text-gray-200">{formData.title}</span></div>
                    <div><span className="text-gray-500">Category: </span><span className="text-gray-200">{formData.category}</span></div>
                    <div><span className="text-gray-500">Difficulty: </span><span className="text-gray-200 capitalize">{formData.difficulty}</span></div>
                    <div><span className="text-gray-500">Questions: </span><span className="text-gray-200">{questions.filter(q => q.text).length}</span></div>
                    <div><span className="text-gray-500">Time Limit: </span><span className="text-gray-200">{formData.settings?.timeLimit}s</span></div>
                    <div><span className="text-gray-500">Passing Score: </span><span className="text-gray-200">{formData.settings?.passingScore}%</span></div>
                  </div>
                  {formData.description && (
                    <p className="text-gray-400 text-sm mt-2">{formData.description}</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-3 justify-between">
                  <button type="button" onClick={() => setStep(1)} className="btn-secondary">← Back</button>
                  <div className="flex gap-3">
                    <button type="submit" disabled={isSaving} className="btn-secondary">
                      {isSaving ? '...' : '💾 Save Draft'}
                    </button>
                    <button type="button" disabled={isSaving}
                      onClick={handleSubmit((d) => handleSave(d, true))}
                      className="btn-primary">
                      {isSaving ? '...' : '🚀 Publish Quiz'}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>
    </motion.div>
  );
}
