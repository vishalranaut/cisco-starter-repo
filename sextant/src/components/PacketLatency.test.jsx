import { act, render, screen } from "@testing-library/react";
import ReconnectingWebSocket from "reconnecting-websocket";
import PacketLatency from "./PacketLatency";

jest.mock("reconnecting-websocket", () =>
  jest.fn(() => ({ addEventListener: jest.fn(), close: jest.fn() }))
);

test("invalid packets are ignored and a reconnect clears stale errors", () => {
  const { unmount } = render(<PacketLatency />);
  const socket = ReconnectingWebSocket.mock.results[0].value;
  const listeners = Object.fromEntries(socket.addEventListener.mock.calls);
  act(() => listeners.message({ data: "invalid" }));
  expect(screen.getByText(/Waiting for latency/)).toBeTruthy();

  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  try {
    act(() => listeners.error(new Error("offline")));
    expect(screen.getByText(/connection failed/)).toBeTruthy();
    act(() => listeners.open());
    expect(screen.queryByText(/connection failed/)).toBeNull();
    act(() => listeners.message({ data: String(Date.now()) }));
    expect(screen.getByText(/Current packet latency/)).toBeTruthy();
    unmount();
    expect(socket.close).toHaveBeenCalledTimes(1);
  } finally {
    log.mockRestore();
  }
});
