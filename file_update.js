const http = require('http');
const fs = require('fs');
const path = require('path');

const port = process.argv[2] || 3000;
const DATA_FILE = path.join(process.cwd(), 'data.json');

const server = http.createServer((req, res) => {
  const urlParts = req.url.split('/'); // Розбиваємо /data/2 на ['', 'data', '2']
  const id = parseInt(urlParts[2]);

  if (req.method === 'PUT' && urlParts[1] === 'data' && !isNaN(id)) {
    let body = '';

    req.on('data', chunk => { body += chunk.toString(); });

    req.on('end', () => {
      // 1. Перевірка на валідність вхідного JSON (status 400)
      let updateData;
      try {
        updateData = JSON.parse(body);
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Malformed JSON' }));
      }

      // 2. Читання файлу (status 500 якщо файлу немає)
      fs.readFile(DATA_FILE, 'utf8', (err, content) => {
        if (err) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Internal Server Error' }));
        }

        let items;
        try {
          items = JSON.parse(content);
        } catch (e) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'File data is corrupt' }));
        }

        // 3. Пошук індексу елемента за ID
        const index = items.findIndex(item => item.id === id);

        if (index === -1) {
          // Якщо id не знайдено (status 404)
          res.writeHead(404, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Not Found' }));
        }

        // 4. Оновлення даних (зберігаємо id, міняємо інше)
        items[index] = { ...items[index], ...updateData, id };

        // 5. Запис оновленого масиву назад у файл
        fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), (writeErr) => {
          if (writeErr) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: 'Write Error' }));
          }

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(items[index]));
        });
      });
    });
  } else {
    res.writeHead(404);
    res.end();
  }
});

server.listen(port);