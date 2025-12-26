import { NextResponse } from 'next/server';
import { getMessages } from '@/lib/messages-store';

export async function GET() {
  try {
    // In production, fetch from database
    // For now, return stored messages
    const messages = getMessages();

    const totalMessages = messages.length;
    const activeChats = new Set(messages.map(m => m.from || m.to)).size;
    const responseRate = messages.length > 0
      ? `${Math.round((messages.filter(m => m.from === 'agent').length / messages.length) * 100)}%`
      : '0%';

    return NextResponse.json({
      messages: messages.slice(-20).reverse(), // Return last 20 messages
      stats: {
        totalMessages,
        activeChats,
        responseRate
      }
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json({
      messages: [],
      stats: { totalMessages: 0, activeChats: 0, responseRate: '0%' }
    }, { status: 500 });
  }
}
