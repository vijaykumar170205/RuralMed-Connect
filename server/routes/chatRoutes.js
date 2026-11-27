const express = require('express');
const router = express.Router();
const {
  getOrCreateConversation,
  getMyConversations,
  sendMessage,
  getMessages,
} = require('../controllers/chatController');
const { protect } = require('../middleware/auth');

router.post('/conversations', protect, getOrCreateConversation);
router.get('/conversations', protect, getMyConversations);
router.post('/messages', protect, sendMessage);
router.get('/messages/:conversationId', protect, getMessages);

module.exports = router;
