const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const DB_BOOKS = path.join(__dirname, 'books.json');
const DB_PRODUCTS = path.join(__dirname, 'products.json');

[DB_BOOKS, DB_PRODUCTS].forEach(file => {
    if (!fs.existsSync(file)) fs.writeFileSync(file, '[]', 'utf-8');
});

function readJSON(filePath) {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}
function writeJSON(filePath, data) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

function parseBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try { resolve(JSON.parse(body)); }
            catch { reject(); }
        });
    });
}

const server = http.createServer(async (req, res) => {
    try {
        if (req.url.startsWith('/books')) {
            const books = readJSON(DB_BOOKS);
            const idMatch = req.url.match(/^\/books\/([\w\d]+)$/);
            
            if (req.url === '/books' && req.method === 'GET') {
                res.writeHead(200, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify(books));
            }
            else if (idMatch && req.method === 'GET') {
                const book = books.find(b => b.id === idMatch[1]);
                if (!book) return res.writeHead(404, { 'Content-Type': 'application/json' }), res.end(JSON.stringify({ message: "Kitob topilmadi" }));
                return res.end(JSON.stringify(book));
            }
            else if (req.url === '/books' && req.method === 'POST') {
                const body = await parseBody(req).catch(() => null);
                if (!body || !body.title || !body.author || !body.year) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    return res.end(JSON.stringify({ message: "Ma'lumotlar toliq emas" }));
                }
                const newBook = { id: generateId(), ...body };
                books.push(newBook);
                writeJSON(DB_BOOKS, books);
                res.writeHead(201, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify(newBook));
            }
            else if (idMatch && req.method === 'PUT') {
                const body = await parseBody(req).catch(() => null);
                if (!body || !body.title || !body.author || !body.year) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    return res.end(JSON.stringify({ message: "Ma'lumotlar toliq emas" }));
                }
                const idx = books.findIndex(b => b.id === idMatch[1]);
                if (idx === -1) return res.writeHead(404, { 'Content-Type': 'application/json' }), res.end(JSON.stringify({ message: "Kitob topilmadi" }));
                books[idx] = { id: idMatch[1], ...body };
                writeJSON(DB_BOOKS, books);
                return res.end(JSON.stringify(books[idx]));
            }
            else if (idMatch && req.method === 'DELETE') {
                const idx = books.findIndex(b => b.id === idMatch[1]);
                if (idx === -1) return res.writeHead(404, { 'Content-Type': 'application/json' }), res.end(JSON.stringify({ message: "Kitob topilmadi" }));
                books.splice(idx, 1);
                writeJSON(DB_BOOKS, books);
                return res.end(JSON.stringify({ message: "Kitob ochirildi" }));
            }
        }
        else if (req.url.startsWith('/products')) {
            const products = readJSON(DB_PRODUCTS);
            const idMatch = req.url.match(/^\/products\/([\w\d]+)$/);
            
            if (req.url === '/products' && req.method === 'GET') {
                res.writeHead(200, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify(products));
            }
            else if (idMatch && req.method === 'GET') {
                const product = products.find(p => p.id === idMatch[1]);
                if (!product) return res.writeHead(404, { 'Content-Type': 'application/json' }), res.end(JSON.stringify({ message: "Mahsulot topilmadi" }));
                return res.end(JSON.stringify(product));
            }
            else if (req.url === '/products' && req.method === 'POST') {
                const body = await parseBody(req).catch(() => null);
                if (!body || !body.name || !body.price || !body.quantity) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    return res.end(JSON.stringify({ message: "Ma'lumotlar toliq emas" }));
                }
                const newProduct = { id: generateId(), ...body };
                products.push(newProduct);
                writeJSON(DB_PRODUCTS, products);
                res.writeHead(201, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify(newProduct));
            }
            else if (idMatch && req.method === 'PUT') {
                const body = await parseBody(req).catch(() => null);
                if (!body || !body.name || !body.price || !body.quantity) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    return res.end(JSON.stringify({ message: "Ma'lumotlar toliq emas" }));
                }
                const idx = products.findIndex(p => p.id === idMatch[1]);
                if (idx === -1) return res.writeHead(404, { 'Content-Type': 'application/json' }), res.end(JSON.stringify({ message: "Mahsulot topilmadi" }));
                products[idx] = { id: idMatch[1], ...body };
                writeJSON(DB_PRODUCTS, products);
                return res.end(JSON.stringify(products[idx]));
            }
            else if (idMatch && req.method === 'DELETE') {
                const idx = products.findIndex(p => p.id === idMatch[1]);
                if (idx === -1) return res.writeHead(404, { 'Content-Type': 'application/json' }), res.end(JSON.stringify({ message: "Mahsulot topilmadi" }));
                products.splice(idx, 1);
                writeJSON(DB_PRODUCTS, products);
                return res.end(JSON.stringify({ message: "Mahsulot ochirildi" }));
            }
        }
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: "Sahifa topilmadi" }));
    } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: "Server xatosi" }));
    }
});

server.listen(PORT, () => {
    console.log(`Server http://localhost:${PORT} `);
});
