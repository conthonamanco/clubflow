// One line per request: method, path and status, as the PA#3 mock printed.
export function requestLog(req, res, next) {
  res.on('finish', () => console.log(req.method, req.originalUrl.split('?')[0], res.statusCode));
  next();
}
