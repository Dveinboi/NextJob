import express from 'express';
import { supabase } from '../config/supabase.js';

const router = express.Router();

// Auto-confirm user email via Supabase Admin API
router.post('/confirm-email', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const { data: usersData, error: listError } = await supabase.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });

    if (listError) throw listError;

    const user = usersData.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { data: updated, error: updateError } = await supabase.auth.admin.updateUserById(
      user.id,
      { email_confirm: true }
    );

    if (updateError) throw updateError;

    return res.status(200).json({
      success: true,
      message: 'Email confirmed successfully.',
      user: { id: user.id, email: user.email },
    });
  } catch (err) {
    console.error('Error confirming email:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
