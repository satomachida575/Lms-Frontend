import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { studentApi } from '@lms/api-client';
import type { QuizQuestion, QuizAttempt } from '@lms/api-client';

interface QuizMeta {
  id: string;
  title: string;
  passing_score: number;
  time_limit_seconds: number | null;
}

export function QuizPage() {
  const [searchParams] = useSearchParams();
  const lessonId = searchParams.get('lessonId') ?? '';
  const enrollmentId = searchParams.get('enrollmentId') ?? '';
  const navigate = useNavigate();

  const [quizMeta, setQuizMeta] = useState<QuizMeta | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  // answers: question_id → selected answer_id (single choice)
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ attempt: QuizAttempt; score: number; is_passed: boolean } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!lessonId) return;
    studentApi.getQuiz(lessonId)
      .then((r) => {
        setQuizMeta(r.data.data.quiz);
        setQuestions(r.data.data.questions);
      })
      .catch(() => setError('Không tìm thấy bài kiểm tra.'))
      .finally(() => setLoading(false));
  }, [lessonId]);

  const handleSelect = (questionId: string, answerId: string) => {
    setAnswers((a) => ({ ...a, [questionId]: answerId }));
  };

  const handleSubmit = async () => {
    if (!quizMeta || !enrollmentId) {
      setError('Thiếu thông tin enrollment. Vui lòng quay lại bài học.');
      return;
    }
    const answerList = questions.map((q) => ({
      question_id: q.id,
      selected_answer_ids: answers[q.id] ? [answers[q.id]] : [],
    }));
    const unanswered = answerList.filter((a) => a.selected_answer_ids.length === 0);
    if (unanswered.length > 0) {
      setError('Vui lòng trả lời tất cả câu hỏi trước khi nộp bài.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await studentApi.submitQuiz(quizMeta.id, enrollmentId, answerList);
      setResult(res.data.data);
    } catch {
      setError('Nộp bài thất bại. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Đang tải bài kiểm tra...</div>;
  if (!quizMeta) return <div className="text-center py-16 text-red-500">{error || 'Không tìm thấy bài kiểm tra.'}</div>;

  if (result) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className={`card text-center py-8 ${result.is_passed ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
          <div className="text-5xl mb-4">{result.is_passed ? '🏆' : '😅'}</div>
          <h1 className="text-2xl font-bold text-gray-900" data-testid="quiz-result-title">
            {result.is_passed ? 'Chúc mừng!' : 'Chưa đạt'}
          </h1>
          <p className="text-4xl font-bold mt-3 text-gray-900" data-testid="quiz-score">{result.score}%</p>
          <p className="text-gray-600 mt-1">Điểm đạt: {quizMeta.passing_score}%</p>
          <p className={`mt-2 font-semibold ${result.is_passed ? 'text-green-700' : 'text-red-700'}`} data-testid="quiz-pass-status">
            {result.is_passed ? 'ĐẠT' : 'CHƯA ĐẠT'}
          </p>
        </div>
        <button onClick={() => navigate(-1)} className="btn-outline w-full">← Quay lại bài học</button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{quizMeta.title}</h1>
        <p className="text-gray-500 text-sm mt-1">
          {questions.length} câu hỏi • Điểm đạt: {quizMeta.passing_score}%
          {quizMeta.time_limit_seconds && ` • Thời gian: ${Math.floor(quizMeta.time_limit_seconds / 60)} phút`}
        </p>
      </div>

      <div className="space-y-6" data-testid="quiz-questions">
        {questions.map((q, idx) => (
          <div key={q.id} className="card">
            <p className="font-medium text-gray-900 mb-4">{idx + 1}. {q.question_text}</p>
            <div className="space-y-2">
              {q.answers.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    answers[q.id] === opt.id
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name={q.id}
                    value={opt.id}
                    checked={answers[q.id] === opt.id}
                    onChange={() => handleSelect(q.id, opt.id)}
                    className="accent-primary-600"
                    data-testid={`option-${opt.id}`}
                  />
                  <span className="text-sm">{opt.answer_text}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      {error && <p className="text-red-600 text-sm text-center">{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={submitting || Object.keys(answers).length < questions.length}
        className="btn-primary w-full"
        data-testid="submit-quiz"
      >
        {submitting ? 'Đang nộp bài...' : `Nộp bài (${Object.keys(answers).length}/${questions.length})`}
      </button>
    </div>
  );
}
