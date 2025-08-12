require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
let mongoose = require("mongoose");
let bodyParser = require("body-parser");
let dns = require("dns");
let urlParser = require("url");
// Basic Configuration
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(bodyParser.urlencoded({ extended: false }));

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const urlSchema = new mongoose.Schema({
  longUrl: String,
  shortUrl: String,
});

UrlModel = mongoose.model("Url", urlSchema);

var counter = 100;

app.use(cors());

app.use("/public", express.static(`${process.cwd()}/public`));

app.get("/", function (req, res) {
  res.sendFile(process.cwd() + "/views/index.html");
});

app.get("/api/shorturl/:number", (req, res) => {
  const urlParams = req.params.number;
  UrlModel.findOne({ shortUrl: urlParams }, (err, data) => {
    if (err) return console.error(err);
    res.redirect(data.longUrl);
  });
});

app.post("/api/shorturl", function (req, res) {
  const url = req.body.url;
  dns.lookup(urlParser.parse(url).hostname, (err, address) => {
    if (!address) {
      res.json({ error: "invalid url" });
    } else {
      counter++;
      console.log(counter);
      let urlPersistance = new UrlModel({
        longUrl: url,
        shortUrl: counter.toString(),
      });

      urlPersistance.save((err, data) => {
        if (err) return console.error(err);
      });
      res.json({
        original_url: url,
        short_url: counter,
      });
    }
  });
});

app.listen(port, function () {
  console.log(`Listening on port ${port}`);
});
