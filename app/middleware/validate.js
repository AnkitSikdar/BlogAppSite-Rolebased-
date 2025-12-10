const Joi = require('joi');

const validateRegister = (req, res, next) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    username: Joi.string().min(3).required(),
    password: Joi.string().min(6).required(),
  });
  const { error } = schema.validate(req.body);
  if (error) {
    req.flash('error', error.details[0].message);
    return res.redirect('/register');
  }
  next();
};

const validateLogin = (req, res, next) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  });
  const { error } = schema.validate(req.body);
  if (error) {
    req.flash('error', error.details[0].message);
    return res.redirect('/login');
  }
  next();
};

const validateArticle = (req, res, next) => {
  const schema = Joi.object({
    title: Joi.string().required(),
    category: Joi.string().required(),
    content: Joi.string().required(),
    status: Joi.string().valid('Published', 'Unpublished').required(),
  });
  const { error } = schema.validate(req.body);
  if (error) {
    req.flash('error', error.details[0].message);
    return res.redirect(req.originalUrl);
  }
  next();
};

const validateCategory = (req, res, next) => {
  const schema = Joi.object({
    name: Joi.string().required(),
  });
  const { error } = schema.validate(req.body);
  if (error) {
    req.flash('error', error.details[0].message);
    return res.redirect('/admin/categories');
  }
  next();
};

module.exports = { validateRegister, validateLogin, validateArticle, validateCategory };