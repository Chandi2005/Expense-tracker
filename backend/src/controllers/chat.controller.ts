import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';

export class ChatController {
  static async parseExpense(req: AuthRequest, res: Response) {
    try {
      const { message } = req.body;

      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: 'Message is required' });
      }

      console.log('Chat request:', message);

      // Always use simple parsing first (instant)
      const parsed = ChatController.parseExpenseSimple(message);
      
      // If amount is found, respond immediately
      if (parsed.amount > 0) {
        return res.json({
          success: true,
          data: parsed,
          source: 'fast-parse'
        });
      }

      // Try to use OpenAI if available (with timeout)
      const openaiKey = process.env.OPENAI_API_KEY;
      
      if (openaiKey) {
        try {
          const parsedAI = await ChatController.parseWithOpenAIWithTimeout(message, openaiKey, 3000); // 3 second timeout
          return res.json({
            success: true,
            data: parsedAI,
            source: 'openai'
          });
        } catch (aiError) {
          console.warn('OpenAI parsing failed or timeout:', aiError);
          // Fall through to simple parsing
        }
      }

      // Return simple parsing result
      res.json({
        success: true,
        data: parsed,
        source: 'simple-parse'
      });
    } catch (error: any) {
      console.error('Chat error:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private static parseWithOpenAIWithTimeout(message: string, apiKey: string, timeoutMs: number): Promise<any> {
    return Promise.race([
      ChatController.parseWithOpenAI(message, apiKey),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('OpenAI request timeout')), timeoutMs)
      )
    ]);
  }

  private static async parseWithOpenAI(message: string, apiKey: string): Promise<any> {
    try {
      console.log('Calling OpenAI API...');
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [{
            role: 'user',
            content: `Extract JSON: {amount: number, category: "Food|Transport|Entertainment|Utilities|Shopping|Other", description: string, date: "YYYY-MM-DD"}. From: "${message}"`
          }],
          temperature: 0.2,
          max_tokens: 80
        }),
        signal: controller.signal as any
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenAI ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content || '{}';
      
      console.log('OpenAI response:', content);
      const parsed = JSON.parse(content);
      return parsed;
    } catch (error) {
      console.error('OpenAI error:', error);
      throw error;
    }
  }

  private static parseExpenseSimple(input: string): any {
    const categories = ['food', 'transport', 'entertainment', 'utilities', 'shopping', 'other'];
    const lowerInput = input.toLowerCase();

    // Extract amount - more flexible regex
    let amount = 0;
    const amountMatch = input.match(/(\d+(?:\.\d{1,2})?)\s*(?:rupees?|rs|inr|₹)?/i);
    if (amountMatch) {
      amount = parseFloat(amountMatch[1]);
    }

    // Extract category
    let category = 'Other';
    for (const cat of categories) {
      if (lowerInput.includes(cat)) {
        category = cat.charAt(0).toUpperCase() + cat.slice(1);
        break;
      }
    }

    // Extract description - get text before amount
    let description = category;
    const parts = input.split(/\d+\s*(?:rupees?|rs|inr|₹)?/i);
    if (parts[0]?.trim()) {
      description = parts[0].trim() || category;
    }

    // Extract date
    let date = new Date().toISOString().split('T')[0];
    if (lowerInput.includes('yesterday')) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      date = yesterday.toISOString().split('T')[0];
    } else if (lowerInput.includes('today')) {
      date = new Date().toISOString().split('T')[0];
    }

    return {
      amount: Math.max(amount, 0),
      category,
      description: description || category,
      date
    };
  }
}
