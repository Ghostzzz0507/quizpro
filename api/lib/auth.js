const { connectToDatabase } = require('./db');
const { ObjectId } = require('mongodb');

async function verifySession(req) {
  const sessionId = req.headers['x-session-id'];
  if (!sessionId) return null;

  const db = await connectToDatabase();
  const session = await db.collection('sessions').findOne({
    _id: new ObjectId(sessionId),
    expiresAt: { $gt: new Date() }
  });

  if (!session) return null;

  const user = await db.collection('users').findOne({ _id: session.userId });
  if (!user) return null;

  return { userId: user._id, username: user.username };
}

module.exports = { verifySession };
