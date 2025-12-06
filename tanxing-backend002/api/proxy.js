export default async function handler(req, res) {
  // 1. CORS Headers (Allow access from anywhere)
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');

  // Handle Preflight
  if (req.method === 'OPTIONS') return res.status(200).end();

  // 2. Health Check (Browser Direct Visit)
  if (!req.body || req.method === 'GET') {
      return res.status(200).json({ 
          status: "ok", 
          version: "v2.0 (Universal)", 
          message: "Tanxing Proxy is Running Successfully!",
          note: "If you see this, the deployment is correct.",
          time: new Date().toISOString(),
          url: req.url 
      });
  }

  try {
    const { appId, accessToken, appKey, appSecret, skus } = req.body;
    // Determine intent via Query Param OR Path
    const urlStr = req.url || '';
    const queryEndpoint = req.query?.endpoint || '';
    
    // --- Mock Inventory ---
    if (urlStr.includes('inventory') || queryEndpoint === 'inventory') {
      const mockData = (skus || []).map(sku => ({
        sku: sku,
        product_sku: sku,
        productName: `[Proxy] ${sku}`,
        cn_name: `[Proxy] ${sku}`,
        fbaStock: Math.floor(Math.random() * 200) + 20,
        stock_quantity: Math.floor(Math.random() * 200) + 20,
        localStock: 0
      }));
      // Add a test discovery item
      mockData.push({
          sku: "PROXY-TEST-001", product_sku: "PROXY-TEST-001",
          productName: "代理连接测试商品", cn_name: "代理连接测试商品",
          fbaStock: 888, stock_quantity: 888, localStock: 0
      });
      return res.status(200).json(mockData);
    }

    // --- Mock Sales ---
    if (urlStr.includes('sales') || queryEndpoint === 'sales') {
      const mockData = (skus || []).map(sku => ({
        sku: sku, product_sku: sku,
        avgDailySales: (Math.random() * 10).toFixed(1),
        avg_sales_30d: (Math.random() * 10).toFixed(1)
      }));
      return res.status(200).json(mockData);
    }

    // Default Fallback
    res.status(400).json({ error: "Unknown endpoint. Use ?endpoint=inventory or ?endpoint=sales" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}