const messageType = {
    REQUEST_LATEST_BLOCK: 1, // 请求最新区块
    RECEIVE_LATEST_BLOCK: 2, // 响应最新区块
    REQUEST_LATEST_BLOCKCHAIN: 3, // 请求整条区块链
    RECEIVE_LATEST_BLOCKCHAIN: 4, // 响应整条区块链
    HANDSHAKE: 5, // 握手消息
};
module.exports = messageType;
