import { analyzeResponses } from '@/lib/groq'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { responses } = body

    const analysis = await analyzeResponses(responses)

    return Response.json({
      success: true,
      analysis,
    })
  } catch (error) {
    console.error('Error analyzing responses:', error)
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
