export function getHealth(_req, res) {
  return res.status(200).json({
    success: true,
    status: 'ok',
    message: 'Server đang hoạt động.'
  });
}
