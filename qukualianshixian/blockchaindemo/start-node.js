// 非交互式启动脚本：直接开启 P2P 端口与 HTTP API，逻辑与 cli.js 中的 open/api 命令一致。
// 用法: node start-node.js <p2pPort> <apiPort>
const P2p = require("./P2p");
const Blockchain = require("./Blockchain");
const express = require("express");
const cors = require("cors");

const p2pPort = Number(process.argv[2] || 2727);
const apiPort = Number(process.argv[3] || 3001);

const blockchain = new Blockchain();
const p2p = new P2p(blockchain);
p2p.startServer(p2pPort);

const app = express();
app.use(cors());
app.use(express.json());

app.get("/blocks", (req, res) => res.send(blockchain.blockchain));

app.post("/mineBlock", (req, res) => {
  const data = req.body.data;
  if (data == null) {
    res.status(400).send("data parameter is missing.");
    return;
  }
  blockchain.mine(data);
  const newBlock = blockchain.latestBlock;
  p2p.broadcastLatest();
  res.send(newBlock);
});

app.get("/peers", (req, res) =>
  res.send(
    p2p.peers.map((s) => {
      const host = s.peerInfo?.host || s.remoteAddress;
      const port = s.peerInfo?.port || s.remotePort;
      return `${host}:${port}`;
    }),
  ),
);

app.get("/nodeInfo", (req, res) =>
  res.send({
    p2pPort: p2p.serverPort,
    apiPort: apiPort,
    blockCount: blockchain.blockchain.length,
  }),
);

app.post("/addPeer", (req, res) => {
  // 兼容 "host:port" 字符串与 {host, port} 两种传参
  const peer = req.body.peer;
  if (typeof peer === "string") {
    const [host, port] = peer.split(":");
    p2p.connectToPeer(host, Number(port));
  } else if (peer && peer.host && peer.port) {
    p2p.connectToPeer(peer.host, Number(peer.port));
  }
  res.send();
});

app.listen(apiPort, () => console.log(`listening http on port ${apiPort}`));
