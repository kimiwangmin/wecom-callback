# 企业微信回调 - Vercel 部署

## 部署步骤

### 1. 创建 GitHub 仓库
1. 浏览器打开 https://github.com/new
2. 仓库名：`wecom-callback`
3. 选择 Private（私有）
4. 创建

### 2. 上传代码
```bash
cd work/wecom-vercel
git init
git add .
git commit -m "init"
git branch -M main
git remote add origin https://github.com/你的用户名/wecom-callback.git
git push -u origin main
```

### 3. 部署到 Vercel
1. 浏览器打开 https://vercel.com/new
2. 用 GitHub 登录
3. 选择 `wecom-callback` 仓库
4. 点击 Deploy
5. 部署成功后得到一个 URL: `https://xxx.vercel.app`

### 4. 配置企业微信
1. 企业微信后台 → 应用管理 → 知识库同步
2. 开发者接口 → 接收消息 → 设置API接收
3. URL: `https://xxx.vercel.app/api/callback`
4. Token: `coscoKB2026`
5. EncodingAESKey: 点「随机获取」
6. 保存

### 5. 配置 IP 白名单
验证通过后，配置：
- 企业可信IP → 配置 → 添加 `223.104.55.188`

### 6. 使用同步脚本
```bash
python3 wecom_sync.py --sync
```
