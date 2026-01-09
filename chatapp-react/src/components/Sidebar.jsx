import React, { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ selectedRoomId, onRoomSelect, rooms, createRoom, loadRooms }) => {
  const { user, logout, deleteAccount, fetchUserPoints } = useAuth();
  const fileInputRef = useRef(null);

  // マウント時とログイン時にポイント情報を更新
  useEffect(() => {
    if (user) {
      fetchUserPoints();
    }
  }, [user?.id]);

  const handleCreateRoom = async () => {
    const name = window.prompt('チャットルーム名を入力してください', 'New Chat');
    if (name && name.trim()) {
      try {
        const newRoom = await createRoom(name);
        onRoomSelect(newRoom.id);
      } catch (err) {
        console.error('Failed to create room:', err);
      }
    }
  };

  const handleDeleteAccount = async () => {
    if (
      !window.confirm(
        '本当にアカウントを削除しますか？\nこの操作は取り消せません。'
      )
    ) {
      return;
    }

    const password = window.prompt('確認のため、パスワードを入力してください:');
    if (!password) {
      return;
    }

    try {
      await deleteAccount(password);
      alert('アカウントが削除されました。');
    } catch (err) {
      alert('Failed to delete account: ' + err.message);
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('stalkerImage', file);

    try {
      const response = await fetch('http://localhost/chatapp/src/api/stalker.php', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        alert('Failed to upload stalker image: ' + (data.message || 'Unknown error'));
        return;
      }

      // ユーザー情報を更新
      await fetchUserPoints();
      alert('Stalker image updated!');
    } catch (err) {
      console.error('Upload error:', err);
      alert('Failed to upload stalker image: ' + err.message);
    }

    // ファイル入力をリセット
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Stalker image をリセットしますか？')) {
      return;
    }

    try {
      const response = await fetch('http://localhost/chatapp/src/api/stalker.php', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!response.ok) {
        alert('Failed to reset stalker image: ' + (data.message || 'Unknown error'));
        return;
      }

      // ユーザー情報を更新
      await fetchUserPoints();
      alert('Stalker image reset!');
    } catch (err) {
      console.error('Reset error:', err);
      alert('Failed to reset stalker image: ' + err.message);
    }
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Chat App</h2>
        <button
          className="btn btn-sm btn-primary"
          onClick={handleCreateRoom}
          style={{ width: '100%' }}
        >
          + 新しいチャット
        </button>
        <div className="stalker-control-inline">
          <label className="stalker-control-btn" htmlFor="stalkerImageInput">
            寄り添い画像選択
          </label>
          <input
            ref={fileInputRef}
            id="stalkerImageInput"
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
          />
          <button 
            id="stalkerReset" 
            type="button" 
            onClick={handleReset}
            className="btn btn-sm"
          >
            リセット
          </button>
        </div>
      </div>

      <div className="rooms-list">
        {rooms.map((room) => (
          <div
            key={room.id}
            className={`room-item ${selectedRoomId === room.id ? 'active' : ''}`}
            onClick={() => onRoomSelect(room.id)}
          >
            <div className="room-name">{room.name}</div>
            <div className="room-date">
              {new Date(room.updated_at).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>

      <div className="sidebar-footer">
        <div className="user-meta user-meta-footer">
          <div className="user-label">ログイン中</div>
          <div className="user-info-row">
            <div className="user-name" title={user?.email}>
              {user?.name || user?.email || 'Guest'}
            </div>
            {user?.points !== undefined && (
              <div className="user-points" title="ポイント">
                ポイント {user.points}
              </div>
            )}
          </div>
        </div>
        <button
          className="btn btn-sm btn-danger"
          onClick={handleDeleteAccount}
          style={{ width: '100%' }}
        >
          アカウント削除
        </button>
        <button className="btn btn-logout" onClick={logout}>
          ログアウト
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
