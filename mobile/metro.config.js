const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Increase timeout for bundling
config.server = {
  ...config.server,
  enhanceMiddleware: (middleware) => {
    return (req, res, next) => {
      // Increase timeout for requests
      req.setTimeout(300000); // 60 seconds
      res.setTimeout(300000); // 60 seconds
      return middleware(req, res, next);
    };
  },
};

// Increase resolver timeout
config.resolver = {
  ...config.resolver,
  resolverMainFields: ['react-native', 'browser', 'main'],
};

module.exports = config;