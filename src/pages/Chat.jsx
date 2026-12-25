import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/useAuth";
import "./Chat.css";

import {
  QUICK_PROMPTS,
  getBotReply,
  getWelcomeMessage,
} from "../data/chatWording";

const REPLY_DELAY_MS = 400;
const MAX_INPUT_LENGTH = 500;

const formatTime = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const createMessage = (id, sender, text) => ({
  id,
  sender,
  text,
  time: formatTime(),
});

const createWelcomeMessage = (id, user) =>
  createMessage(id, "bot", getWelcomeMessage(user));

const Chat = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => [
    createWelcomeMessage("welcome", user),
  ]);
  const [input, setInput] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const messagesEndRef = useRef(null);
  const replyTimerRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isReplying, isOpen]);

  useEffect(() => {
    return () => {
      clearTimeout(replyTimerRef.current);
    };
  }, []);

  const sendMessage = (rawText) => {
    const trimmed = rawText.trim();
    if (!trimmed || isReplying) return;

    const userMessage = createMessage(`user-${Date.now()}`, "user", trimmed);

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsReplying(true);

    replyTimerRef.current = setTimeout(() => {
      const botMessage = createMessage(
        `bot-${Date.now()}`,
        "bot",
        getBotReply(trimmed, user)
      );

      setMessages((prev) => [...prev, botMessage]);
      setIsReplying(false);
    }, REPLY_DELAY_MS);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  const handleReset = () => {
    clearTimeout(replyTimerRef.current);
    setIsReplying(false);
    setInput("");
    setMessages([createWelcomeMessage(`welcome-${Date.now()}`, user)]);
  };

  const headerSubtitle = user?.email
    ? `Signed in as ${user.email}`
    : "Guest session";

  return (
    <div className="chat-widget">
      <div
        id="shopcart-chat-panel"
        className={`chat-widget-panel${isOpen ? " chat-widget-panel--open" : ""}`}
        aria-hidden={!isOpen}
      >
        <section className="chat-card" aria-label="ShopCart support chat">
          <header className="chat-header">
            <div>
              <h2>ShopCart Assistant</h2>
              <p>{headerSubtitle}</p>
            </div>
            <button type="button" onClick={handleReset} className="chat-reset-btn">
              Clear chat
            </button>
          </header>

          <div className="chat-messages" role="log" aria-live="polite">
            {messages.map((msg) => (
              <div key={msg.id} className={`chat-bubble chat-bubble--${msg.sender}`}>
                <p>{msg.text}</p>
                <span className="chat-time">{msg.time}</span>
              </div>
            ))}

            {isReplying && (
              <div className="chat-bubble chat-bubble--bot" aria-hidden="true">
                <p>Typing...</p>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-quick-prompts">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                disabled={isReplying}
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="chat-form">
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about orders, shipping, or your cart..."
              aria-label="Chat message"
              maxLength={MAX_INPUT_LENGTH}
            />
            <button type="submit" disabled={!input.trim() || isReplying}>
              Send
            </button>
          </form>
        </section>
      </div>

      <button
        type="button"
        className="chat-widget-toggle"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? "Close ShopCart Assistant" : "Open ShopCart Assistant"}
        aria-expanded={isOpen}
        aria-controls="shopcart-chat-panel"
      >
        {isOpen ? (
          <span aria-hidden="true">&times;</span>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.7-3.4A7.5 7.5 0 1 1 20 11.5Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="9" cy="11.5" r="1" fill="currentColor" />
            <circle cx="12.5" cy="11.5" r="1" fill="currentColor" />
            <circle cx="16" cy="11.5" r="1" fill="currentColor" />
          </svg>
        )}
      </button>
    </div>
  );
};

export default Chat;