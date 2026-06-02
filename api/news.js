module.exports = async function handler(req, res) {
  const { category = "general", q, max = 10 } = req.query;
  const apiKey = process.env.GNEWS_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "GNEWS_API_KEY not configured" });
  }

  let url = `https://gnews.io/api/v4/top-headlines?token=${apiKey}&lang=en&topic=${category}&max=${max}`;
  if (q) url += `&q=${encodeURIComponent(q)}`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=120");
    return res.status(response.ok ? 200 : response.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
