const Web3 = require('web3');
const { abi } = require('../contracts/compiled/SLAContract.json');

class BlockchainService {
  constructor() {
    this.web3 = new Web3(process.env.BLOCKCHAIN_RPC_URL);
    this.contractAddress = process.env.CONTRACT_ADDRESS;
    this.privateKey = process.env.PRIVATE_KEY;
    this.contract = null;
    this.account = null;
  }

  async initialize() {
    try {
   
      this.account = this.web3.eth.accounts.privateKeyToAccount(this.privateKey);
      this.web3.eth.accounts.wallet.add(this.account);
      this.web3.eth.defaultAccount = this.account.address;

      this.contract = new this.web3.eth.Contract(abi, this.contractAddress);

      console.log('Blockchain service initialized');
      console.log(` Contract Address: ${this.contractAddress}`);
      console.log(` Account Address: ${this.account.address}`);
    } catch (error) {
      console.error(' Blockchain initialization failed:', error);
      throw error;
    }
  }

  async createSLAContract(ticketId, priority, slaMinutes) {
    try {
      const gasEstimate = await this.contract.methods
        .createSLA(ticketId, priority, slaMinutes)
        .estimateGas({ from: this.account.address });

      const result = await this.contract.methods
        .createSLA(ticketId, priority, slaMinutes)
        .send({
          from: this.account.address,
          gas: gasEstimate,
          gasPrice: await this.web3.eth.getGasPrice()
        });

      console.log(` SLA contract created for ticket ${ticketId}`);
      return result;
    } catch (error) {
      console.error(' Failed to create SLA contract:', error);
      throw error;
    }
  }


  async updateTicketStatus(ticketId, status) {
    try {
      const gasEstimate = await this.contract.methods
        .updateTicketStatus(ticketId, status)
        .estimateGas({ from: this.account.address });

      const result = await this.contract.methods
        .updateTicketStatus(ticketId, status)
        .send({
          from: this.account.address,
          gas: gasEstimate,
          gasPrice: await this.web3.eth.getGasPrice()
        });

      console.log(` Ticket ${ticketId} status updated to ${status}`);
      return result;
    } catch (error) {
      console.error(' Failed to update ticket status:', error);
      throw error;
    }
  }

  async checkSLAViolation(ticketId) {
    try {
      const result = await this.contract.methods
        .checkSLAViolation(ticketId)
        .call();

      return result;
    } catch (error) {
      console.error(' Failed to check SLA violation:', error);
      throw error;
    }
  }

 
  async getSLADetails(ticketId) {
    try {
      const result = await this.contract.methods
        .getSLADetails(ticketId)
        .call();

      return {
        ticketId: result.ticketId,
        priority: result.priority,
        slaMinutes: result.slaMinutes,
        createdAt: result.createdAt,
        status: result.status,
        isViolated: result.isViolated,
        escalated: result.escalated
      };
    } catch (error) {
      console.error('Failed to get SLA details:', error);
      throw error;
    }
  }

  // Escalate ticket if SLA is violated
  async escalateTicket(ticketId) {
    try {
      const gasEstimate = await this.contract.methods
        .escalateTicket(ticketId)
        .estimateGas({ from: this.account.address });

      const result = await this.contract.methods
        .escalateTicket(ticketId)
        .send({
          from: this.account.address,
          gas: gasEstimate,
          gasPrice: await this.web3.eth.getGasPrice()
        });

      console.log(` Ticket ${ticketId} escalated due to SLA violation`);
      return result;
    } catch (error) {
      console.error(' Failed to escalate ticket:', error);
      throw error;
    }
  }

  // Get all tickets with SLA violations
  async getViolatedTickets() {
    try {
      const result = await this.contract.methods
        .getViolatedTickets()
        .call();

      return result;
    } catch (error) {
      console.error(' Failed to get violated tickets:', error);
      throw error;
    }
  }

  // Get network status
  async getNetworkStatus() {
    try {
      const blockNumber = await this.web3.eth.getBlockNumber();
      const gasPrice = await this.web3.eth.getGasPrice();
      const balance = await this.web3.eth.getBalance(this.account.address);

      return {
        connected: true,
        blockNumber,
        gasPrice: this.web3.utils.fromWei(gasPrice, 'gwei'),
        accountBalance: this.web3.utils.fromWei(balance, 'ether'),
        networkId: await this.web3.eth.net.getId()
      };
    } catch (error) {
      console.error('Failed to get network status:', error);
      return { connected: false, error: error.message };
    }
  }
}

module.exports = new BlockchainService();





