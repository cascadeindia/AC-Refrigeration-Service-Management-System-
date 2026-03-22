// controllers/healthController.js
const getHealth = (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Server is healthy and running smoothly',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
};

module.exports = { getHealth };
