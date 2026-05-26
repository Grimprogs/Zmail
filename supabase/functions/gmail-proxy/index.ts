// Follows Deno edge function syntax
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-provider-token, x-gmail-path',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
}

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // We expect the frontend to pass the target Gmail API path and the Google OAuth token
    const providerToken = req.headers.get('x-provider-token')
    const gmailPath = req.headers.get('x-gmail-path')

    if (!providerToken) {
      throw new Error('Missing x-provider-token header')
    }
    if (!gmailPath) {
      throw new Error('Missing x-gmail-path header')
    }

    // Construct the actual Gmail API URL
    const url = new URL(`https://gmail.googleapis.com${gmailPath}`)

    // Forward the request to Gmail
    const gmailRequest = new Request(url.toString(), {
      method: req.method,
      headers: {
        'Authorization': `Bearer ${providerToken}`,
        'Content-Type': req.headers.get('content-type') || 'application/json',
      },
      // Only attach body if it's not a GET/HEAD request
      body: (req.method !== 'GET' && req.method !== 'HEAD') ? await req.blob() : undefined,
    })

    const gmailResponse = await fetch(gmailRequest)

    // Parse the response
    const data = await gmailResponse.text()

    // Forward the response back to the client
    return new Response(data, {
      status: gmailResponse.status,
      headers: {
        ...corsHeaders,
        'Content-Type': gmailResponse.headers.get('Content-Type') || 'application/json',
      },
    })
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
