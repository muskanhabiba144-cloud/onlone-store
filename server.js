const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

// Images (Base64) aur data handling ke liye limit
app.use(express.json({ limit: '50mb' })); 
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(path.join(__dirname))); 

// 1. Website ka Main Page (Storefront)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// 2. Admin Page ka Route
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// 3. Products ka data nikalne ke liye API
app.get('/get-products', (req, res) => {
    if (fs.existsSync('products.json')) {
        const data = fs.readFileSync('products.json');
        res.json(JSON.parse(data));
    } else {
        res.json([]); 
    }
});

// 4. Naya product save karne ke liye API
app.post('/save-product', (req, res) => {
    let products = [];
    if (fs.existsSync('products.json')) {
        try {
            products = JSON.parse(fs.readFileSync('products.json'));
        } catch (e) {
            products = [];
        }
    }
    products.push(req.body);
    fs.writeFileSync('products.json', JSON.stringify(products, null, 2));
    res.send({ success: true, message: "Product saved!" });
});

// 5. PRODUCT DELETE KARNE KE LIYE ROUTE
app.post('/delete-product', (req, res) => {
    const productId = req.body.id;
    if (fs.existsSync('products.json')) {
        let products = JSON.parse(fs.readFileSync('products.json'));
        const updatedProducts = products.filter(p => p.id !== productId);
        
        fs.writeFileSync('products.json', JSON.stringify(updatedProducts, null, 2));
        res.json({ success: true, message: "Product deleted successfully!" });
    } else {
        res.status(404).json({ success: false, message: "Products file not found!" });
    }
});

// --- RAILWAY & LOCAL PORT CONFIGURATION ---
// Railway hamesha process.env.PORT provide karta hai, agar wo na mile to 3000 use hoga.
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`-----------------------------------------`);
    console.log(`✅ Server Successfully Started!`);
    console.log(`🚀 Live Port: ${PORT}`);
    console.log(`🏠 Store:  http://localhost:${PORT}`);
    console.log(`⚙️  Admin:  http://localhost:${PORT}/admin`);
    console.log(`-----------------------------------------`);
})
module.exports = app;