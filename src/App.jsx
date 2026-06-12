import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Package, 
  Cpu, 
  GitBranch, 
  Store, 
  CheckCircle,
  Bell,
  LogIn,
  LogOut,
  Mail,
  Lock,
  Sparkles
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import Inbox from './components/Inbox';
import Inventory from './components/Inventory';
import CopilotStudio from './components/CopilotStudio';
import N8nVisualizer from './components/N8nVisualizer';

// Initial Mock Products
const INITIAL_PRODUCTS = [
  { id: 'p1', name: 'Áo thun Unisex Basic Size M', price: 150000, stock: 18, category: 'Thời trang' },
  { id: 'p2', name: 'Áo thun Unisex Basic Size L', price: 150000, stock: 24, category: 'Thời trang' },
  { id: 'p3', name: 'Quần Jean Baggy Nam', price: 280000, stock: 3, category: 'Thời trang' }, // low stock
  { id: 'p4', name: 'Váy hoa nhí Vintage', price: 320000, stock: 12, category: 'Thời trang' },
  { id: 'p5', name: 'Mũ Lưỡi Trai Denim', price: 85000, stock: 0, category: 'Phụ kiện' } // out of stock
];

// Initial Mock Conversations
const INITIAL_CONVERSATIONS = [
  {
    id: 'zalo-1',
    name: 'Nguyễn Văn Nam',
    avatar: 'N',
    platform: 'zalo',
    unread: true,
    is_bot_active: true,
    lastMessage: 'Shop ơi còn áo thun size M màu đen không ạ?',
    time: '13:42',
    messages: [
      { sender: 'customer', text: 'Xin chào shop!', timestamp: '13:40' },
      { sender: 'bot', text: 'Dạ Quầy AI xin chào anh Nam ạ! Shop có thể hỗ trợ gì cho mình hôm nay ạ? 😊', timestamp: '13:40' },
      { sender: 'customer', text: 'Shop ơi còn áo thun size M màu đen không ạ?', timestamp: '13:42' }
    ]
  },
  {
    id: 'fb-1',
    name: 'Trần Thị Lan',
    avatar: 'L',
    platform: 'messenger',
    unread: false,
    is_bot_active: true,
    lastMessage: 'Đã nhận được hàng rồi nha, vải đẹp lắm!',
    time: 'Hôm qua',
    messages: [
      { sender: 'customer', text: 'Shop ship nhanh giúp em nha', timestamp: 'Thứ 5' },
      { sender: 'bot', text: 'Dạ đơn hàng của chị đã được bàn giao cho bên vận chuyển rồi ạ. Dự kiến chị nhận trong 2-3 ngày ạ.', timestamp: 'Thứ 5' },
      { sender: 'customer', text: 'Đã nhận được hàng rồi nha, vải đẹp lắm!', timestamp: 'Hôm qua' },
      { sender: 'bot', text: 'Dạ shop rất vui vì chị Lan ưng ý sản phẩm ạ! Hy vọng được tiếp tục phục vụ chị lần tới ạ! ❤️', timestamp: 'Hôm qua' }
    ]
  },
  {
    id: 'tiktok-1',
    name: 'Lê Minh Tuấn',
    avatar: 'T',
    platform: 'tiktok',
    unread: true,
    is_bot_active: false, // human takeover
    lastMessage: 'Tôi muốn mua sỉ 50 cái thì chiết khấu bao nhiêu?',
    time: '10:15',
    messages: [
      { sender: 'customer', text: 'Shop có sỉ quần Jean không?', timestamp: '10:10' },
      { sender: 'bot', text: 'Dạ hiện tại shop có chính sách sỉ cực kỳ ưu đãi ạ. Để em kết nối trực tiếp với chủ shop tư vấn chi tiết cho anh nhé.', timestamp: '10:11' },
      { sender: 'customer', text: 'Tôi muốn mua sỉ 50 cái thì chiết khấu bao nhiêu?', timestamp: '10:15' }
    ]
  },
  {
    id: 'web-1',
    name: 'Khách vãng lai #382',
    avatar: 'W',
    platform: 'web',
    unread: false,
    is_bot_active: true,
    lastMessage: 'Phí ship HCM bao nhiêu shop nhỉ?',
    time: '09:30',
    messages: [
      { sender: 'customer', text: 'Có bán nón lưỡi trai không shop?', timestamp: '09:28' },
      { sender: 'bot', text: 'Dạ shop có Mũ Lưỡi Trai Denim siêu cá tính giá 85,000đ ạ. Tuy nhiên hiện tại sản phẩm này tạm hết hàng mất rồi ạ. Anh/chị xem qua mẫu áo thun mới về bên em được không ạ? 🥰', timestamp: '09:29' },
      { sender: 'customer', text: 'Phí ship HCM bao nhiêu shop nhỉ?', timestamp: '09:30' }
    ]
  }
];

