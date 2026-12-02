const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = 3000;
const USERNAME = "nupoviDbPr5g";
const API_KEY = "dev-055ca296-ee47-11f1-ae2e-06ffe99243bd";
const MARGIN_UNTUNG = 1000;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml"
};

function buatSign(suffix) {
  return crypto
    .createHash("md5")
    .update(USERNAME + API_KEY + suffix)
    .digest("hex");
}

function serveStaticFile(reqPath, res) {
  const cleanPath = reqPath === "/" ? "/index.html" : reqPath.split("?")[0];
  const filePath = path.join(__dirname, cleanPath);

  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end("Akses ditolak");
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("File tidak ditemukan");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream"
    });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === "GET" && req.url === "/api/products/ff") {
    (async () => {
      try {
        const dgRes = await fetch("https://api.digiflazz.com/v1/price-list", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            cmd: "prepaid",
            username: USERNAME,
            sign: buatSign("pricelist")
          })
        });

        const dgJson = await dgRes.json();
        const allProducts = Array.isArray(dgJson.data) ? dgJson.data : [];

        const ffProducts = allProducts
          .filter(
            (item) =>
              item.brand &&
              item.brand.toLowerCase().includes("free fire") &&
              item.buyer_product_status === true &&
              item.seller_product_status === true
          )
          .sort((a, b) => a.price - b.price)
          .map((item) => ({
            sku: item.buyer_sku_code,
            name: item.product_name,
            modal: item.price,
            price: item.price + MARGIN_UNTUNG
          }));

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ products: ffProducts }));
      } catch (err) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: err.message }));
      }
    })();
    return;
  }

  if (req.method === "POST" && req.url === "/api/topup") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", async () => {
      try {
        const { buyer_sku_code, customer_no, ref_id } = JSON.parse(body);

        if (!buyer_sku_code || !customer_no || !ref_id) {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ message: "Player ID dan nominal wajib diisi." }));
          return;
        }

        const dgRes = await fetch("https://api.digiflazz.com/v1/transaction", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: USERNAME,
            buyer_sku_code,
            customer_no,
            ref_id,
            sign: buatSign(ref_id)
          })
        });

        const dgJson = await dgRes.json();
        const data = dgJson.data || {};

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            status: data.status || "Diproses",
            message: data.message || "Permintaan dikirim",
            sn: data.sn || "-",
            ref_id: data.ref_id || ref_id
          })
        );
      } catch (err) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: err.message }));
      }
    });
    return;
  }

  serveStaticFile(req.url, res);
});

server.listen(PORT, () => {
  console.log(`Web & API TopUp berjalan di http://localhost:${PORT}`);
});
