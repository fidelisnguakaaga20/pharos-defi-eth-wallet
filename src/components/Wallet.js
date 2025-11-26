// src/components/Wallet.js
import React, { useEffect, useState } from "react";
import Web3 from "web3";

const Wallet = () => {
  const [web3, setWeb3] = useState(null);
  const [account, setAccount] = useState("");
  const [balance, setBalance] = useState("");
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("0.01");
  const [status, setStatus] = useState("");
  const [isSending, setIsSending] = useState(false);

  // init Web3 + accountsChanged listener
  useEffect(() => {
    if (window.ethereum) {
      const web3Instance = new Web3(window.ethereum);
      setWeb3(web3Instance);

      const handleAccountsChanged = (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          fetchBalance(web3Instance, accounts[0]);
        } else {
          setAccount("");
          setBalance("");
        }
      };

      window.ethereum.on("accountsChanged", handleAccountsChanged);

      return () => {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      };
    }
  }, []);

  const fetchBalance = async (web3Instance, address) => {
    try {
      const wei = await web3Instance.eth.getBalance(address);
      const eth = web3Instance.utils.fromWei(wei, "ether");
      setBalance(Number(eth).toFixed(4));
    } catch (err) {
      console.error(err);
      setStatus("Failed to fetch balance");
    }
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("Please install MetaMask");
      return;
    }

    try {
      setStatus("Connecting wallet…");

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      const selected = accounts[0];
      setAccount(selected);

      if (web3) {
        await fetchBalance(web3, selected);
      }

      setStatus("Wallet connected");
    } catch (err) {
      console.error(err);
      setStatus(err?.message || "Failed to connect wallet");
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();

    if (!web3 || !account) {
      setStatus("Connect your wallet first");
      return;
    }

    if (!recipient || !recipient.startsWith("0x") || recipient.length < 10) {
      setStatus("Enter a valid recipient address");
      return;
    }

    if (!amount || Number(amount) <= 0) {
      setStatus("Enter a valid amount");
      return;
    }

    try {
      setIsSending(true);
      setStatus("Sending transaction…");

      const value = web3.utils.toWei(amount, "ether");

      await web3.eth.sendTransaction({
        from: account,
        to: recipient,
        value,
      });

      setStatus("Transaction sent successfully ✅");

      // refresh balance
      await fetchBalance(web3, account);
    } catch (err) {
      console.error(err);
      setStatus(err?.message || "Failed to send transaction");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: 420,
        margin: "2rem auto",
        padding: "2rem",
        borderRadius: "16px",
        background: "#000",
        color: "#fff",
      }}
    >
      <h1 style={{ fontSize: "2rem", fontWeight: 700 }}>ETH Wallet (Testnet)</h1>
      <p style={{ marginTop: "0.5rem" }}>
        Use <strong>Sepolia</strong> in MetaMask. This UI is for testing only.
      </p>

      <button
        onClick={connectWallet}
        style={{
          width: "100%",
          marginTop: "1.5rem",
          padding: "0.9rem",
          borderRadius: "8px",
          border: "none",
          cursor: "pointer",
          fontWeight: 600,
          background: "#16a34a",
          color: "#fff",
        }}
      >
        Connect MetaMask
      </button>

      <div
        style={{
          marginTop: "1.5rem",
          padding: "1rem",
          borderRadius: "8px",
          background: "#111827",
        }}
      >
        <p>
          <strong>Address:</strong>{" "}
          {account ? account : "Not connected"}
        </p>
        <p>
          <strong>Balance:</strong>{" "}
          {balance !== "" ? `${balance} ETH` : "--"}
        </p>
      </div>

      <form onSubmit={handleSend} style={{ marginTop: "1.5rem" }}>
        <label style={{ display: "block", marginBottom: "0.4rem" }}>
          Recipient Address
        </label>
        <input
          type="text"
          placeholder="0x..."
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          style={{
            width: "100%",
            padding: "0.7rem",
            borderRadius: "6px",
            border: "1px solid #4b5563",
            marginBottom: "1rem",
          }}
        />

        <label style={{ display: "block", marginBottom: "0.4rem" }}>
          Amount (ETH)
        </label>
        <input
          type="number"
          step="0.0001"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={{
            width: "100%",
            padding: "0.7rem",
            borderRadius: "6px",
            border: "1px solid #4b5563",
            marginBottom: "1rem",
          }}
        />

        <button
          type="submit"
          disabled={isSending}
          style={{
            width: "100%",
            padding: "0.9rem",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
            fontWeight: 600,
            background: isSending ? "#1d4ed8aa" : "#1d4ed8",
            color: "#fff",
          }}
        >
          {isSending ? "Sending…" : "Send ETH"}
        </button>
      </form>

      {status && (
        <p style={{ marginTop: "1rem", fontSize: "0.9rem" }}>{status}</p>
      )}
    </div>
  );
};

