# Chat Application with React & PHP

React + Vite でビルドされたフロントエンドと PHP バックエンドで構成されたチャットアプリケーションです。

## 機能

- ユーザー認証（登録・ログイン）
- チャットルームの作成・管理
- OpenAI API を使用した AI チャット
- リアルタイムメッセージ送受信
- メッセージ削除機能
- **Stalker（寄り添い画像）選択機能** - ユーザーが画像をアップロードでき、マウスカーソルに追従するアニメーション
- **ポイント付与機能** - ログイン時に自動的にポイントが付与される
- **目標達成メモ** - チャット送信時に考察モードをオンにしてテキストを保存。ルームID紐付けで「どの目標か」分かる
- **ルーム名変更** - 既存のチャットルーム名称を後からリネーム可能

## 必要な環境

- PHP 7.4 以上
- MySQL 5.7 以上
- XAMPP（Apache + PHP + MySQL）
- Node.js 18 以上
- OpenAI API キー

## インストール手順

### 1. ファイルをXAMPPのhtdocsディレクトリにコピー

```bash
C:\xampp\htdocs\chatapp        # バックエンド（PHP API）
C:\xampp\htdocs\chatapp-react  # フロントエンド（React）
```

### 2. バックエンドの環境設定

`chatapp` ディレクトリで `.env.example` を `.env` にコピーして編集：

```bash
cd C:\xampp\htdocs\chatapp
cp .env.example .env
```

`.env` ファイルを編集：

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=chatapp

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Session Configuration
SESSION_SECRET=your_session_secret_here
```

### 3. データベースを初期化

ブラウザで以下のURLにアクセス：

```
http://localhost/chatapp/init_db.php
```

または、ターミナルから：

```bash
cd C:\xampp\htdocs\chatapp
php init_db.php
```

### 4. フロントエンドのセットアップ

```bash
cd C:\xampp\htdocs\chatapp-react
npm install
npm run build
```

### 5. アプリケーションにアクセス

ブラウザで以下のURLにアクセス：

```
http://localhost/chatapp-react/dist/
```

## 開発環境

### フロントエンドの開発サーバー起動

```bash
cd C:\xampp\htdocs\chatapp-react
npm run dev
```

開発サーバーが起動したら `http://localhost:5173` にアクセス

### ホットリロード付きビルド＆デプロイ

```bash
npm run watch
```

ファイル変更を自動検知して `dist` ディレクトリにビルド

### 本番ビルド

```bash
npm run build
```

最適化されたファイルが `dist` ディレクトリに出力されます

## APIエンドポイント

### 認証

- `POST /api/register.php` - ユーザー登録
- `POST /api/login.php` - ログイン
- `GET /api/user.php` - ユーザー情報取得（ポイント、Stalker画像含む）

### ルーム管理

- `GET /api/rooms.php` - ルーム一覧取得
- `POST /api/rooms.php` - ルーム作成
- `GET /api/room.php?roomId=<id>` - ルーム詳細取得
- `PUT /api/room.php?roomId=<id>` - ルーム更新（ルーム名変更に利用）
- `DELETE /api/room.php?roomId=<id>` - ルーム削除

### チャット

- `POST /api/chat.php` - メッセージ送信（OpenAI API呼び出し）

### ポイント・Stalker

- `POST /api/stalker.php` - Stalker画像をアップロード
- `DELETE /api/stalker.php` - Stalker画像をリセット

### 目標達成メモ

- `POST /api/goal.php` - 目標達成メモを作成（roomId 紐付け必須、messageId は任意）
- `GET /api/goal.php?roomId=<id>` - 指定ルームの目標達成メモ一覧（roomId 省略で全件）

## リクエスト/レスポンス例

### ログイン

