const { Client } = require('@elastic/elasticsearch');

const client = new Client({
  node: process.env.ES_URL, // hoặc http://<IP_SERVER>:9200
  auth: { apiKey: process.env.ES_API_KEY}
});

module.exports = client;
