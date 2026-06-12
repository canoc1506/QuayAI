import React, { useState } from 'react';
import { 
  Save, 
  Upload, 
  Plus, 
  Trash2, 
  Send, 
  Sparkles,
  Info,
  CheckCircle,
  Play
} from 'lucide-react';

export default function CopilotStudio({ 
  systemPrompt, 
  setSystemPrompt, 
  knowledgeFacts, 
  setKnowledgeFacts,
  products
}) {
  const [promptText, setPromptText] = useState(systemPrompt);
  const [newFact, setNewFact] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Test Arena states
  const [testMessages, setTestMessages] = useState([
    { sender: 'bot', text: 'Chào Boss! Em là Quầy AI. Hãy hỏi thử em bất kỳ câu hỏi nào để test kịch bản và luật của cửa hàng mình nhé!' }
  ]);
  const [testInput, setTestInput] = useState('');

  // Handle system prompt save
  const handleSavePrompt = () => {
    setSystemPrompt(promptText);
    alert('Đã cập nhật System Prompt kịch bản AI thành công!');
  };

  // Add knowledge fact
  const handleAddFact = (e) => {
    e.preventDefault();
    if (!newFact.trim()) return;
    setKnowledgeFacts(prev => [...prev, newFact.trim()]);
    setNewFact('');
  };

  // Delete knowledge fact
  const handleDeleteFact = (index) => {
    setKnowledgeFacts(prev => prev.filter((_, idx) => idx !== index));
  };

  // Simulated Chat Log Uploader
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(10);

    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsUploading(false);
            
            // Add new extracted facts to knowledge database
            const mockExtractedFacts = [
              `[Trích xuất từ ${file.name}] Đơn sỉ trên 10 cái được giảm 10%, sỉ trên 50 cái giảm 20%.`,
              `[Trích xuất từ ${file.name}] Shop mở thêm chi nhánh mới tại 456 CMT8, Quận 3 từ tháng sau.`,
              `[Trích xuất từ ${file.name}] Khách hàng thân thiết VIP được tặng quà nhỏ trong hộp đóng gói.`
            ];
            
            setKnowledgeFacts(prevFacts => [...prevFacts, ...mockExtractedFacts]);
            alert(`🎉 Đã tải lên và trích xuất thành công 3 thông tin từ lịch sử chat "${file.name}"! AI đã tự động học giọng điệu shop.`);
          }, 500);
          return 100;
        }
        return prev + 25;
      });
    }, 300);
  };

  // Run test arena bot logic
  const handleSendTestMessage = (e) => {
    e.preventDefault();
    if (!testInput.trim()) return;

    const userText = testInput.trim();
    setTestMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setTestInput('');

    // Simulate AI thinking and replying
    setTimeout(() => {
      // Logic matching identical to Inbox AI
      const msg = userText.toLowerCase();
      let reply = "";

      if (msg.includes('ship') || msg.includes('giao')) {
        reply = "Dạ shop mình áp dụng ship đồng giá 30,000đ toàn quốc ạ. Đơn từ 500,000đ trở lên được miễn phí vận chuyển Boss nhé! 🚚";
      } else if (msg.includes('sỉ') || msg.includes('buôn')) {
        reply = "Dạ để em báo lại cho chủ shop liên hệ trực tiếp báo giá sỉ/chiết khấu cho anh/chị ngay nhé ạ! (Luồng chuyển tiếp - Escalation tự động kích hoạt) 👨‍💼";
      } else if (msg.includes('hàng lỗi') || msg.includes('hoàn tiền')) {
        reply = "Dạ shop có chính sách hỗ trợ đổi trả miễn phí trong vòng 7 ngày nếu do lỗi sản xuất ạ. Đợi em kết nối với chủ shop để giải quyết khiếu nại này nhanh nhất ạ!";
      } else if (msg.includes('còn') || msg.includes('size')) {
        // Quick inventory scan
        let itemsInfo = products.map(p => `• ${p.name} (Tồn kho: ${p.stock})`).join('\n');
        reply = `Dạ dựa trên kho hàng thật, shop đang có sẵn các sản phẩm:\n${itemsInfo}\n\nAnh/chị cần chốt size nào em hướng dẫn mình đặt hàng nhé ạ!`;
      } else if (msg.includes('chốt') || msg.includes('mua')) {
        reply = "Dạ Boss ơi, sản phẩm này hiện có sẵn hàng ạ. Vui lòng cho em xin tên người nhận, số điện thoại và địa chỉ giao hàng để em lên đơn chốt luôn cho mình nhé ạ! 🥰";
      } else {
        reply = "Dạ Quầy AI xin chào ạ! Em đã đọc kỹ System Prompt của Boss và đang tư vấn khách theo đúng luật của QuayAI Boutique rồi ạ. Boss có thể ra đề bài khó hơn nhé! 🌸";
      }

      setTestMessages(prev => [...prev, { sender: 'bot', text: reply }]);
    }, 800);
  };

  return (
    <div style={{ animation: 'fadeIn 0.4s ease-out' }} className="grid-cols-2">
      
      {/* LEFT: System Prompt Settings & Upload Log */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* prompt instructions card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: '600' }}>Thiết lập Kịch bản AI (System Prompt)</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Quy định giọng điệu, phí ship và kịch bản chốt đơn. AI sẽ tuân thủ nghiêm ngặt các quy tắc này.
            </p>
          </div>
          
          <textarea
            value={promptText}
            onChange={e => setPromptText(e.target.value)}
            style={{ 
              height: '220px', 
              fontFamily: 'monospace', 
              fontSize: '13px', 
              lineHeight: '1.5',
              resize: 'vertical'
            }}
          />
          
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button 
              className="btn btn-primary" 
              onClick={handleSavePrompt}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Save size={16} /> Lưu cấu hình Prompt
            </button>
          </div>
        </div>

        {/* Upload Historical Chat Log to learn */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '17px', fontWeight: '600', marginBottom: '8px' }}>
            Huấn luyện bằng Lịch sử chat (Zero-Cold-Start)
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
            Tải lên file ghi chép lịch sử chat cũ của shop (Zalo, Messenger) để AI tự động trích xuất kiến thức và bắt chước giọng điệu tư vấn.
          </p>

          <div style={{
            border: '2px dashed var(--border-color)',
            borderRadius: '8px',
            padding: '24px 16px',
            textAlign: 'center',
            backgroundColor: '#f8fafc',
            cursor: 'pointer',
            position: 'relative'
          }}>
            {!isUploading ? (
              <>
                <Upload size={32} style={{ color: 'var(--text-secondary)', marginBottom: '8px' }} />
                <h5 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px' }}>Kéo & thả file chat log vào đây</h5>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Chấp nhận các định dạng .txt, .csv, .json (Max 10MB)</p>
                <input 
                  type="file" 
                  onChange={handleFileUpload}
                  style={{
                    position: 'absolute',
                    top: 0, left: 0, width: '100%', height: '100%',
                    opacity: 0, cursor: 'pointer'
                  }}
                />
              </>
            ) : (
              <div style={{ padding: '10px' }}>
                <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>Đang phân tích cấu trúc lịch sử chat...</div>
                <div style={{ width: '100%', height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${uploadProgress}%`, height: '100%', backgroundColor: 'var(--primary)', transition: 'width 0.2s ease' }} />
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '6px' }}>{uploadProgress}% Hoàn thành</div>
              </div>
            )}
          </div>
        </div>

        {/* Knowledge Base Base Facts */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '17px', fontWeight: '600', marginBottom: '12px' }}>
            Kho dữ liệu kiến thức bổ sung (RAG Facts)
          </h3>
          
          <form onSubmit={handleAddFact} style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <input 
              type="text" 
              placeholder="Ví dụ: Đơn sỉ tối thiểu từ 15 cái trở lên..."
              value={newFact}
              onChange={e => setNewFact(e.target.value)}
              style={{ fontSize: '13px' }}
            />
            <button type="submit" className="btn btn-primary" style={{ padding: '8px 14px' }}>
              <Plus size={16} />
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
            {knowledgeFacts.map((fact, index) => (
              <div 
                key={index} 
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  padding: '8px 12px', 
                  background: '#f1f5f9', 
                  borderRadius: '6px',
                  fontSize: '12.5px',
                  border: '1px solid var(--border-color)'
                }}
              >
                <span style={{ color: 'var(--text-primary)', lineHeight: '1.4' }}>{fact}</span>
                <button 
                  onClick={() => handleDeleteFact(index)}
                  style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '2px' }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* RIGHT: Live Testing Arena Sandbox */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: '520px' }}>
        <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '14px', marginBottom: '16px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={20} color="var(--primary)" />
            AI Sandbox Test Arena
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Kiểm thử nhanh cách AI đối thoại khi thay đổi cấu hình Prompt hoặc dữ liệu kiến thức ở bên trái.
          </p>
        </div>

        {/* Message Log */}
        <div style={{ 
          flex: 1, 
          overflowY: 'auto', 
          backgroundColor: '#fafbfc', 
          borderRadius: '8px', 
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          border: '1px solid var(--border-color)',
          maxHeight: '400px',
          minHeight: '320px'
        }}>
          {testMessages.map((m, idx) => (
            <div 
              key={idx} 
              style={{ 
                alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%'
              }}
            >
              <div style={{ 
                fontSize: '10px', 
                color: 'var(--text-secondary)', 
                marginBottom: '2px', 
                textAlign: m.sender === 'user' ? 'right' : 'left' 
              }}>
                {m.sender === 'user' ? 'Chủ shop giả lập khách hỏi' : '🤖 Quầy AI'}
              </div>
              
              <div style={{
                padding: '10px 14px',
                borderRadius: '8px',
                backgroundColor: m.sender === 'user' ? 'var(--warning-light)' : 'var(--primary-light)',
                color: m.sender === 'user' ? 'var(--warning-text)' : 'var(--primary-text)',
                border: `1px solid ${m.sender === 'user' ? 'var(--warning)' : 'var(--primary)'}`,
                fontSize: '13px',
                whiteSpace: 'pre-wrap',
                lineHeight: '1.4'
              }}>
                {m.text}
              </div>
            </div>
          ))}
        </div>

        {/* Typing Form */}
        <form onSubmit={handleSendTestMessage} style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
          <input 
            type="text" 
            placeholder="Hỏi AI: 'ship thế nào', 'quần jean còn hàng ko', 'muốn sỉ'..."
            value={testInput}
            onChange={e => setTestInput(e.target.value)}
            style={{ fontSize: '13px' }}
          />
          <button type="submit" className="btn btn-primary" style={{ padding: '0 16px' }}>
            <Play size={16} /> Chạy
          </button>
        </form>
        
        <div style={{ marginTop: '12px', display: 'flex', gap: '8px', alignItems: 'flex-start', padding: '10px', background: '#f8fafc', borderRadius: '6px', border: '1px solid #f1f5f9' }}>
          <Info size={16} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
            Sandbox này mô phỏng cách n8n nạp prompt của shop và thực hiện RAG trên cơ sở dữ liệu thật của trang <strong>Kho hàng</strong> để bạn thử nghiệm ngay.
          </p>
        </div>
      </div>

    </div>
  );
}