export default Wallet;


// import React, { useState, useEffect } from "react";
// import Web3 from "web3";

// export default function Wallet() {
//   const [web3, setWeb3] = useState(null);
//   const [account, setAccount] = useState(null);
//   const [balance, setBalance] = useState(null);
//   const [recipient, setRecipient] = useState("");
//   const [amount, setAmount] = useState("");

//   // Connect Wallet
//   const connectWallet = async () => {
//     if (window.ethereum) {
//       try {
//         await window.ethereum.request({ method: "eth_requestAccounts" });
//         const web3Instance = new Web3(window.ethereum);
//         setWeb3(web3Instance);

//         const accounts = await web3Instance.eth.getAccounts();
//         setAccount(accounts[0]);

//         const bal = await web3Instance.eth.getBalance(accounts[0]);
//         setBalance(web3Instance.utils.fromWei(bal, "ether"));
//       } catch (error) {
//         console.error(error);
//       }
//     } else {
//       alert("Please install MetaMask.");
//     }
//   };

//   // Auto-update on account change
//   useEffect(() => {
//     if (window.ethereum) {
//       window.ethereum.on("accountsChanged", async (acc) => {
//         setAccount(acc[0]);
//         if (web3) {
//           const bal = await web3.eth.getBalance(acc[0]);
//           setBalance(web3.utils.fromWei(bal, "ether"));
//         }
//       });
//     }
//   }, [web3]);

//   // Send ETH
//   const sendETH = async () => {
//     if (!web3 || !account) {
//       alert("Please connect your wallet.");
//       return;
//     }

//     try {
//       await web3.eth.sendTransaction({
//         from: account,
//         to: recipient,
//         value: web3.utils.toWei(amount, "ether"),
//       });

//       // Refresh balance
//       const bal = await web3.eth.getBalance(account);
//       setBalance(web3.utils.fromWei(bal, "ether"));

//       alert("Transaction sent!");
//     } catch (err) {
//       alert("Transaction failed.");
//       console.error(err);
//     }
//   };

//   return (
//     <div
//       style={{
//         width: "400px",
//         margin: "40px auto",
//         padding: "30px",
//         background: "#111",
//         borderRadius: "14px",
//         color: "white",
//       }}
//     >
//       <h1>ETH Wallet (Testnet)</h1>
//       <p>Use <b>Sepolia</b> in MetaMask.</p>

//       <button
//         onClick={connectWallet}
//         style={{ width: "100%", padding: "12px", background: "green", color: "white", border: "none", marginBottom: "20px" }}
//       >
//         Connect MetaMask
//       </button>

//       <div style={{ background: "#222", padding: "15px", borderRadius: "10px", marginBottom: "20px" }}>
//         <p><b>Address:</b> {account || "Not connected"}</p>
//         <p><b>Balance:</b> {balance ? `${balance} ETH` : "--"}</p>
//       </div>

//       <label>Recipient Address</label>
//       <input
//         value={recipient}
//         onChange={(e) => setRecipient(e.target.value)}
//         placeholder="0x..."
//         style={{ width: "100%", padding: "10px", marginBottom: "15px" }}
//       />

//       <label>Amount (ETH)</label>
//       <input
//         value={amount}
//         onChange={(e) => setAmount(e.target.value)}
//         placeholder="0.01"
//         style={{ width: "100%", padding: "10px", marginBottom: "20px" }}
//       />

//       <button
//         onClick={sendETH}
//         style={{ width: "100%", padding: "14px", background: "#4A79FF", color: "white", border: "none" }}
//       >
//         Send ETH
//       </button>
//     </div>
//   );
// }


