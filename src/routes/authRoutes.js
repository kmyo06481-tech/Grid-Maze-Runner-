
const express = require('express');
const router = express.Router();

const {
  registerUser,
  loginUser,
  logoutUser
} = require('../controllers/userController');

const requireAuth = require('../middleware/requireAuth');

// User Registration
router.post('/register', registerUser);

// User Login
router.post('/login', loginUser);

// Get Current Logged-in User
router.get('/me', requireAuth, (req, res) => {
  return res.json({
    success: true,
    message: 'Authenticated successfully.',
    user: {
      id: req.user.user_id,
      username: req.user.username,
      email: req.user.email
    }
  });
});
// User Logout
router.post('/logout', requireAuth, logoutUser);

module.exports = router;
