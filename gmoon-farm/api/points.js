export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }
  try {
    let data = req.body;
    if (!data) {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const raw = Buffer.concat(chunks).toString('utf8') || '{}';
      data = JSON.parse(raw);
    }
    console.log('points event', data);
    return res.status(200).json({ ok: true, echoed: data });
  } catch (e) {
    return res.status(200).json({ ok: true });
  }
}
