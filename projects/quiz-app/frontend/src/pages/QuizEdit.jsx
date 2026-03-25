import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useToast } from '../contexts/ToastContext';
import { getQuizById, updateQuiz } from '../services/quizService';
import { CATEGORIES, DIFFICULTIES } from '../utils/constants';

export default function QuizEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [quiz, setQuiz] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '', description: '', category: '', difficulty: '', tags: '', thumbnail: '',
    settings: { timeLimit: 300, passingScore: 60, shuffleQuestions: false, showInstantFeedback: false, isPublic: true }
  });

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getQuizById(id);
        const q = data.quiz || data;
        setQuiz(q);
        setFormData({
          title: q.title || '',
          description: q.description || '',
          category: q.category || CATEGORIES[0],
          difficulty: q.difficulty || 'medium',
          tags: (q.tags || []).join(', '),
          thumbnail: q.thumbnail || '',
          settings: { ...q.settings, isPublic: q.isPublic !== false }
        });
      } catch {
        toast.error('Failed to load quiz.');
        navigate('/browse');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [id]);

  const handleChange = (field, value) => {
    if (field.startsWith('settings.')) {
      const key = field.replace('settings.', '');
      setFormData(prev => ({ ...prev, settings: { ...prev.settings, [key]: value } }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const payload = {
        ...formData,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
      };
      await updateQuiz(id, payload);
      toast.success('Quiz updated!');
      navigate(`/quiz/${id}`);
    } catch {
      toast.error('Failed to update quiz.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-100 mb-6">Edit Quiz</h1>
        <div className="glass-card p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Title</label>
            <input className="input-field" value={formData.title} onChange={e => handleChange('title', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Description</label>
            <textarea rows={3} className="input-field resize-none" value={formData.description}
              onChange={e => handleChange('description', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Category</label>
              <select className="input-field" value={formData.category} onChange={e => handleChange('category', e.target.value)}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Difficulty</label>
              <select className="input-field" value={formData.difficulty} onChange={e => handleChange('difficulty', e.target.value)}>
                {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Tags (comma-separated)</label>
            <input className="input-field" value={formData.tags} onChange={e => handleChange('tags', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Thumbnail URL</label>
            <input className="input-field" value={formData.thumbnail} onChange={e => handleChange('thumbnail', e.target.value)} />
          </div>

          <div className="border-t border-white/10 pt-4 space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Time Limit (s)</label>
                <input type="number" className="input-field" value={formData.settings.timeLimit}
                  onChange={e => handleChange('settings.timeLimit', parseInt(e.target.value))} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Passing Score (%)</label>
                <input type="number" className="input-field" value={formData.settings.passingScore}
                  onChange={e => handleChange('settings.passingScore', parseInt(e.target.value))} />
              </div>
            </div>
            <div className="flex flex-wrap gap-5">
              {[
                { key: 'shuffleQuestions', label: 'Shuffle Questions' },
                { key: 'showInstantFeedback', label: 'Instant Feedback' },
                { key: 'isPublic', label: 'Public Quiz' },
              ].map(({ key, label }) => (
                <label key={key} className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="accent-primary-500"
                    checked={formData.settings[key] || false}
                    onChange={e => handleChange(`settings.${key}`, e.target.checked)} />
                  <span className="text-sm text-gray-400">{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <button onClick={() => navigate(`/quiz/${id}`)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} disabled={isSaving} className="btn-primary disabled:opacity-60">
              {isSaving ? 'Saving...' : '💾 Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
