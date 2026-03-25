import { useState, useCallback } from 'react';
import { getQuizzes, getQuizById } from '../services/quizService';

export function useQuiz() {
  const [quizzes, setQuizzes] = useState([]);
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 });

  const fetchQuizzes = useCallback(async (params = {}) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getQuizzes(params);
      setQuizzes(data.quizzes || data.data || []);
      if (data.pagination) setPagination(data.pagination);
    } catch (err) {
      setError(err.message || 'Failed to fetch quizzes');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchQuiz = useCallback(async (id) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getQuizById(id);
      setCurrentQuiz(data.quiz || data);
      return data.quiz || data;
    } catch (err) {
      setError(err.message || 'Failed to fetch quiz');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { quizzes, currentQuiz, isLoading, error, pagination, fetchQuizzes, fetchQuiz };
}
