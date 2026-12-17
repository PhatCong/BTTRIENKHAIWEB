import HttpError from '../utils/HttpError.js';

// Express identifies error middleware by its four arguments.
export default function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof HttpError) {
    return res.status(error.statusCode).json({ success: false, message: error.message });
  }
  if (error instanceof URIError) {
    return res.status(400).json({ success: false, message: 'URL không hợp lệ.' });
  }
  console.error('[server:error]', error);
  return res.status(500).json({
    success: false,
    message: 'Lỗi máy chủ. Vui lòng thử lại sau.'
  });
}
