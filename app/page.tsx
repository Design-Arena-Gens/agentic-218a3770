'use client';

import { useState, useEffect } from 'react';
import styles from './page.module.css';

interface Message {
  id: string;
  from: string;
  text: string;
  timestamp: string;
  status?: string;
}

interface Stats {
  totalMessages: number;
  activeChats: number;
  responseRate: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalMessages: 0,
    activeChats: 0,
    responseRate: '0%'
  });
  const [isConfigured, setIsConfigured] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkConfiguration();
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, []);

  const checkConfiguration = async () => {
    try {
      const res = await fetch('/api/config/status');
      const data = await res.json();
      setIsConfigured(data.configured);
    } catch (error) {
      console.error('Error checking configuration:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const res = await fetch('/api/messages');
      const data = await res.json();
      setMessages(data.messages || []);
      setStats(data.stats || stats);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading...</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>
          <span className={styles.icon}>💬</span>
          WhatsApp Sales Agent
        </h1>
        <p className={styles.subtitle}>AI-Powered Customer Service & Sales</p>
      </header>

      {!isConfigured && (
        <div className={styles.configWarning}>
          <h3>⚠️ Configuration Required</h3>
          <p>Please configure your WhatsApp Business API credentials in environment variables:</p>
          <ul className={styles.configList}>
            <li>WHATSAPP_PHONE_NUMBER_ID</li>
            <li>WHATSAPP_ACCESS_TOKEN</li>
            <li>WHATSAPP_WEBHOOK_VERIFY_TOKEN</li>
            <li>OPENAI_API_KEY</li>
          </ul>
          <p className={styles.configNote}>See .env.local.example for details</p>
        </div>
      )}

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{stats.totalMessages}</div>
          <div className={styles.statLabel}>Total Messages</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{stats.activeChats}</div>
          <div className={styles.statLabel}>Active Chats</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{stats.responseRate}</div>
          <div className={styles.statLabel}>Response Rate</div>
        </div>
      </div>

      <div className={styles.mainContent}>
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Recent Conversations</h2>
          <div className={styles.messageList}>
            {messages.length === 0 ? (
              <div className={styles.emptyState}>
                <p>No messages yet. Configure your webhook to start receiving messages.</p>
                <div className={styles.webhookInfo}>
                  <h4>Webhook URL:</h4>
                  <code className={styles.webhookUrl}>
                    {process.env.NEXT_PUBLIC_APP_URL || 'https://agentic-218a3770.vercel.app'}/api/webhook
                  </code>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className={styles.messageCard}>
                  <div className={styles.messageHeader}>
                    <span className={styles.messageFrom}>{msg.from}</span>
                    <span className={styles.messageTime}>
                      {new Date(msg.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className={styles.messageText}>{msg.text}</div>
                  {msg.status && (
                    <div className={styles.messageStatus}>
                      <span className={`${styles.statusBadge} ${styles[msg.status]}`}>
                        {msg.status}
                      </span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Features</h2>
          <div className={styles.featuresGrid}>
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>🤖</div>
              <h3>AI-Powered Responses</h3>
              <p>Intelligent responses using OpenAI GPT models</p>
            </div>
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>🎯</div>
              <h3>Sales Automation</h3>
              <p>Automated lead qualification and product recommendations</p>
            </div>
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>💬</div>
              <h3>24/7 Support</h3>
              <p>Round-the-clock customer service availability</p>
            </div>
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>📊</div>
              <h3>Analytics</h3>
              <p>Track conversations and customer interactions</p>
            </div>
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Setup Instructions</h2>
          <div className={styles.instructions}>
            <div className={styles.step}>
              <div className={styles.stepNumber}>1</div>
              <div className={styles.stepContent}>
                <h3>Create WhatsApp Business Account</h3>
                <p>Sign up at <a href="https://business.facebook.com" target="_blank" rel="noopener noreferrer" className={styles.link}>Meta Business Suite</a></p>
              </div>
            </div>
            <div className={styles.step}>
              <div className={styles.stepNumber}>2</div>
              <div className={styles.stepContent}>
                <h3>Get API Credentials</h3>
                <p>Obtain your Phone Number ID and Access Token from the WhatsApp Business API dashboard</p>
              </div>
            </div>
            <div className={styles.step}>
              <div className={styles.stepNumber}>3</div>
              <div className={styles.stepContent}>
                <h3>Configure Webhook</h3>
                <p>Set your webhook URL to: <code>{process.env.NEXT_PUBLIC_APP_URL || 'https://agentic-218a3770.vercel.app'}/api/webhook</code></p>
              </div>
            </div>
            <div className={styles.step}>
              <div className={styles.stepNumber}>4</div>
              <div className={styles.stepContent}>
                <h3>Set Environment Variables</h3>
                <p>Add your credentials to the Vercel environment variables or .env.local file</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className={styles.footer}>
        <p>Powered by OpenAI GPT & WhatsApp Business API</p>
      </footer>
    </div>
  );
}
