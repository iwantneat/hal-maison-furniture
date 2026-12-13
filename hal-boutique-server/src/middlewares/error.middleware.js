export function notFoundHandler(req, res) {
  res.status(404).json({
    status: 404,
    message: `Không tìm thấy API endpoint: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  console.error('[HAL MAISON Server Error]:', err);
  const status = err.status || 500;
  res.status(status).json({
    status,
    message: err.message || 'Lỗi hệ thống máy chủ HAL MAISON.',
  });
}
