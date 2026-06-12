import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  User, 
  MessageSquare, 
  Zap, 
  UserCheck, 
  AlertCircle,
  Clock,
  ArrowRight
} from 'lucide-react';

export default function Inbox({ 
  conversations, 
  setConversations, 
  products, 
  setProducts, 
  orders,
  setOrders,
  systemPrompt, 
  knowledgeFacts,
  addN8nLog 
}) {
  const [activeChatId, setActiveChatId] = useState(conversations[0]?.id || null);
  const [filterPlatform, setFilterPlatform] = useState('all');
  const [senderMode, setSenderMode] = useState('customer'); // 'customer' or 'merchant'
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll chat history to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversations, activeChatId, isTyping]);

  const activeChat = conversations.find(c => c.id === activeChatId);

  // Filter conversations
  const filteredChats = conversations.filter(c => {
    if (filterPlatform === 'all') return true;
    return c.platform === filterPlatform;
  });

  // Toggle AI active state
  const toggleBotActive = (chatId) => {
    setConversations(prev => prev.map(c => {
      if (c.id === chatId) {
        const nextState = !c.is_bot_active;
        addN8nLog({
          event: nextState ? 'AI Autopilot Activated' : 'Human Takeover Activated',
          platform: c.platform,
          customer: c.name,
          details: nextState 
            ? 'n8n: is_bot_active set to TRUE. LLM is handling incoming requests.' 
            : 'n8n: is_bot_active set to FALSE. LLM logic bypassed.'
        });
        return { ...c, is_bot_active: nextState };
      }
      return c;
    }));
  };

  // Automated Mock AI Engine using client-side matching
  const generateAIResponse = (customerMessage) => {
    const msg = customerMessage.toLowerCase();
    let reply = "";
    let shouldEscalate = false;
    let orderDetails = null;

    // 1. Check Escalation High-Risk Keywords
    if (msg.includes('sỉ') || msg.includes('buôn') || msg.includes('chiết khấu sỉ')) {
      reply = "Dạ hiện tại shop đang có chính sách sỉ cực kỳ tốt cho đơn hàng số lượng lớn (giảm từ 10% - 25%). Em xin phép chuyển luồng chat này sang chủ shop để tư vấn chi tiết mức chiết khấu và gửi bảng giá sỉ cho mình ngay nhé ạ! 👨‍💼";
      shouldEscalate = true;
    } else if (msg.includes('trả hàng') || msg.includes('hoàn tiền') || msg.includes('lỗi') || msg.includes('khiếu nại') || msg.includes('chửi') || msg.includes('tệ')) {
      reply = "Dạ Quầy AI thành thật xin lỗi anh/chị vì trải nghiệm chưa tốt ạ. Để giải quyết khiếu nại đổi trả ngay lập tức, em xin phép chuyển tiếp cuộc gọi/chat này trực tiếp đến chủ shop để hỗ trợ xử lý đền bù cho mình ngay ạ. Chủ shop sẽ liên hệ trong ít phút!";
      shouldEscalate = true;
    } 
    // 2. Check Order Placement patterns (simulated)
    // E.g., "chốt size m", "mua 1 ao size m", "mua 1 ao thun"
    else if (msg.includes('chốt') || msg.includes('mua') || msg.includes('đặt') || msg.includes('lấy')) {
      // Find what they want to buy
      let targetProduct = products.find(p => p.stock > 0);
      
      if (msg.includes('size l') || msg.includes('size xl')) {
        targetProduct = products.find(p => p.name.toLowerCase().includes('size l') && p.stock > 0);
      } else if (msg.includes('size m')) {
        targetProduct = products.find(p => p.name.toLowerCase().includes('size m') && p.stock > 0);
      } else if (msg.includes('jean') || msg.includes('quần')) {
        targetProduct = products.find(p => p.name.toLowerCase().includes('jean') && p.stock > 0);
      } else if (msg.includes('váy') || msg.includes('hoa')) {
        targetProduct = products.find(p => p.name.toLowerCase().includes('váy') && p.stock > 0);
      } else if (msg.includes('mũ') || msg.includes('nón')) {
        targetProduct = products.find(p => p.name.toLowerCase().includes('mũ') || p.name.toLowerCase().includes('nón'));
      }

      if (targetProduct) {
        if (targetProduct.stock === 0) {
          reply = `Dạ sản phẩm "${targetProduct.name}" hiện tại shop đã hết hàng mất rồi ạ. Anh/chị tham khảo sản phẩm khác của shop nhé, hoặc shop xin hẹn mình đợt hàng sau ạ. Trực tế rất xin lỗi mình! 😭`;
        } else {
          // Check if they supplied phone/address to confirm order
          const hasPhone = /\b\d{9,11}\b/.test(msg);
          const hasAddress = msg.includes('địa chỉ') || msg.includes('ở') || msg.includes('đường') || msg.includes('phường') || msg.includes('quận') || msg.includes('tp') || msg.includes('hà nội') || msg.includes('hcm');

          if (hasPhone && hasAddress) {
            // Confirm Order
            orderDetails = {
              product: targetProduct,
              quantity: 1
            };
            const totalCost = targetProduct.price + 30000; // price + ship
            reply = `🎉 Quầy AI xác nhận đặt hàng thành công đơn hàng:
🛍️ Sản phẩm: 1x ${targetProduct.name}
💰 Tổng cộng: ${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalCost)} (Đã gồm 30k ship)
📍 Địa chỉ giao nhận đã ghi nhận. Shop sẽ đóng gói và ship nhanh cho mình. Cảm ơn anh/chị nhiều ạ!`;
          } else {
            reply = `Dạ sản phẩm "${targetProduct.name}" giá ${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(targetProduct.price)} hiện đang còn hàng ạ. Anh/chị chốt đơn vui lòng nhắn giúp em xin [Tên người nhận, SĐT và Địa chỉ] để shop lên đơn giao ngay nhé ạ! 🥰`;
          }
        }
      } else {
        reply = "Dạ hiện tại dòng sản phẩm này bên shop đang hết hàng hoặc không có sẵn size này ạ. Anh/chị xem thử các mẫu áo thun khác bên em đang rất hot nhé ạ!";
      }
    }
    // 3. Check Inventory Availability Queries
    else if (msg.includes('còn') || msg.includes('stock') || msg.includes('còn hàng') || msg.includes('size')) {
      let matched = [];
      products.forEach(p => {
        if (p.stock > 0 && (msg.includes(p.name.toLowerCase()) || msg.includes('áo') && p.name.toLowerCase().includes('áo') || msg.includes('jean') && p.name.toLowerCase().includes('jean') || msg.includes('váy') && p.name.toLowerCase().includes('váy'))) {
          matched.push(p);
        }
      });

      if (matched.length > 0) {
        reply = `Dạ hiện shop đang còn sẵn hàng các mẫu:\n` + 
          matched.map(p => `• ${p.name} (${p.stock} cái) - Giá: ${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p.price)}`).join('\n') + 
          `\n\nAnh/chị có muốn chốt mẫu nào không ạ?`;
      } else if (msg.includes('mũ') || msg.includes('nón') || msg.includes('denim')) {
        // Special out of stock check
        const cap = products.find(p => p.id === 'p5');
        reply = `Dạ mẫu "${cap.name}" bên em hiện tại đang cháy hàng rồi ạ (tồn kho: 0). Anh/chị tham khảo các mẫu áo thun basic đang có sẵn nhé ạ!`;
      } else {
        reply = `Dạ shop còn sẵn dòng Áo thun Basic các size M/L và Quần Jean ạ. Mình cần tư vấn size hay xem sản phẩm nào cụ thể không ạ?`;
      }
    } 
    // 4. Check Ship Fee
    else if (msg.includes('ship') || msg.includes('giao hàng') || msg.includes('phí ship')) {
      reply = "Dạ phí ship bên em là đồng giá 30,000đ toàn quốc ạ. Đặc biệt, nếu đơn hàng của mình từ 500,000đ trở lên sẽ được miễn phí ship hoàn toàn đó ạ! 🚚";
    }
    // 5. Check Greetings / Generic queries
    else {
      reply = "Dạ Quầy AI xin chào anh/chị ạ! Shop chuyên cung cấp áo thun basic unisex và quần Jean chất lượng cao. Anh/chị cần tư vấn size hay xem mẫu sản phẩm nào nhắn em nhé! 🌸";
    }

    return { reply, shouldEscalate, orderDetails };
  };

  // Send message handler
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const messageText = inputText.trim();
    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // Add user/customer message to conversations
    setConversations(prev => prev.map(c => {
      if (c.id === activeChatId) {
        const updatedMessages = [
          ...c.messages,
          { 
            sender: senderMode === 'customer' ? 'customer' : 'human', 
            text: messageText, 
            timestamp: currentTime 
          }
        ];
        return {
          ...c,
          unread: senderMode === 'customer' ? true : false,
          lastMessage: messageText,
          time: currentTime,
          messages: updatedMessages
        };
      }
      return c;
    }));

    setInputText('');

    // Trigger n8n Webhook input log
    if (senderMode === 'customer') {
      addN8nLog({
        event: 'Webhook Received (Incoming Message)',
        platform: activeChat.platform,
        customer: activeChat.name,
        details: `Raw Message: "${messageText}"`
      });

      // If AI autopilot is active, trigger AI reply pipeline
      if (activeChat.is_bot_active) {
        setIsTyping(true);

        setTimeout(() => {
          // Run simulated AI engine
          const { reply, shouldEscalate, orderDetails } = generateAIResponse(messageText);
          const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

          // n8n Intent Classifier Log
          addN8nLog({
            event: 'n8n Intent Classifier',
            platform: activeChat.platform,
            customer: activeChat.name,
            details: `Identified intents: ${shouldEscalate ? 'ESCALATION_REQUIRED' : orderDetails ? 'ORDER_CREATION' : 'INQUIRY_ANSWER'}`
          });

          // n8n LLM Generation Log
          addN8nLog({
            event: 'LLM Inference API Call',
            platform: activeChat.platform,
            customer: activeChat.name,
            details: `Prompt Context matched. Prompt Rules Applied. Generated reply: "${reply.slice(0, 45)}..."`
          });

          // Deduct stock if order is created
          if (orderDetails) {
            const { product, quantity } = orderDetails;
            setProducts(prevProducts => prevProducts.map(p => {
              if (p.id === product.id) {
                const updatedStock = Math.max(0, p.stock - quantity);
                
                // Add n8n inventory update log
                addN8nLog({
                  event: 'Inventory Stock Decrement',
                  platform: activeChat.platform,
                  customer: activeChat.name,
                  details: `Product: "${p.name}". Stock updated: ${p.stock} -> ${updatedStock}.`
                });

                return { ...p, stock: updatedStock };
              }
              return p;
            }));

            // Create new order record
            const newOrder = {
              id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
              customerName: activeChat.name,
              items: `${quantity}x ${product.name}`,
              total: product.price * quantity + 30000,
              status: 'Đang xử lý',
              time: 'Vừa xong'
            };
            setOrders(prev => [newOrder, ...prev]);

            addN8nLog({
              event: 'Supabase Database Order Sync',
              platform: activeChat.platform,
              customer: activeChat.name,
              details: `Inserted new row in 'orders' table. Order ID: ${newOrder.id}.`
            });
          }

          // Apply AI reply to conversations
          setConversations(prev => prev.map(c => {
            if (c.id === activeChatId) {
              let updatedBotActive = c.is_bot_active;
              if (shouldEscalate) {
                updatedBotActive = false; // Disable bot for manual takeover
                
                addN8nLog({
                  event: 'n8n System Escalation Alert',
                  platform: c.platform,
                  customer: c.name,
                  details: 'Triggered owner escalation notification. is_bot_active flag set to FALSE.'
                });
              }

              return {
                ...c,
                unread: true,
                is_bot_active: updatedBotActive,
                lastMessage: reply,
                time: replyTime,
                messages: [
                  ...c.messages,
                  { sender: 'bot', text: reply, timestamp: replyTime }
                ]
              };
            }
            return c;
          }));

          setIsTyping(false);
        }, 1200); // 1.2s typing lag simulation
      } else {
        // AI is paused, do nothing but log that human has takeover
        addN8nLog({
          event: 'Message Bypassed LLM',
          platform: activeChat.platform,
          customer: activeChat.name,
          details: 'is_bot_active is FALSE. Message logged in DB, pending human response.'
        });
      }
    } else {
      // Merchant typed response - mark chat read
      setConversations(prev => prev.map(c => {
        if (c.id === activeChatId) {
          return { ...c, unread: false };
        }
        return c;
      }));

      addN8nLog({
        event: 'Merchant Human Response Dispatch',
        platform: activeChat.platform,
        customer: activeChat.name,
        details: `Merchant sent reply: "${messageText}". Message synchronized in Supabase.`
      });
    }
  };

  const getPlatformIcon = (platform) => {
    switch (platform) {
      case 'zalo':
        return <span style={{ fontSize: '11px', fontWeight: 'bold', padding: '2px 6px', borderRadius: '4px', backgroundColor: '#e0f2fe', color: 'var(--zalo-color)' }}>Zalo</span>;
      case 'messenger':
        return <span style={{ fontSize: '11px', fontWeight: 'bold', padding: '2px 6px', borderRadius: '4px', backgroundColor: '#e0f2fe', color: 'var(--messenger-color)' }}>FB</span>;
      case 'tiktok':
        return <span style={{ fontSize: '11px', fontWeight: 'bold', padding: '2px 6px', borderRadius: '4px', backgroundColor: '#f1f5f9', color: '#000' }}>TikTok</span>;
      case 'web':
        return <span style={{ fontSize: '11px', fontWeight: 'bold', padding: '2px 6px', borderRadius: '4px', backgroundColor: '#e0e7ff', color: 'var(--primary)' }}>Web</span>;
      default:
        return null;
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      height: 'calc(100vh - 134px)', 
      border: '1px solid var(--border-color)', 
      borderRadius: 'var(--radius)', 
      backgroundColor: 'white',
      overflow: 'hidden',
      animation: 'fadeIn 0.4s ease-out'
    }}>
      
      {/* 1. Conversations List Side Panel */}
      <div style={{ 
        width: '320px', 
        borderRight: '1px solid var(--border-color)', 
        display: 'flex', 
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#fafbfc'
      }}>
        
        {/* Filters Tabs */}
        <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)' }}>Nguồn hội thoại</div>
          <div style={{ display: 'flex', gap: '4px', overflowX: 'auto', paddingBottom: '4px' }}>
            {['all', 'zalo', 'messenger', 'tiktok', 'web'].map(plat => (
              <button
                key={plat}
                onClick={() => setFilterPlatform(plat)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '600',
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: filterPlatform === plat ? 'var(--primary-light)' : '#f1f5f9',
                  color: filterPlatform === plat ? 'var(--primary-text)' : 'var(--text-secondary)',
                  textTransform: 'capitalize',
                  whiteSpace: 'nowrap'
                }}
              >
                {plat === 'messenger' ? 'Messenger' : plat === 'all' ? 'Tất cả' : plat}
              </button>
            ))}
          </div>
        </div>

        {/* Chat List */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {filteredChats.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)', fontSize: '13px' }}>
              Không có cuộc hội thoại nào
            </div>
          ) : (
            filteredChats.map(c => {
              const isSelected = c.id === activeChatId;
              return (
                <div
                  key={c.id}
                  onClick={() => {
                    setActiveChatId(c.id);
                    // Mark as read when selected
                    setConversations(prev => prev.map(chat => chat.id === c.id ? { ...chat, unread: false } : chat));
                  }}
                  style={{
                    padding: '16px',
                    borderBottom: '1px solid #f1f5f9',
                    cursor: 'pointer',
                    backgroundColor: isSelected ? '#f1f5f9' : 'transparent',
                    borderLeft: isSelected ? '4px solid var(--primary)' : '4px solid transparent',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ 
                        width: '32px', 
                        height: '32px', 
                        borderRadius: '50%', 
                        backgroundColor: '#e2e8f0', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        fontWeight: '600',
                        fontSize: '13px'
                      }}>{c.avatar}</div>
                      <div>
                        <div style={{ fontSize: '13.5px', fontWeight: c.unread ? '700' : '600', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {c.name}
                          {c.unread && <span style={{ width: '6px', height: '6px', backgroundColor: 'var(--danger)', borderRadius: '50%' }}></span>}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                          {getPlatformIcon(c.platform)}
                        </div>
                      </div>
                    </div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{c.time}</span>
                  </div>

                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', marginTop: '6px' }}>
                    {c.lastMessage}
                  </div>

                  {/* AI Autopilot Status indicator */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                    {c.is_bot_active ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '10px', padding: '2px 6px', borderRadius: '4px', backgroundColor: 'var(--success-light)', color: 'var(--success-text)', fontWeight: '600' }}>
                        <Zap size={10} /> AI Autopilot
                      </span>
                    ) : (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '10px', padding: '2px 6px', borderRadius: '4px', backgroundColor: 'var(--primary-light)', color: 'var(--primary-text)', fontWeight: '600' }}>
                        <UserCheck size={10} /> Merchant Rep
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 2. Active Chat Panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
        {activeChat ? (
          <>
            {/* Chat Header with Autopilot Toggle Switch */}
            <div style={{ 
              padding: '16px 24px', 
              borderBottom: '1px solid var(--border-color)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              backgroundColor: 'white',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ 
                  width: '40px', 
                  height: '40px', 
                  borderRadius: '50%', 
                  backgroundColor: 'var(--primary-light)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  color: 'var(--primary)'
                }}>{activeChat.avatar}</div>
                <div>
                  <h4 style={{ fontSize: '15px', fontWeight: '700' }}>{activeChat.name}</h4>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    Kênh: <span style={{ textTransform: 'capitalize' }}>{activeChat.platform}</span>
                  </span>
                </div>
              </div>

              {/* Bot Switch Switch */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '13px', fontWeight: '600', color: activeChat.is_bot_active ? 'var(--success-text)' : 'var(--text-secondary)' }}>
                  🤖 AI Trả Lời Tự Động
                </span>
                <button
                  onClick={() => toggleBotActive(activeChat.id)}
                  style={{
                    width: '50px',
                    height: '26px',
                    borderRadius: '13px',
                    backgroundColor: activeChat.is_bot_active ? 'var(--success)' : '#cbd5e1',
                    border: 'none',
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s ease'
                  }}
                >
                  <span style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: 'white',
                    position: 'absolute',
                    top: '3px',
                    left: activeChat.is_bot_active ? '27px' : '3px',
                    transition: 'left 0.2s ease',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                  }} />
                </button>
              </div>
            </div>

            {/* Conversation Messages View */}
            <div style={{ 
              flex: 1, 
              padding: '24px', 
              overflowY: 'auto', 
              backgroundColor: '#f8fafc',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}>
              
              {activeChat.messages.map((m, idx) => {
                let align = 'flex-start';
                let bg = '#ffffff';
                let color = 'var(--text-primary)';
                let border = '1px solid var(--border-color)';
                let label = '';

                if (m.sender === 'customer') {
                  align = 'flex-start';
                  bg = '#ffffff';
                  label = activeChat.name;
                } else if (m.sender === 'bot') {
                  align = 'flex-start';
                  bg = '#e0e7ff';
                  border = '1px solid var(--primary)';
                  color = 'var(--primary-text)';
                  label = '🤖 Quầy AI (Autopilot)';
                } else { // merchant human response
                  align = 'flex-end';
                  bg = 'var(--primary)';
                  color = 'white';
                  border = 'none';
                  label = '👨‍💼 Chủ shop';
                }

                return (
                  <div key={idx} style={{ alignSelf: align, maxWidth: '70%', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ 
                      fontSize: '10px', 
                      color: 'var(--text-muted)', 
                      alignSelf: m.sender === 'human' ? 'flex-end' : 'flex-start',
                      fontWeight: '600'
                    }}>{label} • {m.timestamp}</span>
                    <div style={{
                      padding: '12px 16px',
                      borderRadius: '12px',
                      backgroundColor: bg,
                      color: color,
                      border: border,
                      fontSize: '13.5px',
                      whiteSpace: 'pre-wrap',
                      lineHeight: '1.4',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                    }}>
                      {m.text}
                    </div>
                  </div>
                );
              })}

              {/* Bot Typing Simulator Indicator */}
              {isTyping && (
                <div style={{ alignSelf: 'flex-start', maxWidth: '70%', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: '600' }}>🤖 Quầy AI đang soạn tin...</span>
                  <div style={{
                    padding: '12px 20px',
                    borderRadius: '12px',
                    backgroundColor: '#e0e7ff',
                    border: '1px solid var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <span style={{ width: '6px', height: '6px', backgroundColor: 'var(--primary)', borderRadius: '50%', animation: 'typing 1s infinite 0s' }}></span>
                    <span style={{ width: '6px', height: '6px', backgroundColor: 'var(--primary)', borderRadius: '50%', animation: 'typing 1s infinite 0.15s' }}></span>
                    <span style={{ width: '6px', height: '6px', backgroundColor: 'var(--primary)', borderRadius: '50%', animation: 'typing 1s infinite 0.3s' }}></span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Bottom Input Area with Dual Simulator Modes */}
            <div style={{ borderTop: '1px solid var(--border-color)', padding: '16px 24px', backgroundColor: 'white' }}>
              
              {/* Simulator Sender Mode Toggle Selector */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                <button
                  type="button"
                  onClick={() => setSenderMode('customer')}
                  style={{
                    flex: 1,
                    padding: '6px 12px',
                    fontSize: '12px',
                    fontWeight: '600',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    cursor: 'pointer',
                    backgroundColor: senderMode === 'customer' ? 'var(--warning-light)' : '#f8fafc',
                    color: senderMode === 'customer' ? 'var(--warning-text)' : 'var(--text-secondary)',
                    borderColor: senderMode === 'customer' ? 'var(--warning)' : '#cbd5e1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <User size={14} /> Giả lập KHÁCH HÀNG nhắn (Kích hoạt AI trả lời)
                </button>
                <button
                  type="button"
                  onClick={() => setSenderMode('merchant')}
                  style={{
                    flex: 1,
                    padding: '6px 12px',
                    fontSize: '12px',
                    fontWeight: '600',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    cursor: 'pointer',
                    backgroundColor: senderMode === 'merchant' ? 'var(--primary-light)' : '#f8fafc',
                    color: senderMode === 'merchant' ? 'var(--primary-text)' : 'var(--text-secondary)',
                    borderColor: senderMode === 'merchant' ? 'var(--primary)' : '#cbd5e1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <UserCheck size={14} /> Chủ shop trả lời (Bằng tay)
                </button>
              </div>

              {/* Text Input and Button */}
              <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder={
                    senderMode === 'customer' 
                      ? 'Giả lập khách hàng hỏi: "Shop ơi còn áo size M không?", "ship nhiêu", "hoàn tiền cho t"...' 
                      : 'Nhập nội dung bạn muốn phản hồi bằng tay cho khách...'
                  }
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  style={{ 
                    padding: '10px 20px',
                    backgroundColor: senderMode === 'customer' ? 'var(--warning)' : 'var(--primary)'
                  }}
                >
                  <Send size={16} /> Gửi
                </button>
              </form>

              {/* Instructions and hints */}
              <div style={{ marginTop: '8px', fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <AlertCircle size={12} />
                <span>
                  {senderMode === 'customer' 
                    ? '💡 Nhập thử chốt đơn: "Chốt size L sđt 0987654321 địa chỉ 123 Nguyễn Trãi Q1" để xem AI trừ kho & tạo đơn thật.' 
                    : '💡 Tắt AI Trả Lời Tự Động ở trên để chủ shop có thể chat tay thoải mái mà không bị AI xen ngang.'}
                </span>
              </div>

            </div>
          </>
        ) : (
          <div style={{ display: 'flex', flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
            <MessageSquare size={48} style={{ marginBottom: '16px', color: 'var(--text-muted)' }} />
            <span>Vui lòng chọn một cuộc hội thoại từ danh sách để xem</span>
          </div>
        )}
      </div>

    </div>
  );
}
