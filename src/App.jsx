import React, { useState, useEffect } from 'react';
import { Plus, Camera, Users, Receipt, Calculator, Share, Download, Check, X, Edit2, Trash2, QrCode, Send } from 'lucide-react';

const WarikanApp = () => {
  const [currentView, setCurrentView] = useState('home');
  const [events, setEvents] = useState([
    {
      id: 1,
      title: '忘年会2024',
      date: '2024-12-20',
      location: '渋谷居酒屋',
      currency: 'JPY',
      participants: [
        { id: 1, name: '田中太郎', contact: 'tanaka@line.me', role: 'organizer' },
        { id: 2, name: '佐藤花子', contact: 'sato@line.me', role: 'member' },
        { id: 3, name: '鈴木一郎', contact: 'suzuki@line.me', role: 'member' }
      ],
      expenses: [
        { id: 1, payerId: 1, amount: 15000, category: '飲食', note: '一次会', attendees: [1,2,3] },
        { id: 2, payerId: 2, amount: 8000, category: '飲食', note: '二次会', attendees: [1,2] }
      ]
    }
  ]);
  
  const [selectedEvent, setSelectedEvent] = useState(events[0]);
  const [newEvent, setNewEvent] = useState({ title: '', date: '', location: '', currency: 'JPY' });
  const [newParticipant, setNewParticipant] = useState({ name: '', contact: '' });
  const [newExpense, setNewExpense] = useState({ payerId: '', amount: '', category: '飲食', note: '', attendees: [] });

  const categories = ['飲食', '交通', '宿泊', '雑費'];
  const templates = [
    { name: '飲み会', categories: ['飲食', '交通'], rules: [] },
    { name: '旅行', categories: ['交通', '宿泊', '飲食', '雑費'], rules: [] },
    { name: '合宿', categories: ['宿泊', '飲食', '交通', '雑費'], rules: [] }
  ];

  // 清算計算ロジック
  const calculateSettlement = (event) => {
    const balances = {};
    
    // 各参加者のバランス初期化
    event.participants.forEach(p => {
      balances[p.id] = { name: p.name, paid: 0, owes: 0, balance: 0 };
    });

    // 支払額計算
    event.expenses.forEach(expense => {
      balances[expense.payerId].paid += expense.amount;
      
      // 参加者数で均等割り
      const perPerson = Math.floor(expense.amount / expense.attendees.length);
      expense.attendees.forEach(attendeeId => {
        balances[attendeeId].owes += perPerson;
      });
    });

    // バランス計算
    Object.keys(balances).forEach(id => {
      balances[id].balance = balances[id].paid - balances[id].owes;
    });

    // 最小送金計算（貪欲法）
    const settlements = [];
    const debtors = Object.entries(balances).filter(([_, b]) => b.balance < 0).map(([id, b]) => ({ id: parseInt(id), ...b }));
    const creditors = Object.entries(balances).filter(([_, b]) => b.balance > 0).map(([id, b]) => ({ id: parseInt(id), ...b }));
    
    debtors.sort((a, b) => a.balance - b.balance);
    creditors.sort((a, b) => b.balance - a.balance);

    let i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
      const debt = Math.abs(debtors[i].balance);
      const credit = creditors[j].balance;
      const amount = Math.min(debt, credit);
      
      settlements.push({
        from: debtors[i].name,
        fromId: debtors[i].id,
        to: creditors[j].name,
        toId: creditors[j].id,
        amount: amount
      });
      
      debtors[i].balance += amount;
      creditors[j].balance -= amount;
      
      if (debtors[i].balance === 0) i++;
      if (creditors[j].balance === 0) j++;
    }

    return { balances, settlements };
  };

  const addEvent = () => {
    if (!newEvent.title || !newEvent.date) return;
    
    const event = {
      id: Date.now(),
      ...newEvent,
      participants: [],
      expenses: []
    };
    
    setEvents([...events, event]);
    setNewEvent({ title: '', date: '', location: '', currency: 'JPY' });
    setCurrentView('home');
  };

  const addParticipant = () => {
    if (!newParticipant.name) return;
    
    const participant = {
      id: Date.now(),
      ...newParticipant,
      role: selectedEvent.participants.length === 0 ? 'organizer' : 'member'
    };
    
    const updatedEvent = {
      ...selectedEvent,
      participants: [...selectedEvent.participants, participant]
    };
    
    setSelectedEvent(updatedEvent);
    setEvents(events.map(e => e.id === selectedEvent.id ? updatedEvent : e));
    setNewParticipant({ name: '', contact: '' });
  };

  const addExpense = () => {
    if (!newExpense.payerId || !newExpense.amount) return;
    
    const expense = {
      id: Date.now(),
      payerId: parseInt(newExpense.payerId),
      amount: parseInt(newExpense.amount),
      category: newExpense.category,
      note: newExpense.note,
      attendees: newExpense.attendees.length > 0 ? newExpense.attendees : selectedEvent.participants.map(p => p.id)
    };
    
    const updatedEvent = {
      ...selectedEvent,
      expenses: [...selectedEvent.expenses, expense]
    };
    
    setSelectedEvent(updatedEvent);
    setEvents(events.map(e => e.id === selectedEvent.id ? updatedEvent : e));
    setNewExpense({ payerId: '', amount: '', category: '飲食', note: '', attendees: [] });
  };

  const renderHome = () => (
    <div className="p-4">
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white mb-6">
        <h2 className="text-2xl font-bold mb-2">割り勘マネージャー</h2>
        <p className="opacity-90">飲み会・旅行の支出を簡単管理</p>
      </div>
      
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">イベント一覧</h3>
        <button 
          onClick={() => setCurrentView('newEvent')}
          className="bg-blue-500 text-white p-3 rounded-full shadow-lg hover:bg-blue-600"
        >
          <Plus size={20} />
        </button>
      </div>
      
      <div className="space-y-4">
        {events.map(event => (
          <div 
            key={event.id}
            onClick={() => { setSelectedEvent(event); setCurrentView('eventDetail'); }}
            className="bg-white rounded-lg p-4 shadow-sm border cursor-pointer hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-semibold text-gray-800">{event.title}</h4>
                <p className="text-sm text-gray-500">{event.date} • {event.location}</p>
                <p className="text-xs text-gray-400 mt-1">
                  参加者 {event.participants.length}人 • 支出 {event.expenses.length}件
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-blue-600">
                  {event.expenses.reduce((sum, e) => sum + e.amount, 0).toLocaleString()}円
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderNewEvent = () => (
    <div className="p-4">
      <div className="flex items-center mb-6">
        <button 
          onClick={() => setCurrentView('home')}
          className="p-2 rounded-lg hover:bg-gray-100 mr-3"
        >
          <X size={20} />
        </button>
        <h2 className="text-xl font-semibold">新しいイベント</h2>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">イベント名</label>
          <input 
            type="text"
            value={newEvent.title}
            onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="忘年会2024"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">日時</label>
          <input 
            type="date"
            value={newEvent.date}
            onChange={(e) => setNewEvent({...newEvent, date: e.target.value})}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">場所</label>
          <input 
            type="text"
            value={newEvent.location}
            onChange={(e) => setNewEvent({...newEvent, location: e.target.value})}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="渋谷居酒屋"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">通貨</label>
          <select 
            value={newEvent.currency}
            onChange={(e) => setNewEvent({...newEvent, currency: e.target.value})}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="JPY">日本円 (¥)</option>
            <option value="USD">米ドル ($)</option>
            <option value="EUR">ユーロ (€)</option>
          </select>
        </div>

        <button 
          onClick={addEvent}
          className="w-full bg-blue-500 text-white py-3 rounded-lg font-medium hover:bg-blue-600 transition-colors"
        >
          イベントを作成
        </button>
      </div>
    </div>
  );

  const renderEventDetail = () => {
    const { balances, settlements } = calculateSettlement(selectedEvent);
    
    return (
      <div className="p-4">
        <div className="flex items-center mb-6">
          <button 
            onClick={() => setCurrentView('home')}
            className="p-2 rounded-lg hover:bg-gray-100 mr-3"
          >
            <X size={20} />
          </button>
          <div>
            <h2 className="text-xl font-semibold">{selectedEvent.title}</h2>
            <p className="text-sm text-gray-500">{selectedEvent.date} • {selectedEvent.location}</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 mb-6">
          <button 
            onClick={() => setCurrentView('participants')}
            className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center hover:bg-blue-100"
          >
            <Users size={20} className="mx-auto mb-1 text-blue-600" />
            <div className="text-xs text-blue-600">参加者</div>
            <div className="text-sm font-medium">{selectedEvent.participants.length}人</div>
          </button>
          
          <button 
            onClick={() => setCurrentView('expenses')}
            className="bg-green-50 border border-green-200 rounded-lg p-3 text-center hover:bg-green-100"
          >
            <Receipt size={20} className="mx-auto mb-1 text-green-600" />
            <div className="text-xs text-green-600">支出</div>
            <div className="text-sm font-medium">{selectedEvent.expenses.length}件</div>
          </button>
          
          <button 
            onClick={() => setCurrentView('settlement')}
            className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-center hover:bg-purple-100"
          >
            <Calculator size={20} className="mx-auto mb-1 text-purple-600" />
            <div className="text-xs text-purple-600">清算</div>
            <div className="text-sm font-medium">{settlements.length}件</div>
          </button>
          
          <button className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-center hover:bg-orange-100">
            <Share size={20} className="mx-auto mb-1 text-orange-600" />
            <div className="text-xs text-orange-600">共有</div>
            <div className="text-sm font-medium">QR</div>
          </button>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <h3 className="font-medium text-gray-800 mb-2">イベント概要</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">総支出:</span>
              <span className="font-medium ml-1">
                {selectedEvent.expenses.reduce((sum, e) => sum + e.amount, 0).toLocaleString()}円
              </span>
            </div>
            <div>
              <span className="text-gray-500">参加者:</span>
              <span className="font-medium ml-1">{selectedEvent.participants.length}人</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderParticipants = () => (
    <div className="p-4">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <button 
            onClick={() => setCurrentView('eventDetail')}
            className="p-2 rounded-lg hover:bg-gray-100 mr-3"
          >
            <X size={20} />
          </button>
          <h2 className="text-xl font-semibold">参加者管理</h2>
        </div>
      </div>

      <div className="space-y-4 mb-6">
        {selectedEvent.participants.map(participant => (
          <div key={participant.id} className="bg-white rounded-lg p-4 border flex justify-between items-center">
            <div>
              <h4 className="font-medium">{participant.name}</h4>
              <p className="text-sm text-gray-500">{participant.contact}</p>
              {participant.role === 'organizer' && (
                <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full mt-1">
                  幹事
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="font-medium mb-3">参加者を追加</h3>
        <div className="space-y-3">
          <input 
            type="text"
            value={newParticipant.name}
            onChange={(e) => setNewParticipant({...newParticipant, name: e.target.value})}
            className="w-full p-3 border border-gray-300 rounded-lg"
            placeholder="名前"
          />
          <input 
            type="text"
            value={newParticipant.contact}
            onChange={(e) => setNewParticipant({...newParticipant, contact: e.target.value})}
            className="w-full p-3 border border-gray-300 rounded-lg"
            placeholder="連絡先（LINE ID/メール）"
          />
          <button 
            onClick={addParticipant}
            className="w-full bg-blue-500 text-white py-3 rounded-lg font-medium hover:bg-blue-600"
          >
            追加
          </button>
        </div>
      </div>
    </div>
  );

  const renderExpenses = () => (
    <div className="p-4">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <button 
            onClick={() => setCurrentView('eventDetail')}
            className="p-2 rounded-lg hover:bg-gray-100 mr-3"
          >
            <X size={20} />
          </button>
          <h2 className="text-xl font-semibold">支出管理</h2>
        </div>
        <button className="bg-green-500 text-white p-2 rounded-lg">
          <Camera size={20} />
        </button>
      </div>

      <div className="space-y-4 mb-6">
        {selectedEvent.expenses.map(expense => {
          const payer = selectedEvent.participants.find(p => p.id === expense.payerId);
          return (
            <div key={expense.id} className="bg-white rounded-lg p-4 border">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-medium">{expense.note || expense.category}</h4>
                  <p className="text-sm text-gray-500">
                    {payer?.name}が立替え • {expense.category} • {expense.attendees.length}人参加
                  </p>
                </div>
                <div className="text-right">
                  <div className="font-medium text-lg">{expense.amount.toLocaleString()}円</div>
                  <div className="text-sm text-gray-500">
                    1人 {Math.floor(expense.amount / expense.attendees.length).toLocaleString()}円
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="font-medium mb-3">支出を追加</h3>
        <div className="space-y-3">
          <select 
            value={newExpense.payerId}
            onChange={(e) => setNewExpense({...newExpense, payerId: e.target.value})}
            className="w-full p-3 border border-gray-300 rounded-lg"
          >
            <option value="">支払者を選択</option>
            {selectedEvent.participants.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          
          <div className="grid grid-cols-2 gap-3">
            <input 
              type="number"
              value={newExpense.amount}
              onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
              className="p-3 border border-gray-300 rounded-lg"
              placeholder="金額"
            />
            <select 
              value={newExpense.category}
              onChange={(e) => setNewExpense({...newExpense, category: e.target.value})}
              className="p-3 border border-gray-300 rounded-lg"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          
          <input 
            type="text"
            value={newExpense.note}
            onChange={(e) => setNewExpense({...newExpense, note: e.target.value})}
            className="w-full p-3 border border-gray-300 rounded-lg"
            placeholder="メモ（一次会、タクシー代など）"
          />
          
          <button 
            onClick={addExpense}
            className="w-full bg-green-500 text-white py-3 rounded-lg font-medium hover:bg-green-600"
          >
            支出を追加
          </button>
        </div>
      </div>
    </div>
  );

  const renderSettlement = () => {
    const { balances, settlements } = calculateSettlement(selectedEvent);
    
    return (
      <div className="p-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <button 
              onClick={() => setCurrentView('eventDetail')}
              className="p-2 rounded-lg hover:bg-gray-100 mr-3"
            >
              <X size={20} />
            </button>
            <h2 className="text-xl font-semibold">清算結果</h2>
          </div>
          <button className="bg-purple-500 text-white p-2 rounded-lg">
            <Download size={20} />
          </button>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg p-4 text-white mb-6">
          <h3 className="font-semibold mb-2">送金が必要な取引</h3>
          <div className="text-2xl font-bold">{settlements.length}件</div>
          <p className="text-sm opacity-90">最小回数で清算完了！</p>
        </div>

        <div className="space-y-4 mb-6">
          <h3 className="font-medium text-gray-800">各人のバランス</h3>
          {Object.entries(balances).map(([id, balance]) => (
            <div key={id} className="bg-white rounded-lg p-4 border flex justify-between items-center">
              <div>
                <h4 className="font-medium">{balance.name}</h4>
                <p className="text-sm text-gray-500">
                  立替: {balance.paid.toLocaleString()}円 • 
                  負担: {balance.owes.toLocaleString()}円
                </p>
              </div>
              <div className={`text-lg font-semibold ${balance.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {balance.balance >= 0 ? '+' : ''}{balance.balance.toLocaleString()}円
              </div>
            </div>
          ))}
        </div>

        {settlements.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-medium text-gray-800">送金指示</h3>
            {settlements.map((settlement, index) => (
              <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">{settlement.from}</span>
                    <span className="text-gray-500">→</span>
                    <span className="font-medium">{settlement.to}</span>
                  </div>
                  <div className="text-lg font-semibold text-blue-600">
                    {settlement.amount.toLocaleString()}円
                  </div>
                </div>
                <div className="flex space-x-2 mt-2">
                  <button className="flex-1 bg-green-500 text-white py-2 rounded-lg text-sm font-medium hover:bg-green-600">
                    PayPay送金
                  </button>
                  <button className="flex-1 bg-green-400 text-white py-2 rounded-lg text-sm font-medium hover:bg-green-500">
                    LINE Pay
                  </button>
                  <button className="flex-1 bg-gray-500 text-white py-2 rounded-lg text-sm font-medium hover:bg-gray-600">
                    銀行振込
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderView = () => {
    switch(currentView) {
      case 'home': return renderHome();
      case 'newEvent': return renderNewEvent();
      case 'eventDetail': return renderEventDetail();
      case 'participants': return renderParticipants();
      case 'expenses': return renderExpenses();
      case 'settlement': return renderSettlement();
      default: return renderHome();
    }
  };

  // (useStateなどの定義が色々ある...)

  // ↓↓↓ この return の中を書き換える ↓↓↓
  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
        <h1 style={{ fontSize: '24px' }}>割り勘マネージャー</h1>
        <button style={{ fontSize: '24px', padding: '10px 20px', borderRadius: '20px', border: 'none', background: '#007bff', color: 'white' }}>+</button>
      </header>
      
      <main style={{ marginTop: '20px' }}>
        <h2>イベント一覧</h2>
        {/* eventsというデータの中から1件ずつ取り出して表示する */}
        {events.map(event => (
          <div key={event.id} style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '16px', marginBottom: '12px' }}>
            <h3 style={{ margin: '0 0 8px 0' }}>{event.title}</h3>
            <p style={{ margin: 0, color: '#555' }}>{event.date} at {event.location}</p>
            <p style={{ margin: '8px 0 0 0', fontWeight: 'bold' }}>{event.expenses.reduce((sum, exp) => sum + exp.amount, 0).toLocaleString()}円</p>
          </div>
        ))}
      </main>
    </div>
  );
}

export default WarikanApp; // ← これも忘れずに