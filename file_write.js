const http = require('http');
const fs = require('fs').promises;
const path = require('path');

const port = process.argv[2];

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/data') {
    let body = '';
    
    req.on('data', chunk => { body += chunk.toString(); });
    
    req.on('end', async () => {
      try {
        // Проверка на валидность JSON перед записью
        JSON.parse(body); 

        const filePath = path.join(process.cwd(), 'data.json');
        await fs.writeFile(filePath, body, 'utf-8');

        res.writeHead(200);
        res.end();
      } catch (err) {
        // Если JSON невалиден — статус 400
        res.writeHead(400);
        res.end();
      }
    });
  } else {
    res.writeHead(404);
    res.end();
  }
});

server.listen(port);