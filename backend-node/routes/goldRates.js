import { Router } from 'express';
import db from '../config/database.js';
import { jsonResponse } from '../utils/helpers.js';

const router = Router();

const fallbackRates = [
  { id: 1, metal: '24K Gold', purity: '999', price: '₹7,150/g' },
  { id: 2, metal: '22K Gold', purity: '916', price: '₹6,580/g' },
  { id: 3, metal: '18K Gold', purity: '750', price: '₹5,410/g' },
  { id: 4, metal: 'Silver', purity: '999', price: '₹92/g' },
  { id: 5, metal: 'Platinum', purity: '950', price: '₹2,650/g' },
];

router.get('/', async (req, res) => {
  try {
    const { data: rows, error } = await db.from('gold_rates').select('*').order('id', { ascending: true });
    if (error) throw error;
    return jsonResponse(res, { success: true, rates: rows });
  } catch (err) {
    console.warn('Supabase unavailable for gold-rates, using fallback:', err.message);
    return jsonResponse(res, { success: true, rates: fallbackRates });
  }
});

export default router;
