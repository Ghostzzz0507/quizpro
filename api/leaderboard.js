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
    const db = await connectToDatabase();

    // Overall leaderboard - top 20 by average score (min 1 quiz)
    const pipeline = [
      {
        $group: {
          _id: '$username',
          avgScore: { $avg: '$percentage' },
          totalQuizzes: { $sum: 1 },
          bestScore: { $max: '$percentage' },
          totalCorrect: { $sum: '$score' }
        }
      },
      { $match: { totalQuizzes: { $gte: 1 } } },
      { $sort: { avgScore: -1 } },
      { $limit: 20 },
      {
        $project: {
          _id: 0,
          username: '$_id',
          avgScore: { $round: ['$avgScore', 0] },
          totalQuizzes: 1,
          bestScore: 1,
          totalCorrect: 1
        }
      }
    ];

    const overall = await db.collection('quizResults').aggregate(pipeline).toArray();

    // Subject-wise top 5
    const subjectPipeline = [
      {
        $group: {
          _id: { username: '$username', subject: '$subject' },
          avgScore: { $avg: '$percentage' },
          quizCount: { $sum: 1 },
          bestScore: { $max: '$percentage' }
        }
      },
      { $sort: { avgScore: -1 } },
      {
        $group: {
          _id: '$_id.subject',
          topUsers: {
            $push: {
              username: '$_id.username',
              avgScore: { $round: ['$avgScore', 0] },
              quizCount: '$quizCount',
              bestScore: '$bestScore'
            }
          }
        }
      },
      {
        $project: {
          _id: 0,
          subject: '$_id',
          topUsers: { $slice: ['$topUsers', 5] }
        }
      },
      { $sort: { subject: 1 } }
    ];

    const bySubject = await db.collection('quizResults').aggregate(subjectPipeline).toArray();

    // Recent global activity (last 10 quizzes)
    const recentActivity = await db.collection('quizResults')
      .find({})
      .sort({ completedAt: -1 })
      .limit(10)
      .project({
        _id: 0,
        username: 1,
        subject: 1,
        module: 1,
        percentage: 1,
        grade: 1,
        completedAt: 1
      })
      .toArray();

    return res.status(200).json({
      overall,
      bySubject,
      recentActivity
    });
  } catch (err) {
    console.error('Leaderboard error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};
