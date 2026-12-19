export default async function handler(req, res) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    return res.status(500).json({ error: 'ไม่พบค่าเชื่อมต่อ Redis ใน Environment Variables' });
  }

  const headers = { Authorization: `Bearer ${token}` };

  // ดึงข้อมูล (GET)
  if (req.method === 'GET') {
    try {
      const r = await fetch(`${url}/get/tw_bank_data`, { headers });
      const data = await r.json();
      let parsed = data.result; while (typeof parsed === 'string') { parsed = JSON.parse(parsed); }
      return res.status(200).json(parsed || { debts: null, savings: null });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  }

  // บันทึกข้อมูล (POST)
  if (req.method === 'POST') {
    try {
      const bodyStr = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      await fetch(`${url}/set/tw_bank_data`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: bodyStr
      });
      return res.status(200).json({ ok: true });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  }

  res.status(405).json({ error: 'Method not allowed' });
}
