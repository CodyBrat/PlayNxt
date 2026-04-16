const express = require('express');
const router = express.Router();
const swaggerSpec = require('../docs/swagger');

router.get('/swagger.json', (req, res) => { res.json(swaggerSpec); });

router.get('/', (req, res) => {
  res.send(`<!DOCTYPE html><html><head><title>PlayNxt API Docs</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" /></head>
  <body><div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>SwaggerUIBundle({url:'/api/docs/swagger.json',dom_id:'#swagger-ui',deepLinking:true});</script>
  </body></html>`);
});

module.exports = router;
