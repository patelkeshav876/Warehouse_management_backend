const express = require('express');
const router = express.Router();

// Mock user data (replace later with real database query)
router.get('/me', (req, res) => {
  res.json({
    fullName: 'Bravebuddy Azra',
    displayName: 'Bravebuddy',
    email: 'bravebuddy253@gmail.com',
    country: 'India',
    state: 'Chhattisgarh',
    timezone: '(GMT +05:30) India Standard Time (Asia/Kolkata)',
    gender: "I'd prefer not to say",
    mfaEnabled: false,
    emails: [
      { id: 'e1', email: 'bravebuddy253@gmail.com', primary: true, verified: true },
    ],
    phones: [{ id: 'p1', number: '+91 99999 99999', verified: true }],
    sessions: [],
  });
});

module.exports = router;
