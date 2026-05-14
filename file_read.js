const http = require('http');
const fs = require('fs');

const port = process.argv[2] || 3000;

const server = http.createServer((req, res) => {
  // Тільки потрібний маршрут
  if (req.method === 'GET' && req.url === '/data') {
    fs.readFile('data.json', 'utf8', (err, fileContent) => {
      if (err) {
        // Помилка читання файлу (наприклад, немає файлу)
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Failed to read data.json' }));
        return;
      }

      // Перевіряємо, чи валідний JSON
      let data;
      try {
        data = JSON.parse(fileContent);
      } catch (parseErr) {
        // Невалідний JSON
        res.statusCode = 400;           // або 500 — обидва приймаються
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Invalid JSON in data.json' }));
        return;
      }

      // Успішний випадок
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(data));
    });
  } else {
    // На всі інші запити — 404 (не обов’язково, але рекомендовано)
    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

server.listen(port, () => {
  console.log(`Server running on http://127.0.0.1:${port}`);
});