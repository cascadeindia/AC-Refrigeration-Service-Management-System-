// Sample data
const users = [
  { id: 1, name: 'Sanu', email: 'sanu@example.com', role: 'Admin' },
  { id: 2, name: 'Mayur', email: 'mayur@example.com', role: 'User' },
];

const getUsers = (req, res) => {
  res.status(200).json({
    status: 'success',
    results: users.length,
    data: { users }
  });
};

const getUserById = (req, res) => {
  const id = parseInt(req.params.id);
  const user = users.find(u => u.id === id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  res.status(200).json({
    status: 'success',
    data: { user }
  });
};

module.exports = { getUsers, getUserById };
