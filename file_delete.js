const http = require('http');
const fs = require('fs');
const path = require('path');

const port = process.argv[2] || 3000;
const DATA_FILE = path.join(process.cwd(), 'data.json');

const server = http.createServer((req, res) => {
  const urlParts = req.url.split('/');
  const id = parseInt(urlParts[2]);

  // Перевіряємо метод DELETE та шлях /data/:id
  if (req.method === 'DELETE' && urlParts[1] === 'data' && !isNaN(id)) {
    
    // 1. Читаємо файл (status 500, якщо файлу немає)
    fs.readFile(DATA_FILE, 'utf8', (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Internal Server Error' }));
      }

      // 2. Парсимо вміст (status 400, якщо JSON у файлі битий)
      let items;
      try {
        items = JSON.parse(content);
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Malformed JSON in file' }));
      }

      // 3. Перевіряємо, чи існує об'єкт з таким ID
      const exists = items.some(item => item.id === id);
      if (!exists) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Not Found' }));
      }

      // 4. Фільтруємо масив (залишаємо всі елементи, крім того, чий ID збігається)
      const filteredItems = items.filter(item => item.id !== id);

      // 5. Записуємо оновлений масив назад у файл
      fs.writeFile(DATA_FILE, JSON.stringify(filteredItems, null, 2), (writeErr) => {
        if (writeErr) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Write Error' }));
        }

        // Повертаємо 200 та пустий об'єкт або підтвердження
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Deleted successfully' }));
      });
    });
  } else {
    // Всі інші запити
    res.writeHead(404);
    res.end();
  }
});

server.listen(port);