const DEFAULT_PROMPT = `Bạn là Quầy AI - Trợ lý bán hàng 24/7 của shop thời trang "QuayAI Boutique".
Quy tắc tư vấn:
1. Luôn chào khách hàng thân thiện lịch sự bằng tiếng Việt.
2. Phí ship đồng giá toàn quốc: 30,000đ. Đơn hàng từ 500,000đ được freeship.
3. Check tồn kho thật kỹ trước khi xác nhận còn hàng. Nếu hết hàng, đề xuất sản phẩm tương tự hoặc xin lỗi.
4. Khi khách chốt mua, xin Thông tin nhận hàng (Tên, SĐT, Địa chỉ). Sau khi khách cung cấp, xác nhận tạo đơn thành công và trừ kho.
5. Chuyển quyền cho chủ shop (Escalate) lập tức nếu khách muốn mua sỉ, trả hàng hoàn tiền hoặc tỏ ra không hài lòng.`;

const INITIAL_KNOWLEDGE = [
  'Đổi trả miễn phí trong vòng 7 ngày nếu lỗi do nhà sản xuất.',
  'Địa chỉ shop: 123 Nguyễn Trãi, Quận 1, TP. Hồ Chí Minh.',
  'Giờ mở cửa cửa hàng: 8h00 - 22h00 hàng ngày.'
];

