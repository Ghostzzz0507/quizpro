const { verifySession } = require('./lib/auth');
const { connectToDatabase } = require('./lib/db');

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Session-Id');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const user = await verifySession(req);
    if (!user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const db = await connectToDatabase();
    const results = await db.collection('quizResults')
      .find({ userId: user.userId })
      .sort({ completedAt: -1 })
      .toArray();

    // Calculate stats
    const totalQuizzes = results.length;
    const avgScore = totalQuizzes > 0
      ? Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / totalQuizzes)
      : 0;
    const bestScore = totalQuizzes > 0
      ? Math.max(...results.map(r => r.percentage))
      : 0;
    const totalCorrect = results.reduce((sum, r) => sum + r.score, 0);
    const totalQuestions = results.reduce((sum, r) => sum + r.totalQuestions, 0);

    // Subject breakdown
    const subjectMap = {};
    results.forEach(r => {
      if (!subjectMap[r.subject]) {
        subjectMap[r.subject] = { count: 0, totalScore: 0, best: 0 };
      }
      subjectMap[r.subject].count++;
      subjectMap[r.subject].totalScore += r.percentage;
      subjectMap[r.subject].best = Math.max(subjectMap[r.subject].best, r.percentage);
    });

    const subjectBreakdown = Object.entries(subjectMap).map(([subject, data]) => ({
      subject,
      quizCount: data.count,
      avgScore: Math.round(data.totalScore / data.count),
      bestScore: data.best
    })).sort((a, b) => b.avgScore - a.avgScore);

    // Recent 10 quizzes
    const recentQuizzes = results.slice(0, 10).map(r => ({
      subject: r.subject,
      module: r.module,
      score: r.score,
      totalQuestions: r.totalQuestions,
      percentage: r.percentage,
      grade: r.grade,
      completedAt: r.completedAt
    }));

    return res.status(200).json({
      stats: {
        totalQuizzes,
        avgScore,
        bestScore,
        totalCorrect,
        totalQuestions
      },
      subjectBreakdown,
      recentQuizzes
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};
