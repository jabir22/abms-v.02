export const authCheck = (req, res, next) => {
  if (req.session?.loggedIn && req.session?.user) next();
  else res.redirect('/login');
};