export default function App() {
  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('quayai_is_logged_in') === 'true';
  });

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // App states
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('quayai_tab') || 'dashboard';
  });
  
  const [products, setProducts] = useState(() => {
    const local = localStorage.getItem('quayai_products');
    return local ? JSON.parse(local) : INITIAL_PRODUCTS;
  });

  const [conversations, setConversations] = useState(() => {
    const local = localStorage.getItem('quayai_conversations');
    return local ? JSON.parse(local) : INITIAL_CONVERSATIONS;
  });

  const [systemPrompt, setSystemPrompt] = useState(() => {
    return localStorage.getItem('quayai_prompt') || DEFAULT_PROMPT;
  });

  const [knowledgeFacts, setKnowledgeFacts] = useState(() => {
    const local = localStorage.getItem('quayai_knowledge');
    return local ? JSON.parse(local) : INITIAL_KNOWLEDGE;
  });

  const [orders, setOrders] = useState(() => {
    const local = localStorage.getItem('quayai_orders');
    return local ? JSON.parse(local) : [
      { id: 'ORD-1002', customerName: 'Trần Thị Lan', items: '1x Áo thun Unisex Basic L', total: 180000, status: 'Đã hoàn thành', time: 'Hôm qua' },
      { id: 'ORD-1001', customerName: 'Lê Minh Tuấn', items: '2x Quần Jean Baggy Nam', total: 590000, status: 'Đang xử lý', time: 'Hôm qua' }
    ];
  });

  const [n8nLogs, setN8nLogs] = useState([]);

  // Sync to local storage on changes
  useEffect(() => {
    localStorage.setItem('quayai_tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('quayai_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('quayai_conversations', JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    localStorage.setItem('quayai_prompt', systemPrompt);
  }, [systemPrompt]);

  useEffect(() => {
    localStorage.setItem('quayai_knowledge', JSON.stringify(knowledgeFacts));
  }, [knowledgeFacts]);

  useEffect(() => {
    localStorage.setItem('quayai_orders', JSON.stringify(orders));
  }, [orders]);

  const handleLogin = (e) => {
    e.preventDefault();
    // Allow any non-empty input or default demo login
    setIsLoggedIn(true);
    localStorage.setItem('quayai_is_logged_in', 'true');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.setItem('quayai_is_logged_in', 'false');
  };

  const addN8nLog = (log) => {
    const newLog = {
      id: Date.now() + Math.random().toString(36).substr(2, 5),
      timestamp: new Date().toLocaleTimeString(),
      ...log
    };
    setN8nLogs(prev => [newLog, ...prev].slice(0, 50));
  };

  const resetDemoData = () => {
    if (window.confirm('Bạn có chắc chắn muốn reset toàn bộ dữ liệu demo về mặc định?')) {
      localStorage.removeItem('quayai_products');
      localStorage.removeItem('quayai_conversations');
      localStorage.removeItem('quayai_prompt');
      localStorage.removeItem('quayai_knowledge');
      localStorage.removeItem('quayai_orders');
      setProducts(INITIAL_PRODUCTS);
      setConversations(INITIAL_CONVERSATIONS);
      setSystemPrompt(DEFAULT_PROMPT);
      setKnowledgeFacts(INITIAL_KNOWLEDGE);
      setOrders([
        { id: 'ORD-1002', customerName: 'Trần Thị Lan', items: '1x Áo thun Unisex Basic L', total: 180000, status: 'Đã hoàn thành', time: 'Hôm qua' },
        { id: 'ORD-1001', customerName: 'Lê Minh Tuấn', items: '2x Quần Jean Baggy Nam', total: 590000, status: 'Đang xử lý', time: 'Hôm qua' }
      ]);
      setN8nLogs([]);
      alert('Đã reset dữ liệu thành công!');
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            conversations={conversations} 
            products={products} 
            orders={orders} 
            systemPrompt={systemPrompt} 
          />
        );
      case 'inbox':
        return (
          <Inbox 
            conversations={conversations} 
            setConversations={setConversations} 
            products={products} 
            setProducts={setProducts} 
            orders={orders}
            setOrders={setOrders}
            systemPrompt={systemPrompt} 
            knowledgeFacts={knowledgeFacts}
            addN8nLog={addN8nLog}
          />
        );
      case 'inventory':
        return (
          <Inventory 
            products={products} 
            setProducts={setProducts} 
          />
        );
      case 'copilot':
        return (
          <CopilotStudio 
            systemPrompt={systemPrompt} 
            setSystemPrompt={setSystemPrompt}
            knowledgeFacts={knowledgeFacts}
            setKnowledgeFacts={setKnowledgeFacts}
            products={products}
          />
        );
      case 'n8n':
        return (
          <N8nVisualizer 
            n8nLogs={n8nLogs} 
            setN8nLogs={setN8nLogs} 
          />
        );
      default:
        return <div>Trang không tồn tại</div>;
    }
  };

  const activeConversations = conversations.filter(c => c.unread).length;

  // Render Login Page if not logged in
  if (!isLoggedIn) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        width: '100vw',
        background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
        padding: '20px',
        animation: 'fadeIn 0.5s ease-in-out'
      }}>
        <div style={{
          width: '100%',
          maxWidth: '420px',
          background: 'white',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          padding: '40px 32px',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05)'
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '32px' }}>
            <div style={{ 
              background: 'linear-gradient(135deg, var(--primary) 0%, #818cf8 100%)',
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontFamily: 'var(--font-display)',
              fontSize: '28px',
              fontWeight: '800',
              boxShadow: '0 10px 15px -3px rgba(79, 70, 229, 0.3)',
              marginBottom: '16px'
            }}>Q</div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: '800', color: '#1e293b' }}>
              Chào mừng tới <span style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #6366f1 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Quầy AI</span>
            </h1>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px', textAlign: 'center' }}>
              Hệ thống trợ lý bán hàng tự động 24/7 cho micro-merchant Việt Nam
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>Email hoặc Số điện thoại</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                  <Mail size={18} />
                </span>
                <input 
                  type="text" 
                  placeholder="nhap_bat_ky_mail_nao@gmail.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: '40px' }}
                  required
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>Mật khẩu</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                  <Lock size={18} />
                </span>
                <input 
                  type="password" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingLeft: '40px' }}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#475569', cursor: 'pointer' }}>
                <input type="checkbox" defaultChecked style={{ width: '16px', height: '16px', margin: 0 }} />
                Ghi nhớ đăng nhập
              </label>
              <a href="#" onClick={(e) => { e.preventDefault(); alert('Tính năng demo: Nhập bất cứ email/mật khẩu nào cũng đăng nhập được!'); }} style={{ fontSize: '13px', color: 'var(--primary)', textDecoration: 'none', fontWeight: '500' }}>
                Quên mật khẩu?
              </a>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ 
                width: '100%', 
                padding: '12px', 
                fontSize: '15px', 
                fontWeight: '600', 
                background: 'linear-gradient(135deg, var(--primary) 0%, #6366f1 100%)',
                boxShadow: '0 4px 12px rgba(79, 70, 229, 0.2)' 
              }}
            >
              Đăng Nhập
            </button>
          </form>

          {/* Prompt info */}
          <div style={{ marginTop: '24px', padding: '12px', background: '#f8fafc', border: '1px solid #f1f5f9', borderRadius: '8px', fontSize: '11px', color: 'var(--text-secondary)', textAlign: 'center' }}>
            🔒 Bản Demo Vercel: Bạn có thể nhập <strong>bất kỳ email/sđt và mật khẩu nào</strong> để đăng nhập.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo-container">Q</div>
          <span className="logo-text">Quầy AI</span>
        </div>
        
        <nav className="sidebar-menu">
          <button 
            className={`menu-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard className="menu-item-icon" />
            Tổng quan
          </button>
          
          <button 
            className={`menu-item ${activeTab === 'inbox' ? 'active' : ''}`}
            onClick={() => setActiveTab('inbox')}
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <MessageSquare className="menu-item-icon" />
              <span>Hộp thoại</span>
            </div>
            {activeConversations > 0 && (
              <span style={{ 
                backgroundColor: 'var(--danger)', 
                color: 'white', 
                fontSize: '11px', 
                fontWeight: '700', 
                padding: '2px 8px', 
                borderRadius: '10px' 
              }}>
                {activeConversations}
              </span>
            )}
          </button>
          
          <button 
            className={`menu-item ${activeTab === 'inventory' ? 'active' : ''}`}
            onClick={() => setActiveTab('inventory')}
          >
            <Package className="menu-item-icon" />
            Kho hàng
          </button>
          
          <button 
            className={`menu-item ${activeTab === 'copilot' ? 'active' : ''}`}
            onClick={() => setActiveTab('copilot')}
          >
            <Cpu className="menu-item-icon" />
            Huấn luyện AI
          </button>
          
          <button 
            className={`menu-item ${activeTab === 'n8n' ? 'active' : ''}`}
            onClick={() => setActiveTab('n8n')}
          >
            <GitBranch className="menu-item-icon" />
            Luồng n8n
          </button>
        </nav>
        
        <div style={{ padding: '0 16px 8px 16px' }}>
          <button 
            className="btn btn-secondary" 
            onClick={resetDemoData}
            style={{ width: '100%', fontSize: '12px', padding: '6px 12px' }}
          >
            Reset dữ liệu Demo
          </button>
        </div>

        <div className="sidebar-footer" style={{ borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', overflow: 'hidden' }}>
            <div className="avatar-container">
              <div className="avatar">A</div>
              <div className="avatar-status pulsing"></div>
            </div>
            <div className="user-info">
              <span className="user-name">QuayAI Boutique</span>
              <span className="user-role">Zalo OA Active</span>
            </div>
          </div>
          <button 
            onClick={handleLogout} 
            title="Đăng xuất"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all var(--transition-fast)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <header className="header">
          <div className="page-title">
            {activeTab === 'dashboard' && <><LayoutDashboard /> Báo cáo tổng quan</>}
            {activeTab === 'inbox' && <><MessageSquare /> Hộp thoại hội thoại</>}
            {activeTab === 'inventory' && <><Package /> Quản lý sản phẩm</>}
            {activeTab === 'copilot' && <><Cpu /> AI Co-pilot Studio</>}
            {activeTab === 'n8n' && <><GitBranch /> Quy trình tự động n8n</>}
          </div>
          
          <div className="header-actions">
            <div className="status-badge">
              <span className="status-dot pulsing"></span>
              <span>AI Sales Agent đang chạy 24/7</span>
            </div>
            
            <button style={{ 
              background: 'none', 
              border: 'none', 
              color: 'var(--text-secondary)', 
              cursor: 'pointer',
              position: 'relative'
            }}>
              <Bell size={20} />
              <span style={{
                position: 'absolute',
                top: '-2px',
                right: '-2px',
                width: '6px',
                height: '6px',
                backgroundColor: 'var(--danger)',
                borderRadius: '50%'
              }}></span>
            </button>
          </div>
        </header>

        <div className="page-container">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
