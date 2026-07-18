/**
 * 企业微信回调验证 API
 * 部署到 Vercel 后填入企业微信「接收消息服务器URL」
 * 
 * 企业微信后台设置：
 *   URL: https://xxx.vercel.app/api/callback
 *   Token: coscoKB2026
 *   EncodingAESKey: (由企业微信生成)
 */

const crypto = require('crypto');

module.exports = async (req, res) => {
  const TOKEN = 'coscoKB2026';

  if (req.method === 'GET') {
    // === URL 验证 ===
    const { msg_signature, timestamp, nonce, echostr } = req.query;
    
    if (!msg_signature || !timestamp || !nonce || !echostr) {
      return res.status(400).send('Missing params');
    }

    // 1. 验证签名
    const sigStr = [TOKEN, timestamp, nonce].sort().join('');
    const calcSig = crypto.createHash('sha1').update(sigStr).digest('hex');
    
    if (calcSig !== msg_signature) {
      return res.status(403).send('Signature verification failed');
    }

    // 2. 获取 EncodingAESKey（从环境变量）
    const encodingAESKey = process.env.WECOM_AES_KEY;
    if (!encodingAESKey) {
      // 如果没有配置 AES Key，直接返回 echostr（简化验证）
      return res.send(echostr);
    }

    // 3. AES 解密 echostr
    try {
      const aesKey = Buffer.from(encodingAESKey + '=', 'base64');
      const decipher = crypto.createDecipheriv('aes-256-cbc', aesKey, aesKey.slice(0, 16));
      decipher.setAutoPadding(false);
      let decrypted = Buffer.concat([decipher.update(echostr, 'base64'), decipher.final()]);
      
      // 去除 PKCS7 填充
      const pad = decrypted[decrypted.length - 1];
      decrypted = decrypted.slice(0, decrypted.length - pad);
      
      // 提取消息内容（跳过16字节随机串 + 4字节长度）
      const msgLen = decrypted.readUInt32BE(16);
      const msg = decrypted.slice(20, 20 + msgLen).toString();
      
      res.setHeader('Content-Type', 'text/plain');
      res.send(msg);
    } catch (e) {
      // 解密失败时返回原始 echostr（WeCom 会重新验证）
      res.send(echostr);
    }

  } else if (req.method === 'POST') {
    // === 处理回调事件 ===
    try {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        // document_change 事件会包含 DocumentId
        // 这里先记录日志，后续可扩展
        console.log('收到回调:', req.query, body);
        res.json({ errcode: 0, errmsg: 'ok' });
      });
    } catch (e) {
      res.json({ errcode: 0, errmsg: 'ok' });
    }
  } else {
    res.status(405).send('Method not allowed');
  }
};
