<?php
/**
 * GoalNote モデルクラス
 */

require_once __DIR__ . '/../utils/Database.php';

class GoalNote {
    private $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    /**
     * 目標達成メモを作成
     */
    public function create($userId, $roomId, $noteText, $messageId = null) {
        try {
            $stmt = $this->db->prepare('INSERT INTO goal_notes (user_id, room_id, message_id, note_text, created_at) VALUES (?, ?, ?, ?, NOW())');

            if (!$stmt) {
                throw new Exception('Prepare failed: ' . $this->db->getConnection()->error);
            }

            $stmt->bind_param('iiis', $userId, $roomId, $messageId, $noteText);

            if (!$stmt->execute()) {
                throw new Exception('Execute failed: ' . $stmt->error);
            }

            return $this->db->lastInsertId();
        } catch (Exception $e) {
            error_log('GoalNote creation error: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * ユーザーのメモ一覧を取得（任意でルーム絞り込み）
     */
    public function findByUser($userId, $roomId = null, $limit = 50, $offset = 0) {
        try {
            if ($roomId) {
                $stmt = $this->db->prepare('SELECT id, user_id, room_id, message_id, note_text, created_at FROM goal_notes WHERE user_id = ? AND room_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?');
                if (!$stmt) {
                    throw new Exception('Prepare failed: ' . $this->db->getConnection()->error);
                }
                $stmt->bind_param('iiii', $userId, $roomId, $limit, $offset);
            } else {
                $stmt = $this->db->prepare('SELECT id, user_id, room_id, message_id, note_text, created_at FROM goal_notes WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?');
                if (!$stmt) {
                    throw new Exception('Prepare failed: ' . $this->db->getConnection()->error);
                }
                $stmt->bind_param('iii', $userId, $limit, $offset);
            }

            $stmt->execute();
            $result = $stmt->get_result();

            $notes = [];
            while ($row = $result->fetch_assoc()) {
                $notes[] = $row;
            }

            return $notes;
        } catch (Exception $e) {
            error_log('GoalNote lookup error: ' . $e->getMessage());
            return [];
        }
    }
}
?>
