const clientOrigins = new Set([
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL
].filter(Boolean));

if (process.env.NODE_ENV !== 'production') {
  clientOrigins.add('http://localhost:5173');
  clientOrigins.add('http://localhost:5174');
}

module.exports = [...clientOrigins];
