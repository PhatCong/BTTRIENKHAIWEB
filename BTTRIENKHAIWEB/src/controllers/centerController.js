import center from '../data/center.js';

export function getCenter(_req, res) {
  return res.status(200).json({ success: true, data: center });
}
