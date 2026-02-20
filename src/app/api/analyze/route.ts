import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: Request) {
  try {
    const { image } = await request.json();

    if (!image) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `You are a fun, witty celebrity matchmaker for pets! Look at this pet photo and determine which celebrity they look like most.

Consider:
- Physical features (facial structure, eyes, expression, coloring)
- Vibe/energy/personality that comes through
- Any distinctive features

Respond in this exact JSON format (no markdown, just raw JSON):
{
  "celebrity": "Celebrity Name",
  "explanation": "A fun, witty 1-2 sentence explanation of why they look alike. Be creative and entertaining!",
  "matchScore": 85
}

The matchScore should be between 70-99 to keep it fun. Be creative with your celebrity picks - they can be actors, musicians, athletes, historical figures, or any well-known person. Make it entertaining!`,
            },
            {
              type: 'image_url',
              image_url: {
                url: image,
              },
            },
          ],
        },
      ],
      max_tokens: 300,
    });

    const content = response.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('No response from AI');
    }

    // Parse the JSON response
    const result = JSON.parse(content);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error analyzing image:', error);
    return NextResponse.json(
      { error: 'Failed to analyze image' },
      { status: 500 }
    );
  }
}
