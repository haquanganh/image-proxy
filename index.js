import express from 'express';
import sharp from 'sharp';
import fetch from 'node-fetch';

const app = express();
const port = process.env.PORT || 4000;

app.get('/img', async (req, res) => {
  const { url, w = 200, q = 65 } = req.query;

  if (!url) {
    return res.status(400).send('Missing "url" query parameter');
  }

  try {
    const imgRes = await fetch(url);
    if (!imgRes.ok)
      throw new Error(`Failed to fetch image: ${imgRes.statusText}`);

    const buffer = await imgRes.arrayBuffer();

    const out = await sharp(buffer)
      .resize(Number(w))
      .jpeg({ quality: Number(q) })
      .toBuffer();

    res.set('Content-Type', 'image/jpeg');
    res.set('Cache-Control', 'public, max-age=31536000');
    res.send(out);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error processing image');
  }
});

app.listen(port, () => {
  console.log(`Image proxy server running at http://localhost:${port}`);
  console.log(`Usage: http://localhost:${port}/img?url=<IMAGE_URL>&w=200&q=65`);
});
