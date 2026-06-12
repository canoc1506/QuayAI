import React, { useState } from 'react';
import { 
  Play, 
  Terminal, 
  RefreshCw, 
  Database, 
  Cpu, 
  MessageSquare, 
  AlertTriangle, 
  CheckCircle,
  Eye
} from 'lucide-react';

export default function N8nVisualizer({ n8nLogs, setN8nLogs }) {
  const [activeStep, setActiveStep] = useState(null);
  const [runningSimulation, setRunningSimulation] = useState(false);
  const [simMessage, setSimMessage] = useState('');
  const [selectedLog, setSelectedLog] = useState(null);

  // Flow simulation step list
  const steps = [
    { id: 1, name: 'Webhook Listener', type: 'trigger', desc: 'Nhận payload Zalo/FB' },
    { id: 2, name: 'Intent Classifier', type: 'router', desc: 'Phân loại: Inquiry, Sỉ, Khiếu nại' },
    { id: 3, name: 'RAG Context Query', type: 'query', desc: 'Đọc tồn kho & ship từ DB' },
    { id: 4, name: 'LLM Inference API', type: 'model', desc: 'Gọi OpenAI tạo câu trả lời' },
    { id: 5, name: 'Escalation Check', type: 'logic', desc: 'Kiểm tra xem có cần chuyển sếp' },
    { id: 6, name: 'Reply Dispatcher', type: 'dispatch', desc: 'Gửi tin nhắn ngược về KH' }
  ];

  // Run visualizer simulation
  const runSimulation = () => {
    if (runningSimulation) return;
    
    const mockMessages = [
      "Quần jean nam baggy size 32 giá sao shop?",
      "Tôi muốn đổi cái váy hoa nhí bị chật",
      "Shop có sỉ áo thun basic slg 100 cái ko?",
      "Còn mũ lưỡi trai denim ko em?",
      "Ship HN mất bao lâu shop ơi?"
    ];
    
    const randomMsg = mockMessages[Math.floor(Math.random() * mockMessages.length)];
    setSimMessage(randomMsg);
    setRunningSimulation(true);
    setActiveStep(1);

    const logId = Date.now() + Math.random().toString(36).substr(2, 5);
    const timestamp = new Date().toLocaleTimeString();

    // Step 1: Webhook
    setTimeout(() => {
      setActiveStep(2);
      // Log step 1
      setN8nLogs(prev => [
        {
          id: logId,
          timestamp,
          event: 'Webhook Triggered',
          platform: 'zalo',
          customer: 'Test Simulator',
          details: `Payload: { message: "${randomMsg}", platform: "zalo_oa" }`
        },
        ...prev
      ]);
    }, 800);

    // Step 2: Intent Classifier
    setTimeout(() => {
      setActiveStep(3);
      let intent = 'INQUIRY';
      if (randomMsg.includes('đổi') || randomMsg.includes('chật')) intent = 'COMPLAINT_RETURN';
      if (randomMsg.includes('sỉ')) intent = 'WHOLESALE_QUERY';
      
      setN8nLogs(prev => [
        {
          id: logId + '-2',
          timestamp,
          event: 'n8n Intent Router',
          platform: 'zalo',
          customer: 'Test Simulator',
          details: `Classification: "${intent}". Routing to sub-workflow.`
        },
        ...prev
      ]);
    }, 1600);

    // Step 3: RAG Query
    setTimeout(() => {
      setActiveStep(4);
      setN8nLogs(prev => [
        {
          id: logId + '-3',
          timestamp,
          event: 'Supabase Vector Search',
          platform: 'zalo',
          customer: 'Test Simulator',
          details: 'Queried tables: products, knowledge_base. Context token: 182 tokens.'
        },
        ...prev
      ]);
    }, 2400);

    // Step 4: Model call
    setTimeout(() => {
      setActiveStep(5);
      setN8nLogs(prev => [
        {
          id: logId + '-4',
          timestamp,
          event: 'LLM Response Generation',
          platform: 'zalo',
          customer: 'Test Simulator',
          details: 'Invoked gpt-4o-mini. Prompt completion took 920ms.'
        },
        ...prev
      ]);
    }, 3200);

    // Step 5: Escalation logic
    setTimeout(() => {
      setActiveStep(6);
      const isEscalated = randomMsg.includes('đổi') || randomMsg.includes('chật') || randomMsg.includes('sỉ');
      setN8nLogs(prev => [
        {
          id: logId + '-5',
          timestamp,
          event: 'Escalation Switch Node',
          platform: 'zalo',
          customer: 'Test Simulator',
          details: isEscalated 
            ? 'Action: Escalated to Owner. sets is_bot_active = false.' 
            : 'Action: Standard reply allowed.'
        },
        ...prev
      ]);
    }, 4000);

    // Step 6: Dispatcher
    setTimeout(() => {
      setActiveStep(null);
      setRunningSimulation(false);
      setN8nLogs(prev => [
        {
          id: logId + '-6',
          timestamp,
          event: 'Message Dispatched',
          platform: 'zalo',
          customer: 'Test Simulator',
          details: 'Dispatched response code 200 via Zalo OA SendMessage API.'
        },
        ...prev
      ]);
    }, 4800);
  };

  return (
    <div style={{ animation: 'fadeIn 0.4s ease-out' }} className="grid-cols-3">
      
      {/* LEFT & CENTER: Interactive Node Graph */}
      <div className="card" style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: '600' }}>Quy trình tự động hóa n8n (Live Flow Graph)</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Trực quan hóa hoạt động của các Node trong luồng webhook từ lúc khách hàng chat đến khi AI phản hồi.
            </p>
          </div>

          <button 
            className="btn btn-primary" 
            onClick={runSimulation}
            disabled={runningSimulation}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Play size={16} /> {runningSimulation ? 'Đang giả lập chạy...' : 'Mô phỏng kích hoạt Webhook'}
          </button>
        </div>

        {runningSimulation && (
          <div style={{ padding: '10px 14px', background: 'var(--warning-light)', border: '1px solid var(--warning)', borderRadius: '6px', fontSize: '13px', color: 'var(--warning-text)' }}>
            💬 <strong>Giả lập khách gửi:</strong> "{simMessage}"
          </div>
        )}

        {/* Interactive SVG Nodes Diagram */}
        <div style={{ 
          height: '340px', 
          border: '1px solid var(--border-color)', 
          borderRadius: '8px', 
          backgroundColor: '#f8fafc',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'auto'
        }}>
          
          <svg width="600" height="280" style={{ overflow: 'visible' }}>
            {/* Draw Path Arrows */}
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#94a3b8" />
              </marker>
              <marker id="arrow-active" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="var(--success)" />
              </marker>
            </defs>

            {/* Arrows */}
            <path d="M 90,140 L 140,140" stroke={activeStep >= 2 ? 'var(--success)' : '#94a3b8'} strokeWidth="2" markerEnd={activeStep >= 2 ? 'url(#arrow-active)' : 'url(#arrow)'} />
            <path d="M 230,140 L 280,140" stroke={activeStep >= 3 ? 'var(--success)' : '#94a3b8'} strokeWidth="2" markerEnd={activeStep >= 3 ? 'url(#arrow-active)' : 'url(#arrow)'} />
            <path d="M 370,140 L 420,140" stroke={activeStep >= 4 ? 'var(--success)' : '#94a3b8'} strokeWidth="2" markerEnd={activeStep >= 4 ? 'url(#arrow-active)' : 'url(#arrow)'} />
            
            {/* Branching from LLM: 1 to Dispatcher, 1 to Escalation */}
            <path d="M 510,140 L 560,140" stroke={activeStep >= 5 ? 'var(--success)' : '#94a3b8'} strokeWidth="2" markerEnd={activeStep >= 5 ? 'url(#arrow-active)' : 'url(#arrow)'} />
            <path d="M 465,180 L 465,220 L 370,220" stroke={activeStep >= 6 ? 'var(--success)' : '#94a3b8'} strokeWidth="2" markerEnd={activeStep >= 6 ? 'url(#arrow-active)' : 'url(#arrow)'} />
            <path d="M 280,220 L 230,220" stroke={activeStep >= 6 ? 'var(--success)' : '#94a3b8'} strokeWidth="2" markerEnd={activeStep >= 6 ? 'url(#arrow-active)' : 'url(#arrow)'} />

            {/* Node 1: Webhook */}
            <g transform="translate(10, 100)">
              <rect width="80" height="80" rx="8" fill="white" stroke={activeStep === 1 ? 'var(--success)' : 'var(--border-color)'} strokeWidth="2" style={{ animation: activeStep === 1 ? 'pulse-node-active 1.5s infinite' : '' }} />
              <text x="40" y="35" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text-primary)">Webhook</text>
              <text x="40" y="55" textAnchor="middle" fontSize="9" fill="var(--text-secondary)">Zalo/FB In</text>
              <circle cx="40" cy="15" r="4" fill="var(--primary)" />
            </g>

            {/* Node 2: Classifier */}
            <g transform="translate(150, 100)">
              <rect width="80" height="80" rx="8" fill="white" stroke={activeStep === 2 ? 'var(--success)' : 'var(--border-color)'} strokeWidth="2" style={{ animation: activeStep === 2 ? 'pulse-node-active 1.5s infinite' : '' }} />
              <text x="40" y="30" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text-primary)">Classifier</text>
              <text x="40" y="45" textAnchor="middle" fontSize="9" fill="var(--text-secondary)">Phân tích</text>
              <text x="40" y="58" textAnchor="middle" fontSize="9" fill="var(--text-secondary)">Ý định khách</text>
            </g>

            {/* Node 3: RAG Query */}
            <g transform="translate(290, 100)">
              <rect width="80" height="80" rx="8" fill="white" stroke={activeStep === 3 ? 'var(--success)' : 'var(--border-color)'} strokeWidth="2" style={{ animation: activeStep === 3 ? 'pulse-node-active 1.5s infinite' : '' }} />
              <text x="40" y="30" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text-primary)">RAG DB</text>
              <text x="40" y="45" textAnchor="middle" fontSize="9" fill="var(--text-secondary)">Check tồn kho</text>
              <text x="40" y="58" textAnchor="middle" fontSize="9" fill="var(--text-secondary)">& Phí ship</text>
            </g>

            {/* Node 4: LLM */}
            <g transform="translate(430, 100)">
              <rect width="80" height="80" rx="8" fill="white" stroke={activeStep === 4 ? 'var(--success)' : 'var(--border-color)'} strokeWidth="2" style={{ animation: activeStep === 4 ? 'pulse-node-active 1.5s infinite' : '' }} />
              <text x="40" y="30" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text-primary)">LLM Model</text>
              <text x="40" y="45" textAnchor="middle" fontSize="9" fill="var(--text-secondary)">GPT-4o-Mini</text>
              <text x="40" y="58" textAnchor="middle" fontSize="9" fill="var(--text-secondary)">Tạo câu trả lời</text>
            </g>

            {/* Node 5: Logic Check (Escalation) */}
            <g transform="translate(430, 210)">
              <rect width="80" height="60" rx="8" fill="white" stroke={activeStep === 5 ? 'var(--success)' : 'var(--border-color)'} strokeWidth="2" style={{ animation: activeStep === 5 ? 'pulse-node-active 1.5s infinite' : '' }} />
              <text x="40" y="25" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text-primary)">Escalate?</text>
              <text x="40" y="40" textAnchor="middle" fontSize="9" fill="var(--text-secondary)">Chuyển sếp</text>
            </g>

            {/* Node 6: Dispatcher */}
            <g transform="translate(290, 210)">
              <rect width="80" height="60" rx="8" fill="white" stroke={activeStep === 6 ? 'var(--success)' : 'var(--border-color)'} strokeWidth="2" style={{ animation: activeStep === 6 ? 'pulse-node-active 1.5s infinite' : '' }} />
              <text x="40" y="25" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text-primary)">Dispatcher</text>
              <text x="40" y="40" textAnchor="middle" fontSize="9" fill="var(--text-secondary)">Gửi lại Zalo</text>
            </g>

          </svg>

        </div>
      </div>

      {/* RIGHT: Live Logs Terminal Console */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: '440px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '14px', marginBottom: '16px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '17px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Terminal size={18} />
            n8n Debug Console
          </h3>
          
          <button 
            style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--text-secondary)' }}
            onClick={() => { setN8nLogs([]); setSelectedLog(null); }}
          >
            <RefreshCw size={12} /> Clear
          </button>
        </div>

        {/* Logs terminal */}
        <div style={{ 
          flex: 1, 
          overflowY: 'auto', 
          backgroundColor: '#0f172a', 
          color: '#38bdf8', 
          fontFamily: 'monospace',
          fontSize: '11px', 
          padding: '12px',
          borderRadius: '6px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          maxHeight: '220px'
        }}>
          {n8nLogs.length === 0 ? (
            <div style={{ color: '#64748b', textAlign: 'center', padding: '16px' }}>
              &gt; No active logs. Trigger chat simulator or webhook to monitor...
            </div>
          ) : (
            n8nLogs.map((log) => (
              <div 
                key={log.id} 
                onClick={() => setSelectedLog(log)}
                style={{ 
                  cursor: 'pointer', 
                  borderBottom: '1px solid #1e293b', 
                  paddingBottom: '4px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <span>[{log.timestamp}] {log.event}</span>
                <button style={{ background: 'none', border: 'none', color: '#10b981', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                  <Eye size={10} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Selected Log Inspector */}
        {selectedLog ? (
          <div style={{ marginTop: '16px', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '12px', backgroundColor: '#f8fafc' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', marginBottom: '4px', color: 'var(--text-primary)' }}>
              🔎 Log Inspector: {selectedLog.event}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span><strong>Thời gian:</strong> {selectedLog.timestamp}</span>
              <span><strong>Khách hàng:</strong> {selectedLog.customer} ({selectedLog.platform})</span>
              <span><strong>Chi tiết:</strong></span>
              <pre style={{ 
                margin: '4px 0 0 0', 
                padding: '6px', 
                backgroundColor: '#ffffff', 
                border: '1px solid var(--border-color)', 
                borderRadius: '4px',
                whiteSpace: 'pre-wrap',
                fontSize: '10px',
                color: '#334155'
              }}>{selectedLog.details}</pre>
            </div>
          </div>
        ) : (
          <div style={{ marginTop: '16px', fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', padding: '12px', background: '#f8fafc', borderRadius: '6px', border: '1px dashed var(--border-color)' }}>
            Chọn một dòng Log ở trên để xem chi tiết Payload dữ liệu JSON truyền vào/ra.
          </div>
        )}

      </div>

    </div>
  );
}
