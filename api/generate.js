// 이 파일은 Vercel 서버에서 실행됩니다.
// 내 컴퓨터에는 이 폴더 구조만 맞춰두면 됩니다: api/generate.js

export const config = {
  runtime: 'edge', // 빠르고 가벼운 실행 환경
};

export default async function handler(req) {
  // POST 요청만 받아요 (보안)
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    // Vercel 설정에 저장된 API 키를 여기서 꺼내 씁니다.
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'Server configuration error: API Key missing' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 클라이언트가 보낸 데이터 받기
    const requestBody = await req.json();
    const { contents, tools, generationConfig } = requestBody;

    // Gemini API에 요청 보내기 (내 서버 -> 구글 서버)
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent?key=${apiKey}`;

    const geminiResponse = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents,
        tools,
        generationConfig
      }),
    });

    const data = await geminiResponse.json();

    if (!geminiResponse.ok) {
        throw new Error(data.error?.message || 'Gemini API Error');
    }

    // 결과를 클라이언트에게 돌려주기
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('API Error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}