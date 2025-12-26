import { NextRequest, NextResponse } from 'next/server';
import { addMessage, updateMessageStatus } from '@/lib/messages-store';

export async function GET(request: NextRequest) {
  // Webhook verification
  const searchParams = request.nextUrl.searchParams;
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  const verifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || 'default_verify_token';

  if (mode === 'subscribe' && token === verifyToken) {
    console.log('Webhook verified successfully!');
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({ error: 'Verification failed' }, { status: 403 });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    console.log('Received webhook:', JSON.stringify(body, null, 2));

    // Check if this is a WhatsApp message webhook
    if (body.object === 'whatsapp_business_account') {
      const entry = body.entry?.[0];
      const changes = entry?.changes?.[0];
      const value = changes?.value;

      if (value?.messages) {
        const message = value.messages[0];
        const from = message.from;
        const text = message.text?.body;
        const messageId = message.id;

        // Store message
        addMessage({
          id: messageId,
          from,
          text,
          timestamp: new Date().toISOString(),
          status: 'received'
        });

        // Process message with AI agent
        if (text) {
          await processMessage(from, text, messageId);
        }
      }

      // Handle message status updates
      if (value?.statuses) {
        const status = value.statuses[0];
        const messageId = status.id;
        const statusType = status.status;

        // Update message status
        updateMessageStatus(messageId, statusType);
      }
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

async function processMessage(from: string, text: string, messageId: string) {
  try {
    // Generate AI response
    const aiResponse = await generateAIResponse(text, from);

    // Send response via WhatsApp
    await sendWhatsAppMessage(from, aiResponse);

    console.log(`Responded to ${from}: ${aiResponse}`);
  } catch (error) {
    console.error('Error processing message:', error);
  }
}

async function generateAIResponse(userMessage: string, phoneNumber: string): Promise<string> {
  const openaiApiKey = process.env.OPENAI_API_KEY;

  if (!openaiApiKey) {
    return "Thank you for your message! Our team will get back to you shortly.";
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${openaiApiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are a helpful sales and customer service agent for a business. Your role is to:
- Greet customers warmly
- Answer questions about products and services
- Help with orders and inquiries
- Provide pricing information
- Handle customer complaints professionally
- Qualify leads for the sales team
- Keep responses concise and friendly (max 2-3 sentences)
- Always be helpful and professional

Context: Customer phone number is ${phoneNumber}`
          },
          {
            role: 'user',
            content: userMessage
          }
        ],
        temperature: 0.7,
        max_tokens: 200
      })
    });

    const data = await response.json();

    if (data.choices && data.choices.length > 0) {
      return data.choices[0].message.content.trim();
    }

    return "Thank you for your message! How can I assist you today?";
  } catch (error) {
    console.error('OpenAI API error:', error);
    return "Thank you for your message! Our team will get back to you shortly.";
  }
}

async function sendWhatsAppMessage(to: string, message: string): Promise<boolean> {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;

  if (!phoneNumberId || !accessToken) {
    console.error('WhatsApp credentials not configured');
    return false;
  }

  try {
    const response = await fetch(
      `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: to,
          type: 'text',
          text: {
            preview_url: false,
            body: message
          }
        })
      }
    );

    const data = await response.json();

    if (response.ok) {
      console.log('Message sent successfully:', data);

      // Store sent message
      addMessage({
        id: data.messages?.[0]?.id || `sent-${Date.now()}`,
        from: 'agent',
        to: to,
        text: message,
        timestamp: new Date().toISOString(),
        status: 'sent'
      });

      return true;
    } else {
      console.error('Failed to send message:', data);
      return false;
    }
  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
    return false;
  }
}
