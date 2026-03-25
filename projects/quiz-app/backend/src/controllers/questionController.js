const Question = require('../models/Question');
const Quiz = require('../models/Quiz');
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// helper: check if the requesting user owns the quiz
const isQuizOwner = (quiz, user) =>
  quiz.creator.toString() === user._id.toString() || user.role === 'admin';

const addQuestion = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    if (!isQuizOwner(quiz, req.user)) return res.status(403).json({ message: 'Not authorized' });

    const question = await Question.create({ ...req.body, quiz: quiz._id });
    quiz.questions.push(question._id);
    await quiz.save();

    res.status(201).json({ question });
  } catch (err) {
    res.status(500).json({ message: 'Failed to add question', error: err.message });
  }
};

const updateQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id).populate('quiz');
    if (!question) return res.status(404).json({ message: 'Question not found' });
    if (!isQuizOwner(question.quiz, req.user)) return res.status(403).json({ message: 'Not authorized' });

    Object.assign(question, req.body);
    await question.save();
    res.json({ question });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update question', error: err.message });
  }
};

const deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id).populate('quiz');
    if (!question) return res.status(404).json({ message: 'Question not found' });
    if (!isQuizOwner(question.quiz, req.user)) return res.status(403).json({ message: 'Not authorized' });

    // remove reference from parent quiz
    await Quiz.findByIdAndUpdate(question.quiz._id, { $pull: { questions: question._id } });
    await question.deleteOne();
    res.json({ message: 'Question deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete question', error: err.message });
  }
};

const reorderQuestions = async (req, res) => {
  try {
    // expect body: { order: [{ id, order }] }
    const { order } = req.body;
    if (!Array.isArray(order)) return res.status(400).json({ message: 'order must be an array' });

    const ops = order.map(({ id, order: pos }) =>
      Question.findByIdAndUpdate(id, { order: pos })
    );
    await Promise.all(ops);
    res.json({ message: 'Questions reordered' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to reorder questions', error: err.message });
  }
};

const uploadMedia = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    // upload buffer to Cloudinary
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'quizmaster/questions', resource_type: 'auto' },
        (error, result) => (error ? reject(error) : resolve(result))
      );
      stream.end(req.file.buffer);
    });

    res.json({ url: result.secure_url, type: result.resource_type });
  } catch (err) {
    res.status(500).json({ message: 'Upload failed', error: err.message });
  }
};

module.exports = { addQuestion, updateQuestion, deleteQuestion, reorderQuestions, uploadMedia };