```bash
curl -X POST http://localhost/chatapp/src/api/login.php \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

レスポンス:

```json
{
  "success": true,
  "message": "Logged in successfully",
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "name": "User Name"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### チャット送信

```bash
curl -X POST http://localhost/chatapp/src/api/chat.php \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "message": "こんにちは",
    "roomId": 1,
    "history": [
      {"role": "user", "content": "こんにちは"},
      {"role": "assistant", "content": "こんにちは！お手伝いします。"}
    ]
  }'
```

## GPTプロンプト設定

このプロジェクトでは、OpenAI Chat Completions を PHP バックエンドから呼び出しています。システムプロンプトや生成パラメータの調整は [chatapp/src/api/chat.php](chatapp/src/api/chat.php) の `callOpenAIAPI()` 内で行います。

### システムプロンプトの変更箇所

`callOpenAIAPI()`の先頭でシステムメッセージ（ロール: `system`）を追加しています。回答の方針やキャラクター性を変えたい場合は、以下の文字列を書き換えてください。

```php
$messages[] = [
    'role' => 'system',
    'content' => 'あなたは親切で知識豊富なアシスタントです。ユーザーの質問に対して、常に新しく、思慮深い、かつユニークな回答を提供してください。単調または繰り返しの回答は避けてください。異なる視点や具体的な例を含めるようにしてください。常に相手の状況や背景を考慮し、より有用で詳細な回答を心がけてください。'
];
```

### 生成パラメータ（モデル・温度など）の調整

同じく `callOpenAIAPI()` 内の POST ボディでモデル名や生成パラメータを設定しています。

```php
CURLOPT_POSTFIELDS => json_encode([
  'model' => 'gpt-3.5-turbo',
  'messages' => $messages,
  'temperature' => 0.85,        // 出力の多様性（高いほど創造的）
  'top_p' => 0.9,               // 確率分布の上位率からサンプリング
  'frequency_penalty' => 1.0,   // 同語反復の抑制
  'presence_penalty' => 0.5,    // 新規トピック導入の促進
  'max_tokens' => 2000          // 応答の最大トークン数
])
```

- モデル変更例：`'model' => 'gpt-4o-mini'` などへ差し替え
- 出力を安定させたい：`temperature` を下げる（例: 0.2〜0.4）
- より簡潔な応答にしたい：`max_tokens` を抑えつつ、プロンプトに「簡潔に」を明示

### 会話履歴の扱い（フロントエンド → バックエンド）

フロントエンドから `history` を送信できます（[chatapp-react/src/services/api.js](chatapp-react/src/services/api.js) の `sendChat()`）。
構造は OpenAI のチャットフォーマットに合わせ、`role` と `content` を配列で渡します。

```json
[
  {"role": "user", "content": "前回の質問"},
  {"role": "assistant", "content": "前回の回答"}
]
```

バックエンドでは提供された履歴を優先して `messages` に追加した上で、今回のユーザー入力を末尾に加えています。

### APIキーの設定

OpenAI API キーは [chatapp/config/config.php](chatapp/config/config.php) が `.env` を読み込んで `OPENAI_API_KEY` として使用します。`.env` の設定例は上記「バックエンドの環境設定」を参照してください。

### 運用上の注意

- プロンプトには個人情報や秘密情報を含めないでください。
- 不適切な出力を抑制するには、システムプロンプトで制約を明示し、`temperature` を下げるなどの調整を行ってください。
- モデルと最大トークンはコストに直結します。必要な範囲で最適化してください。

## ディレクトリ構造

### バックエンド（chatapp）

```
chatapp/
├── config/
│   └── config.php              # アプリケーション設定
├── src/
│   ├── api/
│   │   ├── register.php        # ユーザー登録API
│   │   ├── login.php           # ログインAPI
│   │   ├── user.php            # ユーザー情報取得API（ポイント・Stalker情報）
│   │   ├── chat.php            # チャットAPI
│   │   ├── rooms.php           # ルーム一覧API
│   │   ├── room.php            # ルーム詳細API
│   │   ├── stalker.php         # Stalker画像管理API
│   │   └── goal.php            # 目標達成メモAPI
│   ├── models/
│   │   ├── User.php            # ユーザーモデル（ポイント、Stalker画像管理）
│   │   ├── Room.php            # ルームモデル
│   │   ├── Message.php         # メッセージモデル
│   │   └── GoalNote.php        # 目標達成メモモデル
│   └── utils/
│       ├── Database.php        # DB接続クラス
│       ├── Auth.php            # 認証ユーティリティ
│       └── ApiResponse.php     # APIレスポンス
├── .env.example                # 環境設定例
├── .env                        # 環境設定（.gitignore対象）
├── init_db.php                 # DB初期化スクリプト
└── README.md                   # このファイル
```

### フロントエンド（chatapp-react）

```
chatapp-react/
├── src/
│   ├── components/             # Reactコンポーネント
│   │   ├── Auth/               # 認証関連コンポーネント
│   │   ├── Chat/               # チャット画面コンポーネント
│   │   └── Room/               # ルーム管理コンポーネント
│   ├── context/                # Reactコンテキスト
│   │   └── AuthContext.jsx    # 認証状態管理
│   ├── hooks/                  # カスタムフック
│   ├── services/               # API通信サービス
│   │   └── api.js              # APIクライアント
│   ├── App.jsx                 # メインアプリケーション
│   ├── App.css                 # スタイルシート
│   └── main.jsx                # エントリーポイント
├── dist/                       # ビルド出力先
├── scripts/                    # ビルドスクリプト
├── index.html                  # HTMLテンプレート
├── vite.config.js              # Vite設定
├── package.json                # Node.js依存関係
└── package-lock.json
```

## データベーススキーマ

### users テーブル

```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255),
    points INT DEFAULT 0,
    last_login_date DATE,
    stalker_image LONGTEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email)
);
```

**新フィールド説明:**
- `points` - ユーザーのポイント（ログイン時に付与される）
- `last_login_date` - 最後のログイン日
- `stalker_image` - マウスカーソルに追従するキャラクター画像（Base64形式）

### rooms テーブル

```sql
CREATE TABLE rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
  delete_flag TINYINT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### goal_notes テーブル

```sql
CREATE TABLE goal_notes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  room_id INT NOT NULL,
  message_id INT NULL,
  note_text LONGTEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
  FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE SET NULL
);
```

**補足:**
- room_id を保持することで「どのルームの目標メモか」を追跡
- message_id は任意（未指定でも保存可能）

### messages テーブル

```sql
CREATE TABLE messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    room_id INT NOT NULL,
    text LONGTEXT NOT NULL,
    sender VARCHAR(50) NOT NULL,
    delete_flag TINYINT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);
