import express from "express";
import fs from "fs";
import path from "path";
import cors from "cors";

const __dirname = path.resolve();
const DATA_FILE = path.join(__dirname, "data.json");

const app = express();
app.use(cors());
app.use(express.json({limit: "5mb"}));

function readData(){
  try {
    if(!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify({}));
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(raw || "{}");
  } catch(e){
    console.error("Read data error", e);
    return {};
  }
}
function writeData(d){
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(d, null, 2), "utf8");
    return true;
  } catch(e){
    console.error("Write data error", e);
    return false;
  }
}

// Get item by key
app.get("/api/item/:key", (req, res) => {
  const key = req.params.key;
  const data = readData();
  if (!(key in data)) return res.status(404).json({ error: "Not found" });
  return res.json(data[key]);
});

// Save item by key (replace value)
app.post("/api/item/:key", (req, res) => {
  const key = req.params.key;
  const body = req.body;
  const data = readData();
  data[key] = body;
  writeData(data);
  return res.json({ message: "Saved", key });
});

// Delete item by key
app.delete("/api/item/:key", (req, res) => {
  const key = req.params.key;
  const data = readData();
  if (key in data) {
    delete data[key];
    writeData(data);
  }
  return res.json({ message: "Deleted (if existed)", key });
});

// Health
app.get("/api/health", (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Stockify backend running on http://localhost:${PORT}`));