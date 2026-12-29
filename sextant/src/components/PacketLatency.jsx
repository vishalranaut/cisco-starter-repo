import React, { useEffect, useState } from "react";
import ReconnectingWebSocket from "reconnecting-websocket";

const PacketLatency = () => {
  const [latency, setLatency] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const rws = new ReconnectingWebSocket("ws://localhost:55455");

    rws.addEventListener("open", () => {
      setError(null);
    });

    rws.addEventListener("message", (event) => {
      if (typeof event.data !== "string" || !event.data.trim()) return;
      const sent = Number(event.data);
      if (!Number.isSafeInteger(sent) || sent < 0) return;
      setError(null);
      setLatency(Date.now() - sent);
    });

    rws.addEventListener("error", (err) => {
      console.error("WebSocket error:", err);
      setLatency(null);
      setError("WebSocket connection failed");
    });

    return () => {
      rws.close();
    };
  }, []);

  return (
    <div>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {latency !== null ? (
        <p>
          Current packet latency: <strong>{latency} ms</strong>
        </p>
      ) : (
        !error && <p>Waiting for latency data...</p>
      )}
    </div>
  );
};

export default PacketLatency;
