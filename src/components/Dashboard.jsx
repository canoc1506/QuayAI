import React, { useState } from 'react';
import { 
  TrendingUp, 
  MessageSquare, 
  ShoppingBag, 
  Percent, 
  Sparkles,
  ChevronRight,
  AlertTriangle
} from 'lucide-react';

export default function Dashboard({ conversations, products, orders, systemPrompt }) {
  const [showZaloReport, setShowZaloReport] = useState(false);

  // Calculate analytics metrics
  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
  const totalConversationsCount = 54; // Mocking slightly higher historical numbers
  const aiHandledCount = 43; // 80% autopilot rate
  const unresolvedCount = conversations.filter(c => c.unread).length;
  
  // Format Currency
  const formatVND = (num) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);
  };

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-in-out' }}>
      
      {/* 4 Stats Cards */}
      <div className="grid-cols-4">
        
        <div className="card stat-card">
          <div className="stat-icon-wrapper indigo">
            <ShoppingBag size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Tổng doanh thu chat</span>
            <span className="stat-value">{formatVND(totalRevenue)}</span>
            <span className="stat-trend up">
              <TrendingUp size={12} /> +15% so với tuần trước
            </span>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon-wrapper emerald">
            <MessageSquare size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Tỷ lệ tự động (AI)</span>
            <span className="stat-value">80%</span>
            <span className="stat-trend up">
              <TrendingUp size={12} /> Tự động trả lời 43/54 chats
            </span>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon-wrapper amber">
            <Percent size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Tỉ lệ chốt đơn (CR)</span>
            <span className="stat-value">22.4%</span>
            <span className="stat-trend up">
              <TrendingUp size={12} /> Tăng 4.2% nhờ chat đêm
            </span>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon-wrapper red">
            <AlertTriangle size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Hội thoại chờ xử lý</span>
            <span className="stat-value">{unresolvedCount}</span>
            <span className="stat-trend down" style={{ color: unresolvedCount > 0 ? 'var(--danger)' : 'var(--success)' }}>
              {unresolvedCount > 0 ? '⚠️ Cần chủ shop phản hồi' : '✓ Đã xử lý hết tin nhắn'}
            </span>
          </div>
        </div>

      </div>

      <div className="grid-cols-3">
        {/* Left Side: Charts */}
        <div className="card" style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)' }}>
              Thống kê lượng tin nhắn theo giờ (Nhận diện "Giờ Vàng")
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Lượng hội thoại tăng vọt trong đêm muộn (21:00 - 23:00) khi shop nghỉ. AI đã xử lý toàn bộ.
            </p>
          </div>

          {/* Simple Custom SVG Traffic Line Chart */}
          <div style={{ height: '220px', width: '100%', position: 'relative', marginTop: '10px' }}>
            <svg viewBox="0 0 500 200" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
              {/* Background grids */}
              <line x1="0" y1="40" x2="500" y2="40" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="90" x2="500" y2="90" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="140" x2="500" y2="140" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="190" x2="500" y2="190" stroke="#cbd5e1" strokeWidth="1" />

              {/* Chart Line Path */}
              {/* Data points: 08:00 (15 chats) -> 12:00 (20 chats) -> 15:00 (18 chats) -> 18:00 (25 chats) -> 21:00 (45 chats) -> 23:00 (35 chats) */}
              <path
                d="M 10,160 Q 90,140 170,150 T 330,120 T 420,40 T 490,70"
                fill="none"
                stroke="var(--primary)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              {/* Chart Glow Area */}
              <path
                d="M 10,160 Q 90,140 170,150 T 330,120 T 420,40 T 490,70 L 490,190 L 10,190 Z"
                fill="url(#indigo-gradient)"
                opacity="0.1"
              />

              {/* Gradient definitions */}
              <defs>
                <linearGradient id="indigo-gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Points */}
              <circle cx="10" cy="160" r="5" fill="var(--primary)" stroke="white" strokeWidth="1.5" />
              <circle cx="170" cy="150" r="5" fill="var(--primary)" stroke="white" strokeWidth="1.5" />
              <circle cx="330" cy="120" r="5" fill="var(--primary)" stroke="white" strokeWidth="1.5" />
              {/* Highlight Golden Hour */}
              <circle cx="420" cy="40" r="7" fill="var(--warning)" stroke="white" strokeWidth="2" />
              <circle cx="490" cy="70" r="5" fill="var(--primary)" stroke="white" strokeWidth="1.5" />

              {/* Text labels */}
              <text x="10" y="180" textAnchor="middle" fontSize="10" fill="var(--text-secondary)">08h</text>
              <text x="90" y="180" textAnchor="middle" fontSize="10" fill="var(--text-secondary)">11h</text>
              <text x="170" y="180" textAnchor="middle" fontSize="10" fill="var(--text-secondary)">14h</text>
              <text x="250" y="180" textAnchor="middle" fontSize="10" fill="var(--text-secondary)">17h</text>
              <text x="330" y="180" textAnchor="middle" fontSize="10" fill="var(--text-secondary)">20h</text>
              <text x="420" y="180" textAnchor="middle" fontSize="10" fill="var(--text-primary)" fontWeight="bold">22h (Vàng)</text>
              <text x="490" y="180" textAnchor="middle" fontSize="10" fill="var(--text-secondary)">24h</text>

              {/* Annotations */}
              <rect x="370" y="-5" width="100" height="28" rx="4" fill="var(--warning-light)" stroke="var(--warning)" strokeWidth="0.5" />
              <text x="420" y="13" textAnchor="middle" fontSize="9" fill="var(--warning-text)" fontWeight="500">Khách chat khuya tăng 2.5x</text>
            </svg>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '15px' }}>
            <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)' }}>
              🔥 Doanh số chốt muộn (21h-24h): <strong style={{ color: 'var(--text-primary)' }}>310,000đ</strong> (Đóng góp 40.2% doanh số ngày)
            </span>
            <span style={{ fontSize: '13px', color: 'var(--primary)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
              Xem phân tích chi tiết <ChevronRight size={16} />
            </span>
          </div>
        </div>

        {/* Right Side: Daily AI Briefing Simulator */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={18} color="var(--primary)" />
              Daily AI Report Zalo
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Mỗi 22h00 tối, Quầy AI tổng hợp hiệu suất và nhắn tin tóm tắt báo cáo trực tiếp vào Zalo cá nhân của chủ shop.
            </p>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            {!showZaloReport ? (
              <div style={{ textAlign: 'center', padding: '24px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed var(--border-color)' }}>
                <div style={{ 
                  width: '56px', 
                  height: '56px', 
                  borderRadius: '50%', 
                  backgroundColor: 'var(--primary-light)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  margin: '0 auto 12px auto', 
                  color: 'var(--primary)'
                }}>
                  <Sparkles size={28} />
                </div>
                <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Chưa mở báo cáo ngày</h4>
                <button 
                  className="btn btn-primary" 
                  onClick={() => setShowZaloReport(true)}
                  style={{ fontSize: '13px', padding: '8px 16px' }}
                >
                  Mô phỏng nhận báo cáo Zalo
                </button>
              </div>
            ) : (
              <div style={{ 
                background: '#e0f2fe', 
                border: '1px solid #bae6fd', 
                borderRadius: '12px', 
                padding: '16px', 
                boxShadow: 'var(--shadow-sm)',
                fontFamily: 'monospace',
                fontSize: '12px',
                lineHeight: '1.6',
                color: '#0369a1',
                maxHeight: '280px',
                overflowY: 'auto'
              }}>
                <div style={{ borderBottom: '1px solid #bae6fd', paddingBottom: '8px', marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 'bold', color: 'var(--zalo-color)' }}>💬 TIN NHẮN ZALO BUSINESS</span>
                  <span style={{ fontSize: '10px', color: '#0284c7' }}>Vừa xong</span>
                </div>
                <p><strong>🤖 QUẦY AI REPORT</strong></p>
                <p>============================</p>
                <p>📊 <strong>Báo Cáo Hoạt Động Shop Hôm Nay:</strong></p>
                <p>• Doanh thu chat: {formatVND(totalRevenue)}</p>
                <p>• Tổng đơn chốt: {orders.length} đơn</p>
                <p>• Số khách inbox: 54 người</p>
                <p>• AI Tự động trả lời: 43 người (80%)</p>
                <p>• Chuyển tiếp chủ shop: 3 hội thoại sỉ/complaint</p>
                <p>----------------------------</p>
                <p>🛍️ <strong>Sản phẩm chạy nhất:</strong></p>
                <p>1. Áo thun Unisex Basic (18 lượt bán)</p>
                <p>2. Váy hoa nhí Vintage (7 lượt bán)</p>
                <p>----------------------------</p>
                <p>🚨 <strong>Cảnh báo tồn kho gấp:</strong></p>
                <p>⚠️ Quần Jean Baggy Nam còn dưới 3 chiếc</p>
                <p>❌ Mũ Lưỡi Trai Denim đã hết hàng</p>
                <p>============================</p>
                <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                  <button 
                    className="btn btn-secondary" 
                    onClick={() => setShowZaloReport(false)}
                    style={{ flex: 1, padding: '4px 8px', fontSize: '11px', height: '26px' }}
                  >
                    Đóng
                  </button>
                  <button 
                    className="btn btn-primary"
                    onClick={() => alert('Đang gửi bản báo cáo tới số điện thoại chủ shop...')}
                    style={{ flex: 1, padding: '4px 8px', fontSize: '11px', height: '26px', backgroundColor: 'var(--zalo-color)' }}
                  >
                    Gửi lại Zalo
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Bottom Row: Products Inventory Alert & Recent Orders */}
      <div className="grid-cols-2">
        {/* Products and inventory alerts */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '16px' }}>
            Cảnh báo Kho & AI Đồng bộ
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {products.map(p => {
              let statusText = 'Tồn kho tốt';
              let badgeColor = 'var(--success-light)';
              let textColor = 'var(--success-text)';
              
              if (p.stock === 0) {
                statusText = 'Hết hàng - AI sẽ báo khách hết hàng';
                badgeColor = 'var(--danger-light)';
                textColor = 'var(--danger-text)';
              } else if (p.stock < 5) {
                statusText = 'Sắp hết hàng - AI sẽ giục khách chốt nhanh';
                badgeColor = 'var(--warning-light)';
                textColor = 'var(--warning-text)';
              }
              
              return (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: '600' }}>{p.name}</h4>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Giá bán: {formatVND(p.price)} | Số lượng: {p.stock}</span>
                  </div>
                  <span style={{ 
                    fontSize: '11px', 
                    padding: '4px 8px', 
                    borderRadius: '4px', 
                    backgroundColor: badgeColor, 
                    color: textColor,
                    fontWeight: '600'
                  }}>
                    {statusText}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Orders log */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '16px' }}>
            Đơn hàng chốt thành công qua AI
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', textAlign: 'left' }}>
                  <th style={{ padding: '10px 8px', fontWeight: '500' }}>Mã đơn</th>
                  <th style={{ padding: '10px 8px', fontWeight: '500' }}>Khách hàng</th>
                  <th style={{ padding: '10px 8px', fontWeight: '500' }}>Sản phẩm</th>
                  <th style={{ padding: '10px 8px', fontWeight: '500' }}>Tổng tiền</th>
                  <th style={{ padding: '10px 8px', fontWeight: '500' }}>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px 8px', fontWeight: '600', color: 'var(--primary)' }}>{o.id}</td>
                    <td style={{ padding: '12px 8px', fontWeight: '500' }}>{o.customerName}</td>
                    <td style={{ padding: '12px 8px', color: 'var(--text-secondary)' }}>{o.items}</td>
                    <td style={{ padding: '12px 8px', fontWeight: '600' }}>{formatVND(o.total)}</td>
                    <td style={{ padding: '12px 8px' }}>
                      <span style={{
                        fontSize: '11px',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        fontWeight: '500',
                        backgroundColor: o.status === 'Đã hoàn thành' ? 'var(--success-light)' : 'var(--warning-light)',
                        color: o.status === 'Đã hoàn thành' ? 'var(--success-text)' : 'var(--warning-text)'
                      }}>
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
  );
}
