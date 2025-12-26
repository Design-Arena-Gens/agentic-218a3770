import { NextResponse } from 'next/server';

export async function GET() {
  const configured = Boolean(
    process.env.WHATSAPP_PHONE_NUMBER_ID &&
    process.env.WHATSAPP_ACCESS_TOKEN &&
    process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN &&
    process.env.OPENAI_API_KEY
  );

  return NextResponse.json({ configured });
}
