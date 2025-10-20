function isLoggedIn(req, res, next) {
  if (req.isAuthenticated()) return next(); // deserializeUser already ran
  res.redirect('/api/LOGIN/auth'); // or send 401 if API
}

export { isLoggedIn };