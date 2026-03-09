const { verifySession } = require('../lib/auth');
const { connectToDatabase } = require('../lib/db');

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Session-Id');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const user = await verifySession(req);
    if (!user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const { subject, module, score, totalQuestions, percentage, grade } = req.body;

    if (!subject || module === undefined || score === undefined || !totalQuestions) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const db = await connectToDatabase();
    const result = await db.collection('quizResults').insertOne({
      userId: user.userId,
      username: user.username,
      subject,
      module: Number(module),
      score: Number(score),
      totalQuestions: Number(totalQuestions),
      percentage: Number(percentage),
      grade,
      completedAt: new Date()
    });

    return res.status(201).json({
      success: true,
      resultId: result.insertedId.toString()
    });
  } catch (err) {
    console.error('Quiz submit error:', err);
    return res.status(500).json({ error: 'Server error. Please try again.' });
  }
};
