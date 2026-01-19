import { NextRequest, NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'

interface TravelRequest {
  destination: string
  budget: number
  days: number
  travelType: string
  interests: string[]
  departureDate: string
}

export async function POST(request: NextRequest) {
  try {
    console.log('[Travel API] Starting request...')

    const body: TravelRequest = await request.json()

    const { destination, budget, days, travelType, interests, departureDate } = body

    console.log('[Travel API] Received request for:', { destination, budget, days, travelType, interests, departureDate })

    // Validate inputs
    if (!destination || !budget || !days || !travelType || !interests || !departureDate) {
      console.error('[Travel API] Missing required fields')
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    console.log('[Travel API] Creating LLM instance...')
    // Create LLM instance
    const zai = await ZAI.create()

    // Ultra-simple prompt for reliable JSON
    const userPrompt = `Create a ${days}-day ${travelType} trip to ${destination} starting ${departureDate}. Budget: ₹${budget}. Interests: ${interests.join(', ')}.

Return ONLY this JSON object:
{
  "destination": "${destination}",
  "departureDate": "${departureDate}",
  "budget": ${budget},
  "days": ${days},
  "travelType": "${travelType}",
  "interests": ${JSON.stringify(interests)},
  "overview": "2-3 sentences",
  "flights": {"outbound": {"airline": "string", "time": "string", "price": number}, "return": {"airline": "string", "time": "string", "price": number}},
  "hotels": {"name": "string", "type": "string", "pricePerNight": number, "totalPrice": number, "amenities": ["string"], "description": "string"},
  "days": [{"day": number, "title": "string", "date": "string", "activities": [{"time": "string", "activity": "string", "location": "string", "cost": number}]}],
  "budgetBreakdown": [{"category": "string", "amount": number, "percentage": number}],
  "totalCost": number,
  "budgetStatus": "within budget"
}

Use Indian airlines. Prices in INR. Include actual dates for each day. No markdown.`

    console.log('[Travel API] Calling LLM...')
    // Generate itinerary using LLM
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'user',
          content: userPrompt,
        },
      ],
      thinking: { type: 'disabled' },
    })

    console.log('[Travel API] LLM response received')

    const responseText = completion.choices[0]?.message?.content

    if (!responseText) {
      console.error('[Travel API] No response from AI')
      return NextResponse.json(
        { success: false, error: 'No response from AI' },
        { status: 500 }
      )
    }

    console.log('[Travel API] Response length:', responseText.length)

    // Try to parse JSON response
    let itinerary
    try {
      console.log('[Travel API] Parsing JSON...')
      let jsonText = responseText

      // Remove markdown code blocks if present
      jsonText = jsonText.replace(/```json/g, '').replace(/```/g, '')

      // Show sample before fixes
      console.log('[Travel API] JSON before fixes (sample):', jsonText.substring(3180, 3220))

      // Fix common JSON syntax errors from LLM
      // Fix missing colons after property names (more robust pattern)
      jsonText = jsonText.replace(/"(\w+)"\s+"([a-zA-Z])/g, '"$1": "$2"')

      // Show sample after fixes
      console.log('[Travel API] JSON after fixes (sample):', jsonText.substring(3180, 3220))

      // Extract JSON from the response (in case there's extra text)
      const jsonMatch = jsonText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        jsonText = jsonMatch[0]
        console.log('[Travel API] JSON extracted from response')
      }

      console.log('[Travel API] Attempting to parse fixed JSON...')
      itinerary = JSON.parse(jsonText)
      console.log('[Travel API] JSON parsed successfully')
    } catch (parseError) {
      console.error('[Travel API] Failed to parse AI response:', parseError)
      console.error('[Travel API] Response text length:', responseText.length)
      console.error('[Travel API] Attempting with direct parse...')

      // Try parsing the original text as fallback
      try {
        itinerary = JSON.parse(responseText)
        console.log('[Travel API] Successfully parsed original text')
      } catch (e2) {
        console.error('[Travel API] Direct parse also failed:', e2)
        const startIdx = Math.max(0, (parseError as any).position - 100)
        const endIdx = Math.min(responseText.length, (parseError as any).position + 100)
        console.error('[Travel API] Context around error:', responseText.substring(startIdx, endIdx))

        return NextResponse.json(
          {
            success: false,
            error: 'Failed to parse travel itinerary. Please try again.',
          },
          { status: 500 }
        )
      }
    }

    // Validate itinerary structure
    console.log('[Travel API] Validating itinerary structure...')
    if (
      !itinerary.days ||
      !Array.isArray(itinerary.days) ||
      itinerary.days.length === 0
    ) {
      console.error('[Travel API] Invalid itinerary structure - missing or empty days array')
      return NextResponse.json(
        { success: false, error: 'Invalid itinerary generated' },
        { status: 500 }
      )
    }

    console.log('[Travel API] Itinerary has', itinerary.days.length, 'days')

    // Calculate total cost if not provided
    if (!itinerary.totalCost) {
      itinerary.totalCost = itinerary.budgetBreakdown?.reduce(
        (sum: number, item: any) => sum + item.amount,
        0
      ) || 0
      console.log('[Travel API] Calculated total cost:', itinerary.totalCost)
    }

    // Set budget status if not provided
    if (!itinerary.budgetStatus) {
      itinerary.budgetStatus =
        itinerary.totalCost <= budget ? 'within budget' : 'over budget'
      console.log('[Travel API] Set budget status:', itinerary.budgetStatus)
    }

    console.log('[Travel API] Request completed successfully')
    return NextResponse.json({
      success: true,
      itinerary,
    })
  } catch (error) {
    console.error('[Travel API] Error generating travel itinerary:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'An error occurred while generating your itinerary',
      },
      { status: 500 }
    )
  }
}
