const express = require("express");
const router = express.Router();
const esClient = require("../elasticsearch");
const connection = require("../config/database");

router.get("/", async (req, res) => {
  const { keyword, category, artist, page = 1, size = 10 } = req.query;

  console.log("🔍 Search request:", { keyword, category, artist, page, size });

  try {
    const must = [];

    // Fuzzy search cho keyword
    if (keyword) {
      must.push({
        match: {
          title: {
            query: keyword,
            fuzziness: "AUTO",
            operator: "or",
          },
        },
      });
    }

    // Fuzzy search cho artist
    if (artist) {
      must.push({
        match: {
          artist: {
            query: artist,
            fuzziness: "AUTO",
            operator: "or",
          },
        },
      });
    }

    // Giữ nguyên category
    if (category) {
      must.push({
        match: {
          category_name: category,
        },
      });
    }

    const query = must.length > 0 ? { bool: { must } } : { match_all: {} };

    const from = (parseInt(page, 10) - 1) * (size || 10);
    const searchSize = size ? Math.min(parseInt(size, 10), 10000) : 10;

    console.log("🔍 Elasticsearch Query:", { 
      index: process.env.ES_INDEX || "songs", 
      from, 
      size: searchSize, 
      query 
    });

    // Thử sử dụng Elasticsearch trước
    const result = await esClient.search({
      index: process.env.ES_INDEX || "songs",
      from: from,
      size: searchSize,
      query: query,
      sort: [{ id: { order: "asc" } }],
    });

    const hits = result.hits.hits.map((h) => h._source);
    const total = result.hits.total.value;

    console.log("✅ Elasticsearch Result - Page", page, ":", { 
      total, 
      hitsLength: hits.length, 
      hits: hits.slice(0, 3)
    });

    // Nếu Elasticsearch không có kết quả, thử fallback MySQL
    if (hits.length === 0 && (!keyword && !category && !artist)) {
      console.log("⚠️ Elasticsearch không có dữ liệu, thử fallback MySQL...");
      return await fallbackToMySQL(req, res);
    }

    res.json({
      total: total,
      page: parseInt(page, 10),
      size: searchSize,
      data: hits,
      source: "elasticsearch"
    });

  } catch (err) {
    console.error("❌ Elasticsearch search error:", err.message);
    
    // Fallback to MySQL when Elasticsearch fails
    console.log("🔄 Falling back to MySQL...");
    return await fallbackToMySQL(req, res);
  }
});

// Hàm fallback MySQL - DÙNG QUERY ĐơN GIẢN
async function fallbackToMySQL(req, res) {
  const { keyword, category, artist, page = 1, size = 10 } = req.query;
  const pageNum = parseInt(page, 10);
  const sizeNum = parseInt(size, 10);
  const offset = (pageNum - 1) * sizeNum;

  console.log("📊 MySQL fallback params:", { keyword, category, artist, pageNum, sizeNum, offset });

  try {
    const conn = await connection();
    
    // Kiểm tra xem có dữ liệu không
    const [checkData] = await conn.query('SELECT COUNT(*) as count FROM songs');
    console.log(`📊 Tổng số bài hát trong MySQL: ${checkData[0].count}`);
    
    if (checkData[0].count === 0) {
      console.log('⚠️ Không có dữ liệu trong MySQL, cần chạy seedDatabase.js');
      return res.json({
        total: 0,
        page: pageNum,
        size: sizeNum,
        data: [],
        source: "mysql",
        message: "Không có dữ liệu. Hãy chạy 'node seedDatabase.js' để thêm dữ liệu mẫu."
      });
    }

    // Xây dựng WHERE clause an toàn
    let whereClause = 'WHERE 1=1';
    
    if (keyword && keyword.trim()) {
      const safeKeyword = keyword.replace(/'/g, "''"); // Escape single quotes
      whereClause += ` AND s.title LIKE '%${safeKeyword}%'`;
    }

    if (artist && artist.trim()) {
      const safeArtist = artist.replace(/'/g, "''"); // Escape single quotes
      whereClause += ` AND s.artist LIKE '%${safeArtist}%'`;
    }

    if (category && category.trim()) {
      const safeCategory = category.replace(/'/g, "''"); // Escape single quotes
      whereClause += ` AND c.name = '${safeCategory}'`;
    }

    // Query chính
    const sqlQuery = `
      SELECT s.id, s.title, s.artist, s.audio_url, s.image_url, 
             s.category_id, c.name AS category_name
      FROM songs s
      LEFT JOIN categories c ON s.category_id = c.id
      ${whereClause}
      ORDER BY s.id
      LIMIT ${sizeNum} OFFSET ${offset}
    `;

    // Count query
    const countQuery = `
      SELECT COUNT(*) as total
      FROM songs s
      LEFT JOIN categories c ON s.category_id = c.id
      ${whereClause}
    `;

    console.log("📊 MySQL Query:", sqlQuery);
    console.log("📊 Count Query:", countQuery);

    const [rows] = await conn.query(sqlQuery);
    const [countResult] = await conn.query(countQuery);

    console.log(`✅ MySQL fallback: ${rows.length} kết quả từ ${countResult[0].total} tổng`);

    // Đóng connection
    await conn.end();

    return res.json({
      total: countResult[0].total,
      page: pageNum,
      size: sizeNum,
      data: rows,
      source: "mysql"
    });

  } catch (mysqlError) {
    console.error("❌ MySQL fallback error:", mysqlError);
    console.error("❌ Full error:", {
      message: mysqlError.message,
      code: mysqlError.code,
      errno: mysqlError.errno,
      sqlState: mysqlError.sqlState,
      sqlMessage: mysqlError.sqlMessage,
      stack: mysqlError.stack
    });
    
    return res.status(500).json({ 
      error: "MySQL search failed", 
      details: mysqlError.message,
      code: mysqlError.code
    });
  }
}

module.exports = router;