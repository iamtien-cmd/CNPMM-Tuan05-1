import { CrownOutlined, SearchOutlined } from '@ant-design/icons';
import { Result, Input, Button } from 'antd';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/products');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div style={{ padding: '50px 20px', textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
      {/* Header */}
      <Result
        icon={<CrownOutlined />}
        title="Chào mừng đến với cửa hàng online"
        subTitle="Tìm kiếm sản phẩm với công nghệ Elasticsearch Fuzzy Search"
      />

      {/* Search Bar */}
      <div style={{ margin: '40px 0' }}>
        <h3 style={{ marginBottom: '20px', color: '#666' }}>
          Tìm kiếm lỏng lẻo - gõ sai chính tả vẫn tìm được!
        </h3>
        
        <Input.Search
          placeholder="Thử gõ: 'macbok', 'ipone', 'smsung', 'lapto'..."
          size="large"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onSearch={handleSearch}
          onKeyPress={handleKeyPress}
          style={{ 
            maxWidth: '500px',
            margin: '0 auto'
          }}
          enterButton={
            <Button type="primary" icon={<SearchOutlined />}>
              Tìm kiếm
            </Button>
          }
        />
        
        <div style={{ marginTop: '15px', fontSize: '14px', color: '#999' }}>
          💡 Mẹo: Bạn có thể gõ sai chính tả, thiếu ký tự vẫn tìm được sản phẩm!
        </div>
      </div>

      {/* Examples */}
      <div style={{ margin: '40px 0' }}>
        <h4 style={{ marginBottom: '15px', color: '#666' }}>Ví dụ tìm kiếm lỏng lẻo:</h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
          {[
            { wrong: 'macbok', right: 'MacBook' },
            { wrong: 'ipone', right: 'iPhone' },
            { wrong: 'smsung', right: 'Samsung' },
            { wrong: 'lapto', right: 'Laptop' },
            { wrong: 'phon', right: 'Phone' }
          ].map((example, index) => (
            <Button
              key={index}
              size="small"
              onClick={() => {
                setSearchQuery(example.wrong);
                navigate(`/products?search=${encodeURIComponent(example.wrong)}`);
              }}
              style={{ 
                borderColor: '#ff7875',
                color: '#ff7875'
              }}
            >
              "{example.wrong}" → {example.right}
            </Button>
          ))}
        </div>
      </div>

      {/* Call to Action */}
      <div style={{ margin: '40px 0' }}>
        <Button 
          type="default" 
          size="large"
          onClick={() => navigate('/products')}
        >
          Xem tất cả sản phẩm
        </Button>
      </div>

      {/* Features */}
      <div style={{ marginTop: '50px', textAlign: 'left', maxWidth: '600px', margin: '50px auto 0' }}>
        <h4 style={{ textAlign: 'center', marginBottom: '20px' }}>🚀 Tính năng tìm kiếm:</h4>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          <li style={{ padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
            ✅ <strong>Fuzzy Search:</strong> Tìm được khi gõ sai chính tả
          </li>
          <li style={{ padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
            ✅ <strong>Wildcard Search:</strong> Tìm từ một phần của từ
          </li>
          <li style={{ padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
            ✅ <strong>Multiple Filters:</strong> Lọc theo giá, danh mục, thương hiệu
          </li>
          <li style={{ padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
            ✅ <strong>Auto Suggestions:</strong> Gợi ý khi đang gõ
          </li>
          <li style={{ padding: '8px 0' }}>
            ✅ <strong>Elasticsearch Powered:</strong> Tìm kiếm nhanh và chính xác
          </li>
        </ul>
      </div>
    </div>
  );
};

export default HomePage;