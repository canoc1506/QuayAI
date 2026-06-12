import React, { useState } from 'react';
import { 
  Plus, 
  Minus, 
  Trash2, 
  Edit, 
  Check, 
  X, 
  AlertTriangle,
  FileSpreadsheet
} from 'lucide-react';

export default function Inventory({ products, setProducts }) {
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', price: 0, stock: 0, category: '' });
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState({ name: '', price: '', stock: '', category: 'Thời trang' });

  // Format Currency
  const formatVND = (num) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);
  };

  // Quick quantity modify
  const adjustStock = (id, amount) => {
    setProducts(prev => prev.map(p => {
      if (p.id === id) {
        return { ...p, stock: Math.max(0, p.stock + amount) };
      }
      return p;
    }));
  };

  // Start editing product
  const startEdit = (product) => {
    setEditingId(product.id);
    setEditForm({ 
      name: product.name, 
      price: product.price, 
      stock: product.stock, 
      category: product.category 
    });
  };

  // Save edit
  const saveEdit = (id) => {
    setProducts(prev => prev.map(p => {
      if (p.id === id) {
        return { 
          ...p, 
          name: editForm.name, 
          price: Number(editForm.price), 
          stock: Number(editForm.stock), 
          category: editForm.category 
        };
      }
      return p;
    }));
    setEditingId(null);
  };

  // Delete product
  const deleteProduct = (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này? AI sẽ không thể truy vấn thông tin sản phẩm này nữa.')) {
      setProducts(prev => prev.filter(p => p.id !== id));
    }
  };

  // Add new product
  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!addForm.name || !addForm.price || !addForm.stock) {
      alert('Vui lòng điền đầy đủ thông tin!');
      return;
    }

    const newProduct = {
      id: `p${Date.now()}`,
      name: addForm.name,
      price: Number(addForm.price),
      stock: Number(addForm.stock),
      category: addForm.category
    };

    setProducts(prev => [...prev, newProduct]);
    setAddForm({ name: '', price: '', stock: '', category: 'Thời trang' });
    setShowAddForm(false);
  };

  return (
    <div style={{ animation: 'fadeIn 0.4s ease-out' }}>
      
      {/* Top action header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: '600' }}>Danh sách sản phẩm ({products.length})</h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Quản lý tồn kho thật của cửa hàng. Dữ liệu này được AI truy vấn (RAG) để trả lời khách và trừ kho tự động khi tạo đơn.
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            className="btn btn-secondary" 
            onClick={() => alert('Đang tải file Excel tồn kho... (Demo: Tính năng tự động đọc file và tạo danh sách sản phẩm)')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <FileSpreadsheet size={16} /> Import Excel
          </button>
          
          <button 
            className="btn btn-primary" 
            onClick={() => setShowAddForm(!showAddForm)}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Plus size={16} /> Thêm sản phẩm
          </button>
        </div>
      </div>

      {/* Add Product Form Collapse */}
      {showAddForm && (
        <div className="card" style={{ marginBottom: '24px', backgroundColor: '#f8fafc', borderColor: 'var(--primary)' }}>
          <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '15px', fontWeight: '700', marginBottom: '16px' }}>Thêm sản phẩm mới vào danh mục</h4>
          <form onSubmit={handleAddProduct} style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-end' }}>
            <div style={{ flex: '2', minWidth: '200px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>Tên sản phẩm</label>
              <input 
                type="text" 
                placeholder="Ví dụ: Áo khoác Blazer Hàn Quốc"
                value={addForm.name}
                onChange={e => setAddForm({...addForm, name: e.target.value})}
              />
            </div>
            
            <div style={{ flex: '1', minWidth: '120px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>Giá bán (VND)</label>
              <input 
                type="number" 
                placeholder="250000"
                value={addForm.price}
                onChange={e => setAddForm({...addForm, price: e.target.value})}
              />
            </div>
            
            <div style={{ flex: '1', minWidth: '100px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>Số lượng nhập</label>
              <input 
                type="number" 
                placeholder="50"
                value={addForm.stock}
                onChange={e => setAddForm({...addForm, stock: e.target.value})}
              />
            </div>

            <div style={{ flex: '1', minWidth: '120px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>Phân loại</label>
              <select 
                value={addForm.category}
                onChange={e => setAddForm({...addForm, category: e.target.value})}
              >
                <option value="Thời trang">Thời trang</option>
                <option value="Phụ kiện">Phụ kiện</option>
                <option value="Khác">Khác</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="submit" className="btn btn-primary">Lưu lại</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Hủy</button>
            </div>
          </form>
        </div>
      )}

      {/* Main SaaS Inventory Table */}
      <div className="card" style={{ padding: '0', overflowHidden: true }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '16px 20px', fontWeight: '600' }}>Mã sản phẩm</th>
              <th style={{ padding: '16px 20px', fontWeight: '600' }}>Tên sản phẩm</th>
              <th style={{ padding: '16px 20px', fontWeight: '600' }}>Danh mục</th>
              <th style={{ padding: '16px 20px', fontWeight: '600' }}>Giá bán</th>
              <th style={{ padding: '16px 20px', fontWeight: '600', width: '180px' }}>Tồn kho</th>
              <th style={{ padding: '16px 20px', fontWeight: '600' }}>Trạng thái AI</th>
              <th style={{ padding: '16px 20px', fontWeight: '600', textAlign: 'center' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => {
              const isEditing = editingId === p.id;
              
              // Stock alert flags
              let statusLabel = 'Còn hàng';
              let badgeColor = 'var(--success-light)';
              let textColor = 'var(--success-text)';
              
              if (p.stock === 0) {
                statusLabel = 'Hết hàng';
                badgeColor = 'var(--danger-light)';
                textColor = 'var(--danger-text)';
              } else if (p.stock < 5) {
                statusLabel = 'Sắp hết hàng';
                badgeColor = 'var(--warning-light)';
                textColor = 'var(--warning-text)';
              }

              return (
                <tr key={p.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background-color 0.15s' }} className="table-row-hover">
                  
                  {/* SKU/ID */}
                  <td style={{ padding: '16px 20px', fontWeight: '600', color: 'var(--text-secondary)' }}>
                    {p.id.toUpperCase()}
                  </td>

                  {/* Name */}
                  <td style={{ padding: '16px 20px' }}>
                    {isEditing ? (
                      <input 
                        type="text" 
                        value={editForm.name} 
                        onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                        style={{ padding: '6px 10px', fontSize: '13.5px' }}
                      />
                    ) : (
                      <span style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{p.name}</span>
                    )}
                  </td>

                  {/* Category */}
                  <td style={{ padding: '16px 20px', color: 'var(--text-secondary)' }}>
                    {isEditing ? (
                      <select 
                        value={editForm.category}
                        onChange={e => setEditForm({ ...editForm, category: e.target.value })}
                        style={{ padding: '6px 10px', fontSize: '13.5px' }}
                      >
                        <option value="Thời trang">Thời trang</option>
                        <option value="Phụ kiện">Phụ kiện</option>
                        <option value="Khác">Khác</option>
                      </select>
                    ) : (
                      p.category
                    )}
                  </td>

                  {/* Price */}
                  <td style={{ padding: '16px 20px', fontWeight: '600' }}>
                    {isEditing ? (
                      <input 
                        type="number" 
                        value={editForm.price} 
                        onChange={e => setEditForm({ ...editForm, price: e.target.value })}
                        style={{ padding: '6px 10px', fontSize: '13.5px', width: '100px' }}
                      />
                    ) : (
                      formatVND(p.price)
                    )}
                  </td>

                  {/* Stock Level Modifier */}
                  <td style={{ padding: '16px 20px' }}>
                    {isEditing ? (
                      <input 
                        type="number" 
                        value={editForm.stock} 
                        onChange={e => setEditForm({ ...editForm, stock: e.target.value })}
                        style={{ padding: '6px 10px', fontSize: '13.5px', width: '80px' }}
                      />
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button 
                          onClick={() => adjustStock(p.id, -1)}
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '4px',
                            border: '1px solid var(--border-color)',
                            background: '#f8fafc',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <Minus size={12} />
                        </button>
                        
                        <span style={{ minWidth: '24px', textAlign: 'center', fontWeight: 'bold' }}>{p.stock}</span>
                        
                        <button 
                          onClick={() => adjustStock(p.id, 1)}
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '4px',
                            border: '1px solid var(--border-color)',
                            background: '#f8fafc',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    )}
                  </td>

                  {/* AI Status Badge */}
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ 
                      fontSize: '11px', 
                      padding: '4px 8px', 
                      borderRadius: '4px', 
                      backgroundColor: badgeColor, 
                      color: textColor,
                      fontWeight: '600'
                    }}>
                      {statusLabel}
                    </span>
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                    {isEditing ? (
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '6px' }}>
                        <button 
                          onClick={() => saveEdit(p.id)}
                          style={{ background: 'var(--success-light)', color: 'var(--success-text)', border: 'none', padding: '6px', borderRadius: '4px', cursor: 'pointer' }}
                        >
                          <Check size={14} />
                        </button>
                        <button 
                          onClick={() => setEditingId(null)}
                          style={{ background: 'var(--danger-light)', color: 'var(--danger-text)', border: 'none', padding: '6px', borderRadius: '4px', cursor: 'pointer' }}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                        <button 
                          onClick={() => startEdit(p)}
                          style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px' }}
                          title="Chỉnh sửa sản phẩm"
                        >
                          <Edit size={16} />
                        </button>
                        
                        <button 
                          onClick={() => deleteProduct(p.id)}
                          style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                          title="Xóa sản phẩm"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </td>
                  
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Warning box */}
      <div className="card" style={{ marginTop: '24px', borderLeft: '4px solid var(--warning)', backgroundColor: 'var(--warning-light)', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
        <AlertTriangle size={20} color="var(--warning-text)" style={{ flexShrink: '0', marginTop: '2px' }} />
        <div>
          <h5 style={{ fontWeight: '700', color: 'var(--warning-text)', fontSize: '14px' }}>Cơ chế AI nhận biết tồn kho (RAG Context)</h5>
          <p style={{ fontSize: '13px', color: '#78350f', marginTop: '4px', lineHeight: '1.4' }}>
            Khi khách hàng hỏi về một sản phẩm, hệ thống n8n sẽ tự động thực hiện truy vấn thông tin sản phẩm trong danh sách này để điền vào ngữ cảnh của AI.
            Nếu bạn sửa số lượng sản phẩm về 0, AI sẽ <strong>tự động trả lời lịch sự từ chối mua sản phẩm đó</strong>. Bạn có thể kiểm tra luồng hoạt động này trực tiếp tại trang <strong>Hộp thoại</strong> hoặc <strong>Luồng n8n</strong>.
          </p>
        </div>
      </div>

    </div>
  );
}
