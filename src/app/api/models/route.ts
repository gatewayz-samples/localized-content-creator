import { NextResponse } from 'next/server';
import axios from 'axios';

export async function GET() {
  try {
    const apiKey = process.env.NEXT_PUBLIC_GATEWAYZ_API_KEY;
    const apiUrl = process.env.NEXT_PUBLIC_GATEWAYZ_API_URL || 'https://api.gatewayz.ai';

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key not configured' },
        { status: 500 }
      );
    }

    const response = await axios.get(`${apiUrl}/v1/models`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
      params: {
        limit: 100,
        gateway: 'all',
      },
    });

    return NextResponse.json(response.data);
  } catch (error) {
    console.error('Error fetching models:', error);
    return NextResponse.json(
      { error: 'Failed to fetch models' },
      { status: 500 }
    );
  }
}