```

## トラブルシューティング

### データベースに接続できない

- MySQL が起動しているか確認
- `.env` ファイルのDB設定を確認
- XAMPP のコントロールパネルで MySQL を起動

### OpenAI API エラー

- `.env` ファイルに正しい API キーを設定
- OpenAI アカウントが有効か確認
- API の使用限度に達していないか確認

### PHP エラー

- PHP 7.4 以上を使用しているか確認
- `php.ini` で `allow_url_fopen = On` に設定
- error_log を確認

### フロントエンドのビルドエラー

- Node.js 18 以上がインストールされているか確認
- `npm install` を実行して依存関係をインストール
- `node_modules` を削除して再度 `npm install` を実行

### CORS エラー

- Apache の設定で CORS ヘッダーが適切に設定されているか確認
- ブラウザの開発者ツールでネットワークタブを確認

## 技術スタック

### フロントエンド
- React 18
- Vite 5（ビルドツール）
- CSS Modules / CSS-in-JS

### バックエンド
- PHP 7.4+
- MySQL 5.7+
- OpenAI API

## セキュリティに関する注意

このアプリケーションは学習目的で作成されています。本番環境での使用時は以下の対策をしてください：

- HTTPS を使用
- パスワードを強力に
- CSRF トークンの実装
- SQL インジェクション対策（プリペアドステートメント使用済み）
- XSS 対策（HTMLエスケープ実装済み）
- レート制限の実装
- 入力値の厳密なバリデーション

## ライセンス

MIT License

## 参考資料

- [React 公式ドキュメント](https://react.dev/)
- [Vite 公式ドキュメント](https://vitejs.dev/)
- [PHP 公式ドキュメント](https://www.php.net/manual/)
- [OpenAI API ドキュメント](https://platform.openai.com/docs/)
- [XAMPP](https://www.apachefriends.org/)
