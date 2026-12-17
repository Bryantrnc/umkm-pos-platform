/**
 * Middleware Otorisasi Berbasis Peran / RBAC (REQ-F-01)
 * PIC: Bryan Terence (42430044) - WP 5.2.1
 */
function authorize() {
  const allowedRoles = Array.prototype.slice.call(arguments);
  return function (req, res, next) {
    if (!req.user) {
      return res.status(401).json({ message: 'Autentikasi diperlukan.' });
    }
    if (allowedRoles.indexOf(req.user.role) === -1) {
      return res.status(403).json({
        code: 'FORBIDDEN_RBAC',
        message: '403 Forbidden: Akun berperan ' + req.user.role + ' tidak memiliki hak akses ke fitur ini.'
      });
    }
    return next();
  };
}

module.exports = { authorize };
